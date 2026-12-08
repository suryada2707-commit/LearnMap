const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all students
router.get('/', (req, res) => {
    const students = db.prepare('SELECT * FROM students ORDER BY id DESC').all();
    res.json(students);
});

// Add a student
router.post('/', (req, res) => {
    const { name, register_number, grade, section } = req.body;

    if (!name || !register_number || !grade) {
        return res.status(400).json({
            message: 'Name, register number and grade are required'
        });
    }

    try {
        const result = db.prepare(`
            INSERT INTO students (name, register_number, grade, section)
            VALUES (?, ?, ?, ?)
        `).run(name, register_number, grade, section || '');

        res.status(201).json({
            message: 'Student added successfully',
            id: result.lastInsertRowid
        });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({
                message: 'Register number already exists'
            });
        }

        res.status(500).json({ message: 'Error adding student' });
    }
});

// Delete a student
router.delete('/:id', (req, res) => {
    const result = db.prepare('DELETE FROM students WHERE id = ?')
        .run(req.params.id);

    if (result.changes === 0) {
        return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
});

module.exports = router;