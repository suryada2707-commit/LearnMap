
const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get learning gap analysis for all students
router.get('/', async (req, res) => {
    try {
        const studentsResult = await db.execute(`
            SELECT id, name, register_number, grade, section
            FROM students
            ORDER BY name
        `);

        const students = studentsResult.rows;
        const analysis = [];

        for (const student of students) {

            // Find the latest assessment
            const assessmentResult = await db.execute({
                sql: `
                    SELECT id, assessment_date, assessment_type
                    FROM assessments
                    WHERE student_id = ?
                    ORDER BY assessment_date DESC, id DESC
                    LIMIT 1
                `,
                args: [student.id]
            });

            const latestAssessment = assessmentResult.rows[0];

            // Student has no assessment
            if (!latestAssessment) {
                analysis.push({
                    student,
                    assessment: null,
                    metrics: []
                });

                continue;
            }

            // Retrieve ALL foundational metrics.
            // LEFT JOIN includes unassessed skills.
            const resultsResult = await db.execute({
                sql: `
                    SELECT
                        m.id AS metric_id,
                        m.code,
                        m.domain,
                        m.name AS metric_name,
                        m.description,
                        ar.correct_items,
                        ar.total_items
                    FROM metrics m
                    LEFT JOIN assessment_results ar
                        ON ar.metric_id = m.id
                        AND ar.assessment_id = ?
                    ORDER BY
                        CASE
                            WHEN m.domain = 'Literacy' THEN 1
                            WHEN m.domain = 'Numeracy' THEN 2
                            ELSE 3
                        END,
                        m.id
                `,
                args: [latestAssessment.id]
            });

            const metrics = resultsResult.rows.map(result => {

                // Skill was not assessed
                if (
                    result.correct_items === null ||
                    result.total_items === null ||
                    Number(result.total_items) <= 0
                ) {
                    return {
                        ...result,
                        percentage: null,
                        category: 'Not Assessed'
                    };
                }

                const percentage = Math.round(
                    (Number(result.correct_items) /
                    Number(result.total_items)) * 100
                );

                let category;

                if (percentage >= 80) {
                    category = 'Strong';
                } else if (percentage >= 60) {
                    category = 'Developing';
                } else {
                    category = 'Needs Support';
                }

                return {
                    ...result,
                    percentage,
                    category
                };
            });

            analysis.push({
                student,
                assessment: latestAssessment,
                metrics
            });
        }

        res.json(analysis);

    } catch (error) {
        console.error('Learning gap analysis error:', error);

        res.status(500).json({
            message: 'Unable to analyse learning gaps'
        });
    }
});

module.exports = router;
