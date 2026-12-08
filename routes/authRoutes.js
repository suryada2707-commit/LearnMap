
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/db');

const router = express.Router();

// Staff registration
router.post('/register', async (req, res) => {
    try {
        const {
            staffName,
            staffId,
            email,
            schoolName,
            password
        } = req.body;

        if (!staffName || !staffId || !email || !schoolName || !password) {
            return res.status(400).json({
                message: 'All fields are required.'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must be at least 6 characters.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedStaffId = staffId.trim();

        const existingStaff = await db.execute({
            sql: `
                SELECT id FROM staff
                WHERE email = ? OR staff_id = ?
            `,
            args: [normalizedEmail, normalizedStaffId]
        });

        if (existingStaff.rows.length > 0) {
            return res.status(409).json({
                message: 'Email or Staff ID already registered.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await db.execute({
            sql: `
                INSERT INTO staff (
                    staff_name,
                    staff_id,
                    email,
                    school_name,
                    password_hash
                )
                VALUES (?, ?, ?, ?, ?)
            `,
            args: [
                staffName.trim(),
                normalizedStaffId,
                normalizedEmail,
                schoolName.trim(),
                passwordHash
            ]
        });

        res.status(201).json({
            message: 'Staff registration successful!'
        });

    } catch (error) {
        console.error('Registration error:', error);

        res.status(500).json({
            message: 'Server error during registration.'
        });
    }
});

// Staff login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required.'
            });
        }

        const result = await db.execute({
            sql: `
                SELECT * FROM staff
                WHERE email = ?
            `,
            args: [email.trim().toLowerCase()]
        });

        const staff = result.rows[0];

        if (!staff) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            staff.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        res.json({
            message: 'Login successful!',
            staff: {
                id: staff.id,
                staffName: staff.staff_name,
                staffId: staff.staff_id,
                email: staff.email,
                schoolName: staff.school_name
            }
        });

    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            message: 'Server error during login.'
        });
    }
});

module.exports = router;
