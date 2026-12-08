
const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Dashboard summary API
router.get('/', async (req, res) => {
    try {
        // Total students
        const studentsResult = await db.execute(`
            SELECT COUNT(*) AS count FROM students
        `);

        const totalStudents = Number(studentsResult.rows[0].count);

        // Total assessment records
        const assessmentsResult = await db.execute(`
            SELECT COUNT(*) AS count FROM assessments
        `);

        const totalAssessments = Number(assessmentsResult.rows[0].count);

        // Latest assessment for each student
        const latestAssessmentsResult = await db.execute(`
            SELECT a.id, a.student_id
            FROM assessments a
            WHERE a.id = (
                SELECT a2.id
                FROM assessments a2
                WHERE a2.student_id = a.student_id
                ORDER BY a2.assessment_date DESC, a2.id DESC
                LIMIT 1
            )
        `);

        const latestAssessments = latestAssessmentsResult.rows;

        let prioritySupport = 0;
        let developing = 0;
        let strong = 0;
        let assessedStudents = 0;

        const metricTotals = {};

        for (const assessment of latestAssessments) {
            const resultsResult = await db.execute({
                sql: `
                    SELECT
                        m.id AS metric_id,
                        m.name AS metric_name,
                        m.domain,
                        ar.correct_items,
                        ar.total_items,
                        (ar.correct_items * 100.0 / ar.total_items)
                            AS percentage
                    FROM assessment_results ar
                    JOIN metrics m ON m.id = ar.metric_id
                    WHERE ar.assessment_id = ?
                `,
                args: [assessment.id]
            });

            const results = resultsResult.rows.map(result => ({
                ...result,
                percentage: Number(result.percentage)
            }));

            if (results.length === 0) continue;

            assessedStudents++;

            const overall = results.reduce(
                (sum, result) => sum + result.percentage,
                0
            ) / results.length;

            if (overall < 60) {
                prioritySupport++;
            } else if (overall < 80) {
                developing++;
            } else {
                strong++;
            }

            for (const result of results) {
                const metricId = result.metric_id;

                if (!metricTotals[metricId]) {
                    metricTotals[metricId] = {
                        metric_name: result.metric_name,
                        domain: result.domain,
                        total: 0,
                        count: 0
                    };
                }

                metricTotals[metricId].total += result.percentage;
                metricTotals[metricId].count++;
            }
        }

        const learningFocus = Object.values(metricTotals)
            .map(metric => ({
                metric_name: metric.metric_name,
                domain: metric.domain,
                average: Number(
                    (metric.total / metric.count).toFixed(2)
                )
            }))
            .sort((a, b) => a.average - b.average);

        const classAverage = learningFocus.length > 0
            ? Number(
                (
                    learningFocus.reduce(
                        (sum, metric) => sum + metric.average,
                        0
                    ) / learningFocus.length
                ).toFixed(2)
            )
            : null;

        res.json({
            total_students: totalStudents,
            total_assessments: totalAssessments,
            assessed_students: assessedStudents,
            priority_support: prioritySupport,
            developing,
            strong,
            class_average: classAverage,
            learning_focus: learningFocus
        });

    } catch (error) {
        console.error('Dashboard error:', error);

        res.status(500).json({
            message: 'Unable to load dashboard data'
        });
    }
});

module.exports = router;
