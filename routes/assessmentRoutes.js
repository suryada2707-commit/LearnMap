
const express = require('express');
const router = express.Router();
const db = require('../database/db');

// ============================================
// GET ALL FOUNDATIONAL LEARNING METRICS
// ============================================

router.get('/metrics', async (req, res) => {
    try {
        const result = await db.execute(`
            SELECT
                id,
                code,
                domain,
                name,
                description
            FROM metrics
            ORDER BY domain, id
        `);

        res.json(result.rows);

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

router.post('/', async (req, res) => {
    let transaction;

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
        const studentCheck = await db.execute({
            sql: 'SELECT id FROM students WHERE id = ?',
            args: [Number(student_id)]
        });

        if (studentCheck.rows.length === 0) {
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
        const metricCheck = await db.execute({
            sql: `
                SELECT id
                FROM metrics
                WHERE id IN (${results.map(() => '?').join(', ')})
            `,
            args: [...metricIds]
        });

        const existingMetricIds = new Set(
            metricCheck.rows.map(row => Number(row.id))
        );

        for (const metricId of metricIds) {
            if (!existingMetricIds.has(metricId)) {
                return res.status(400).json({
                    message: `Invalid metric ID: ${metricId}`
                });
            }
        }

        // Start Turso transaction
        transaction = await db.transaction('write');

        // Insert assessment
        const assessmentResult = await transaction.execute({
            sql: `
                INSERT INTO assessments (
                    student_id,
                    assessment_date,
                    assessment_type,
                    notes
                )
                VALUES (?, ?, ?, ?)
            `,
            args: [
                Number(student_id),
                assessment_date,
                assessment_type,
                notes || ''
            ]
        });

        const assessmentId = assessmentResult.lastInsertRowid;

        // Insert individual skill results
        for (const result of results) {
            await transaction.execute({
                sql: `
                    INSERT INTO assessment_results (
                        assessment_id,
                        metric_id,
                        correct_items,
                        total_items
                    )
                    VALUES (?, ?, ?, ?)
                `,
                args: [
                    assessmentId,
                    Number(result.metric_id),
                    Number(result.correct_items),
                    Number(result.total_items)
                ]
            });
        }

        // Commit all changes together
        await transaction.commit();
        transaction = null;

        res.status(201).json({
            message: 'Assessment saved successfully.',
            assessment_id: Number(assessmentId)
        });

    } catch (error) {
        // Roll back if anything fails
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.error('Transaction rollback error:', rollbackError);
            }
        }

        console.error('Error saving assessment:', error);

        res.status(500).json({
            message: 'Failed to save assessment.'
        });
    }
});

module.exports = router;
