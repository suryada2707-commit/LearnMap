
const express = require('express');
const router = express.Router();
const db = require('../database/db');

// ============================================
// CLASS-WIDE PROGRESS
// ============================================

router.get('/class', async (req, res) => {
    try {
        const studentsResult = await db.execute(`
            SELECT id, name, register_number, grade, section
            FROM students
            ORDER BY grade, section, name
        `);

        const students = studentsResult.rows;
        const classData = [];

        for (const student of students) {

            // Find latest assessment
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

            if (!latestAssessment) {
                classData.push({
                    ...student,
                    assessment_date: null,
                    overall_score: null,
                    literacy_score: null,
                    numeracy_score: null,
                    metrics_assessed: 0,
                    status: 'Not Assessed'
                });

                continue;
            }

            // Retrieve scores from latest assessment
            const metricsResult = await db.execute({
                sql: `
                    SELECT
                        m.domain,
                        m.name,
                        ar.correct_items,
                        ar.total_items,
                        ROUND(
                            ar.correct_items * 100.0 / ar.total_items,
                            2
                        ) AS percentage
                    FROM assessment_results ar
                    JOIN metrics m ON ar.metric_id = m.id
                    WHERE ar.assessment_id = ?
                `,
                args: [latestAssessment.id]
            });

            const metrics = metricsResult.rows.map(metric => ({
                ...metric,
                percentage: Number(metric.percentage)
            }));

            const literacyMetrics = metrics.filter(
                metric => metric.domain === 'Literacy'
            );

            const numeracyMetrics = metrics.filter(
                metric => metric.domain === 'Numeracy'
            );

            const average = list => list.length > 0
                ? Number(
                    (
                        list.reduce(
                            (sum, metric) => sum + metric.percentage,
                            0
                        ) / list.length
                    ).toFixed(2)
                )
                : null;

            const literacyScore = average(literacyMetrics);
            const numeracyScore = average(numeracyMetrics);
            const overallScore = average(metrics);

            classData.push({
                ...student,
                assessment_date: latestAssessment.assessment_date,
                assessment_type: latestAssessment.assessment_type,
                overall_score: overallScore,
                literacy_score: literacyScore,
                numeracy_score: numeracyScore,
                metrics_assessed: metrics.length,
                status: overallScore < 60
                    ? 'Priority Support'
                    : overallScore < 80
                        ? 'Developing'
                        : 'Strong'
            });
        }

        const assessedStudents = classData.filter(
            student => student.overall_score !== null
        );

        const classAverage = assessedStudents.length > 0
            ? Number(
                (
                    assessedStudents.reduce(
                        (sum, student) => sum + student.overall_score,
                        0
                    ) / assessedStudents.length
                ).toFixed(2)
            )
            : null;

        const priorityCount = classData.filter(
            student => student.status === 'Priority Support'
        ).length;

        const developingCount = classData.filter(
            student => student.status === 'Developing'
        ).length;

        const strongCount = classData.filter(
            student => student.status === 'Strong'
        ).length;

        const notAssessedCount = classData.filter(
            student => student.status === 'Not Assessed'
        ).length;

        res.json({
            total_students: students.length,
            assessed_students: assessedStudents.length,
            class_average: classAverage,
            priority_support: priorityCount,
            developing: developingCount,
            strong: strongCount,
            not_assessed: notAssessedCount,
            students: classData
        });

    } catch (error) {
        console.error('Class progress error:', error);

        res.status(500).json({
            message: 'Unable to retrieve class progress'
        });
    }
});

// ============================================
// INDIVIDUAL STUDENT PROGRESS
// ============================================

