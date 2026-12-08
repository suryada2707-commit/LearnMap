
const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all students
router.get('/', async (req, res) => {
    try {
        const result = await db.execute(
            'SELECT * FROM students ORDER BY id DESC'
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({
            message: 'Error fetching students'
        });
    }
});

// Add a student
router.post('/', async (req, res) => {
    const { name, register_number, grade, section } = req.body;

    if (!name || !register_number || !grade) {
        return res.status(400).json({
            message: 'Name, register number and grade are required'
        });
    }

    try {
        const result = await db.execute({
            sql: `
                INSERT INTO students (name, register_number, grade, section)
                VALUES (?, ?, ?, ?)
            `,
            args: [
                name.trim(),
                register_number.trim(),
                Number(grade),
                section || ''
            ]
        });

        res.status(201).json({
            message: 'Student added successfully',
            id: Number(result.lastInsertRowid)
        });

    } catch (error) {
        console.error('Error adding student:', error);

        if (
            error.message?.toLowerCase().includes('unique') ||
            error.code === 'SQLITE_CONSTRAINT_UNIQUE'
        ) {
            return res.status(409).json({
                message: 'Register number already exists'
            });
        }

        res.status(500).json({
            message: 'Error adding student'
        });
    }
});

// Delete a student
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.execute({
            sql: 'DELETE FROM students WHERE id = ?',
            args: [Number(req.params.id)]
        });

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.json({
            message: 'Student deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting student:', error);

        res.status(500).json({
            message: 'Error deleting student'
        });
    }
});

module.exports = router;
