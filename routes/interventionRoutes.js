
const express = require('express');
const router = express.Router();

const db = require('../database/db');
const { getIntervention } = require('../services/interventionService');

// Retrieve interventions based on students' latest assessments
router.get('/', async (req, res) => {
    try {

        // Get students who have assessments
        const studentsResult = await db.execute(`
            SELECT
                s.id,
                s.name,
                s.register_number,
                s.grade,
                s.section
            FROM students s
            WHERE EXISTS (
                SELECT 1
                FROM assessments a
                WHERE a.student_id = s.id
            )
            ORDER BY s.name
        `);

        const students = studentsResult.rows;
        const interventionResults = [];

        for (const student of students) {

            // Find the latest assessment for each student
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

            const assessment = assessmentResult.rows[0];

            if (!assessment) {
                continue;
            }

            // Get metric scores from the latest assessment
            const metricsResult = await db.execute({
                sql: `
                    SELECT
                        m.id AS metric_id,
                        m.code,
                        m.domain,
                        m.name AS metric_name,
                        m.description,
                        ar.correct_items,
                        ar.total_items
                    FROM assessment_results ar
                    JOIN metrics m ON m.id = ar.metric_id
                    WHERE ar.assessment_id = ?
                    ORDER BY m.domain, m.id
                `,
                args: [assessment.id]
            });

            const metrics = metricsResult.rows;
            const recommendations = [];

            for (const metric of metrics) {

                const percentage = Math.round(
                    (Number(metric.correct_items) /
                    Number(metric.total_items)) * 100
                );

                let category;

                if (percentage >= 80) {
                    category = 'Strong';
                } else if (percentage >= 60) {
                    category = 'Developing';
                } else {
                    category = 'Needs Support';
                }

                // Only recommend practice for skills below 80%
                if (category === 'Strong') {
                    continue;
                }

                const intervention = getIntervention(metric.code);

                if (!intervention) {
                    continue;
                }

                recommendations.push({
                    metric_code: metric.code,
                    metric_name: metric.metric_name,
                    domain: metric.domain,
                    percentage,
                    category,
                    correct_items: Number(metric.correct_items),
                    total_items: Number(metric.total_items),
                    intervention
                });
            }

            interventionResults.push({
                student,
                assessment,
                recommendations
            });
        }

        res.json(interventionResults);

    } catch (error) {
        console.error('Intervention retrieval error:', error);

        res.status(500).json({
            message: 'Unable to retrieve intervention recommendations'
        });
    }
});

module.exports = router;