router.get('/:studentId', async (req, res) => {
    const studentId = Number(req.params.studentId);

    if (!Number.isInteger(studentId) || studentId <= 0) {
        return res.status(400).json({
            message: 'Invalid student ID'
        });
    }

    try {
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
                message: 'Student not found'
            });
        }

        const assessmentResult = await db.execute({
            sql: `
                SELECT
                    a.id AS assessment_id,
                    a.assessment_date,
                    a.assessment_type,
                    a.notes,
                    m.id AS metric_id,
                    m.code AS metric_code,
                    m.domain,
                    m.name AS metric_name,
                    ar.correct_items,
                    ar.total_items,
                    ROUND(
                        (ar.correct_items * 100.0 / ar.total_items),
                        2
                    ) AS percentage
                FROM assessments a
                JOIN assessment_results ar
                    ON a.id = ar.assessment_id
                JOIN metrics m
                    ON ar.metric_id = m.id
                WHERE a.student_id = ?
                ORDER BY a.assessment_date ASC, a.id ASC, m.id ASC
            `,
            args: [studentId]
        });

        const assessmentData = assessmentResult.rows.map(row => ({
            ...row,
            percentage: Number(row.percentage),
            correct_items: Number(row.correct_items),
            total_items: Number(row.total_items)
        }));

        const assessmentsMap = new Map();

        for (const row of assessmentData) {
            if (!assessmentsMap.has(row.assessment_id)) {
                assessmentsMap.set(row.assessment_id, {
                    assessment_id: row.assessment_id,
                    assessment_date: row.assessment_date,
                    assessment_type: row.assessment_type,
                    notes: row.notes,
                    metrics: []
                });
            }

            assessmentsMap.get(row.assessment_id).metrics.push({
                metric_id: row.metric_id,
                metric_code: row.metric_code,
                domain: row.domain,
                metric_name: row.metric_name,
                correct_items: row.correct_items,
                total_items: row.total_items,
                percentage: row.percentage
            });
        }

        const assessments = Array.from(assessmentsMap.values());

        const latestAssessment = assessments.length > 0
            ? assessments[assessments.length - 1]
            : null;

        const previousAssessment = assessments.length > 1
            ? assessments[assessments.length - 2]
            : null;

        const comparison = [];

        if (latestAssessment) {
            const previousMetrics = new Map();

            if (previousAssessment) {
                for (const metric of previousAssessment.metrics) {
                    previousMetrics.set(metric.metric_id, metric);
                }
            }

            for (const latestMetric of latestAssessment.metrics) {
                const previousMetric = previousMetrics.get(
                    latestMetric.metric_id
                );

                const previousScore = previousMetric
                    ? previousMetric.percentage
                    : null;

                const improvement = previousScore !== null
                    ? Number(
                        (
                            latestMetric.percentage - previousScore
                        ).toFixed(2)
                    )
                    : null;

                comparison.push({
                    metric_id: latestMetric.metric_id,
                    metric_code: latestMetric.metric_code,
                    domain: latestMetric.domain,
                    metric_name: latestMetric.metric_name,
                    previous_score: previousScore,
                    latest_score: latestMetric.percentage,
                    improvement,
                    status: improvement === null
                        ? 'No Previous Data'
                        : improvement > 0
                            ? 'Improved'
                            : improvement < 0
                                ? 'Declined'
                                : 'No Change'
                });
            }
        }

        const domainSummary = {
            Literacy: null,
            Numeracy: null
        };

        if (latestAssessment) {
            for (const domain of ['Literacy', 'Numeracy']) {
                const domainMetrics = latestAssessment.metrics.filter(
                    metric => metric.domain === domain
                );

                if (domainMetrics.length > 0) {
                    const average = domainMetrics.reduce(
                        (sum, metric) => sum + metric.percentage,
                        0
                    ) / domainMetrics.length;

                    domainSummary[domain] = Number(average.toFixed(2));
                }
            }
        }

        const overallScore = latestAssessment &&
            latestAssessment.metrics.length > 0
            ? Number(
                (
                    latestAssessment.metrics.reduce(
                        (sum, metric) => sum + metric.percentage,
                        0
                    ) / latestAssessment.metrics.length
                ).toFixed(2)
            )
            : null;

        res.json({
            student,
            total_assessments: assessments.length,
            latest_assessment: latestAssessment,
            previous_assessment: previousAssessment,
            comparison,
            domain_summary: domainSummary,
            overall_score: overallScore,
            assessment_history: assessments
        });

    } catch (error) {
        console.error('Progress tracking error:', error);

        res.status(500).json({
            message: 'Unable to retrieve student progress'
        });
    }
});

module.exports = router;
