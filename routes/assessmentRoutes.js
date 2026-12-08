
const express = require('express');
const router = express.Router();

const db = require('../database/db');

// ============================================
// GET ALL FOUNDATIONAL LEARNING METRICS
// ============================================

router.get('/metrics', (req, res) => {
    try {
        const metrics = db.prepare(`
            SELECT
                id,
                code,
                domain,
                name,
                description
            FROM metrics
            ORDER BY domain, id
        `).all();

        res.json(metrics);

    } catch (error) {
        console.error('Error loading metrics:', error);

        res.status(500).json({
            message: 'Failed to load learning metrics.'
        });
    }
});

// ============================================
// SAVE STUDENT ASSESSMENT
// ============================================

router.post('/', (req, res) => {
    try {
        const {
            student_id,
            assessment_date,
            assessment_type,
            notes,
            results
        } = req.body;

        // Basic validation
        if (
            !student_id ||
            !assessment_date ||
            !assessment_type ||
            !Array.isArray(results) ||
            results.length === 0
        ) {
            return res.status(400).json({
                message: 'Please provide all required assessment details.'
            });
        }

        if (!Number.isInteger(Number(student_id))) {
            return res.status(400).json({
                message: 'Invalid student ID.'
            });
        }

        // Check whether student exists
        const student = db.prepare(`
            SELECT id
            FROM students
            WHERE id = ?
        `).get(Number(student_id));

        if (!student) {
            return res.status(404).json({
                message: 'Student not found.'
            });
        }

        // Validate each skill result
        const metricIds = new Set();

        for (const result of results) {
            const metricId = Number(result.metric_id);
            const correct = Number(result.correct_items);
            const total = Number(result.total_items);

            if (
                !Number.isInteger(metricId) ||
                !Number.isInteger(correct) ||
                !Number.isInteger(total) ||
                correct < 0 ||
                total <= 0 ||
                correct > total
            ) {
                return res.status(400).json({
                    message: 'Invalid assessment values. Check correct and total questions.'
                });
            }

            if (metricIds.has(metricId)) {
                return res.status(400).json({
                    message: 'Duplicate learning skill in assessment.'
                });
            }

            metricIds.add(metricId);
        }

        // Verify that all submitted metrics exist
        const metricCheck = db.prepare(`
            SELECT id
            FROM metrics
            WHERE id = ?
        `);

        for (const result of results) {
            const metric = metricCheck.get(
                Number(result.metric_id)
            );

            if (!metric) {
                return res.status(400).json({
                    message: `Invalid metric ID: ${result.metric_id}`
                });
            }
        }

        // Insert assessment and its results together
        const saveAssessment = db.transaction(() => {

            const assessmentResult = db.prepare(`
                INSERT INTO assessments (
                    student_id,
                    assessment_date,
                    assessment_type,
                    notes
                )
                VALUES (?, ?, ?, ?)
            `).run(
                Number(student_id),
                assessment_date,
                assessment_type,
                notes || ''
            );

            const assessmentId = assessmentResult.lastInsertRowid;

            const insertResult = db.prepare(`
                INSERT INTO assessment_results (
                    assessment_id,
                    metric_id,
                    correct_items,
                    total_items
                )
                VALUES (?, ?, ?, ?)
            `);

            for (const result of results) {
                insertResult.run(
                    assessmentId,
                    Number(result.metric_id),
                    Number(result.correct_items),
                    Number(result.total_items)
                );
            }

            return assessmentId;
        });

        const assessmentId = saveAssessment();

        res.status(201).json({
            message: 'Assessment saved successfully.',
            assessment_id: assessmentId
        });

    } catch (error) {
        console.error('Error saving assessment:', error);

        res.status(500).json({
            message: 'Failed to save assessment.'
        });
    }
});

module.exports = router;
