
const express = require('express');
const db = require('../database/db');

const router = express.Router();

const MAX_QUESTIONS = 20;
const QUESTIONS_PER_SKILL = 5;

const foundationalMetrics = [
    'LIT_LETTER',
    'LIT_WORD',
    'LIT_FLUENCY',
    'LIT_COMPREHENSION',
    'NUM_RECOGNITION',
    'NUM_COMPARISON',
    'NUM_ADDITION',
    'NUM_SUBTRACTION'
];

function parseOptions(value) {
    if (!value) return [];

    try {
        return JSON.parse(value);
    } catch {
        return [];
    }
}

router.post('/generate', async (req, res) => {
    let transaction;

    try {
        const { studentId, language = 'both' } = req.body;

        if (!studentId) {
            return res.status(400).json({
                success: false,
                message: 'Student ID is required.'
            });
        }

        if (!['both', 'english', 'tamil'].includes(language)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid language selection.'
            });
        }

        // 1. Find student.
        const studentResult = await db.execute({
            sql: `
                SELECT id, name, register_number, grade, section
                FROM students
                WHERE id = ?
            `,
            args: [studentId]
        });

        const student = studentResult.rows[0];

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found.'
            });
        }

        // 2. Find latest assessment.
        const assessmentResult = await db.execute({
            sql: `
                SELECT id, assessment_date
                FROM assessments
                WHERE student_id = ?
                ORDER BY assessment_date DESC, id DESC
                LIMIT 1
            `,
            args: [studentId]
        });

        const assessment = assessmentResult.rows[0];

        if (!assessment) {
            return res.json({
                success: true,
                message: 'No assessment found. Please assess the student first.',
                worksheet: {
                    student,
                    assessmentDate: null,
                    totalQuestions: 0,
                    sections: []
                }
            });
        }

        // 3. Retrieve all eight foundational skill results.
        const placeholders = foundationalMetrics.map(() => '?').join(',');

        const resultsResult = await db.execute({
            sql: `
                SELECT
                    m.id AS metric_id,
                    m.code AS metric_code,
                    m.name AS metric_name,
                    m.domain,
                    ar.correct_items,
                    ar.total_items
                FROM metrics m
                LEFT JOIN assessment_results ar
                    ON ar.metric_id = m.id
                    AND ar.assessment_id = ?
                WHERE m.code IN (${placeholders})
                ORDER BY m.id
            `,
            args: [assessment.id, ...foundationalMetrics]
        });

        const results = resultsResult.rows;

        // 4. Identify assessed skills.
        const assessedSkills = results.filter(metric =>
            foundationalMetrics.includes(metric.metric_code) &&
            metric.total_items !== null &&
            Number(metric.total_items) > 0
        );

        if (assessedSkills.length === 0) {
            return res.json({
                success: true,
                message: 'No foundational skills were assessed. Please complete a foundational skills assessment first.',
                worksheet: {
                    student,
                    assessmentDate: assessment.assessment_date,
                    totalQuestions: 0,
                    sections: []
                }
            });
        }

        // 5. Identify skills requiring practice.
        const weakSkills = [];

        for (const metric of assessedSkills) {
            const score = Math.round(
                (Number(metric.correct_items) / Number(metric.total_items)) * 100
            );

            if (score >= 80) continue;

            weakSkills.push({
                metricId: metric.metric_id,
                metricCode: metric.metric_code,
                skillName: metric.metric_name,
                domain: metric.domain,
                score,
                difficulty: score < 60 ? 'Beginner' : 'Intermediate'
            });
        }

        // All assessed skills are strong.
        if (weakSkills.length === 0) {
            return res.json({
                success: true,
                message: 'All assessed foundational skills are at 80% or above. No regular practice worksheet is required.',
                worksheet: {
                    student,
                    assessmentDate: assessment.assessment_date,
                    totalQuestions: 0,
                    sections: []
                }
            });
        }

        // 6. Distribute questions across weak skills.
        const questionsPerSkill = Math.min(
            QUESTIONS_PER_SKILL,
            Math.floor(MAX_QUESTIONS / weakSkills.length)
        );

        let remainingQuestions = MAX_QUESTIONS;

        const sections = [];
        const usedQuestionIds = [];

        // 7. Generate worksheet and record usage.
        transaction = await db.transaction('write');

        for (const skill of weakSkills) {
            if (remainingQuestions <= 0) break;

            const questionLimit = Math.min(
                questionsPerSkill,
                remainingQuestions
            );

            // Prefer questions not previously used.
            const unusedResult = await transaction.execute({
                sql: `
                    SELECT *
                    FROM foundational_questions fq
                    WHERE fq.metric_id = ?
                    AND fq.difficulty = ?
                    AND fq.is_active = 1
                    AND NOT EXISTS (
                        SELECT 1
                        FROM foundational_question_usage u
                        WHERE u.student_id = ?
                        AND u.question_id = fq.id
                    )
                    ORDER BY RANDOM()
                    LIMIT ?
                `,
                args: [
                    skill.metricId,
                    skill.difficulty,
                    studentId,
                    questionLimit
                ]
            });

            let selectedQuestions = unusedResult.rows;

            // Reuse older questions if the bank has too few new ones.
            if (selectedQuestions.length < questionLimit) {
                const selectedIds = selectedQuestions.map(q => q.id);

                let additionalResult;

                if (selectedIds.length > 0) {
                    const idPlaceholders = selectedIds.map(() => '?').join(',');

                    additionalResult = await transaction.execute({
                        sql: `
                            SELECT *
                            FROM foundational_questions
                            WHERE metric_id = ?
                            AND difficulty = ?
                            AND is_active = 1
                            AND id NOT IN (${idPlaceholders})
                            ORDER BY RANDOM()
                            LIMIT ?
                        `,
                        args: [
                            skill.metricId,
                            skill.difficulty,
                            ...selectedIds,
                            questionLimit - selectedQuestions.length
                        ]
                    });
                } else {
                    additionalResult = await transaction.execute({
                        sql: `
                            SELECT *
                            FROM foundational_questions
                            WHERE metric_id = ?
                            AND difficulty = ?
                            AND is_active = 1
                            ORDER BY RANDOM()
                            LIMIT ?
                        `,
                        args: [
                            skill.metricId,
                            skill.difficulty,
                            questionLimit
                        ]
                    });
                }

                selectedQuestions = [
                    ...selectedQuestions,
                    ...additionalResult.rows
                ];
            }

            if (selectedQuestions.length === 0) continue;

            const formattedQuestions = selectedQuestions.map(question => {
                usedQuestionIds.push(question.id);

                return {
                    id: question.id,
                    question_type: question.question_type,
                    question_en: question.question_en,
                    question_ta: question.question_ta,
                    instructions_en: question.instructions_en || '',
                    instructions_ta: question.instructions_ta || '',
                    options_en: parseOptions(question.options_en),
                    options_ta: parseOptions(question.options_ta),
                    correct_answer_en: question.correct_answer_en,
                    correct_answer_ta: question.correct_answer_ta,
                    explanation_en: question.explanation_en,
                    explanation_ta: question.explanation_ta,
                    marks: question.marks
                };
            });

            sections.push({
                metricCode: skill.metricCode,
                skillName: skill.skillName,
                domain: skill.domain,
                score: skill.score,
                difficulty: skill.difficulty,
                questions: formattedQuestions
            });

            remainingQuestions -= formattedQuestions.length;
        }

        // Record questions used by this student.
        for (const questionId of usedQuestionIds) {
            await transaction.execute({
                sql: `
                    INSERT INTO foundational_question_usage (
                        student_id,
                        question_id
                    )
                    VALUES (?, ?)
                `,
                args: [studentId, questionId]
            });
        }

        await transaction.commit();
        transaction = null;

        // 8. Return the worksheet.
        let message;

        if (sections.length > 0) {
            message = 'Adaptive worksheet generated successfully.';
        } else {
            message = 'Learning gaps were identified, but no matching questions are available. Please add questions to the foundational question bank.';
        }

        return res.json({
            success: true,
            message,
            worksheet: {
                student,
                assessmentDate: assessment.assessment_date,
                language,
                totalQuestions: usedQuestionIds.length,
                sections
            }
        });

    } catch (error) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.error('Transaction rollback error:', rollbackError);
            }
        }

        console.error('Adaptive worksheet generation error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to generate the worksheet.',
            error: error.message
        });
    }
});

module.exports = router;
