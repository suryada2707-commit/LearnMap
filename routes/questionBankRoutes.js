
const express = require("express");
const router = express.Router();
const db = require("../database/db");

// Helper: validate required text
function isValidText(value) {
    return typeof value === "string" && value.trim().length > 0;
}

// GET ALL SUBJECTS
router.get("/subjects", (req, res) => {
    try {
        const subjects = db.prepare(`
            SELECT *
            FROM subjects
            ORDER BY domain, name
        `).all();

        res.json(subjects);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ADD SUBJECT
router.post("/subjects", (req, res) => {
    try {
        const { name, domain } = req.body;

        if (!isValidText(name) ||
            !["Literacy", "Numeracy"].includes(domain)) {
            return res.status(400).json({
                error: "Valid subject name and domain are required."
            });
        }

        const result = db.prepare(`
            INSERT INTO subjects (name, domain)
            VALUES (?, ?)
        `).run(name.trim(), domain);

        res.status(201).json({
            message: "Subject added successfully.",
            id: result.lastInsertRowid
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET CHAPTERS
router.get("/chapters", (req, res) => {
    try {
        const { grade, subject_id } = req.query;

        let sql = `
            SELECT
                c.*,
                s.name AS subject_name,
                s.domain
            FROM chapters c
            JOIN subjects s ON c.subject_id = s.id
            WHERE 1 = 1
        `;

        const params = [];

        if (grade !== undefined) {
            const gradeNumber = Number(grade);

            if (!Number.isInteger(gradeNumber) ||
                gradeNumber < 6 || gradeNumber > 10) {
                return res.status(400).json({
                    error: "Grade must be between 6 and 10."
                });
            }

            sql += " AND c.grade = ?";
            params.push(gradeNumber);
        }

        if (subject_id !== undefined) {
            const subjectNumber = Number(subject_id);

            if (!Number.isInteger(subjectNumber) ||
                subjectNumber < 1) {
                return res.status(400).json({
                    error: "Invalid subject ID."
                });
            }

            sql += " AND c.subject_id = ?";
            params.push(subjectNumber);
        }

        sql += " ORDER BY c.grade, s.name, c.chapter_name";

        res.json(db.prepare(sql).all(...params));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ADD CHAPTER
router.post("/chapters", (req, res) => {
    try {
        const { grade, subject_id, chapter_name } = req.body;

        if (!Number.isInteger(Number(grade)) ||
            Number(grade) < 6 || Number(grade) > 10 ||
            !Number.isInteger(Number(subject_id)) ||
            Number(subject_id) < 1 ||
            !isValidText(chapter_name)) {
            return res.status(400).json({
                error: "Valid grade, subject ID and chapter name are required."
            });
        }

        const result = db.prepare(`
            INSERT INTO chapters (grade, subject_id, chapter_name)
            VALUES (?, ?, ?)
        `).run(Number(grade), Number(subject_id), chapter_name.trim());

        res.status(201).json({
            message: "Chapter added successfully.",
            id: result.lastInsertRowid
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET CONCEPTS
router.get("/concepts", (req, res) => {
    try {
        const { chapter_id, grade, domain } = req.query;

        let sql = `
            SELECT
                co.*,
                ch.chapter_name,
                ch.grade,
                s.name AS subject_name,
                s.domain
            FROM concepts co
            JOIN chapters ch ON co.chapter_id = ch.id
            JOIN subjects s ON ch.subject_id = s.id
            WHERE 1 = 1
        `;

        const params = [];

        if (chapter_id !== undefined) {
            const id = Number(chapter_id);

            if (!Number.isInteger(id) || id < 1) {
                return res.status(400).json({
                    error: "Invalid chapter ID."
                });
            }

            sql += " AND co.chapter_id = ?";
            params.push(id);
        }

        if (grade !== undefined) {
            const gradeNumber = Number(grade);

            if (!Number.isInteger(gradeNumber) ||
                gradeNumber < 6 || gradeNumber > 10) {
                return res.status(400).json({
                    error: "Invalid grade."
                });
            }

            sql += " AND ch.grade = ?";
            params.push(gradeNumber);
        }

        if (domain !== undefined) {
            if (!["Literacy", "Numeracy"].includes(domain)) {
                return res.status(400).json({
                    error: "Invalid domain."
                });
            }

            sql += " AND s.domain = ?";
            params.push(domain);
        }

        sql += " ORDER BY ch.grade, ch.chapter_name, co.concept_name";

        res.json(db.prepare(sql).all(...params));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ADD CONCEPT
router.post("/concepts", (req, res) => {
    try {
        const {
            chapter_id,
            concept_name,
            description,
            existing_metric_code
        } = req.body;

        if (!Number.isInteger(Number(chapter_id)) ||
            Number(chapter_id) < 1 ||
            !isValidText(concept_name)) {
            return res.status(400).json({
                error: "Valid chapter ID and concept name are required."
            });
        }

        const result = db.prepare(`
            INSERT INTO concepts (
                chapter_id,
                concept_name,
                description,
                existing_metric_code
            )
            VALUES (?, ?, ?, ?)
        `).run(
            Number(chapter_id),
            concept_name.trim(),
            description || null,
            existing_metric_code || null
        );

        res.status(201).json({
            message: "Concept added successfully.",
            id: result.lastInsertRowid
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET QUESTIONS
router.get("/questions", (req, res) => {
    try {
        const { grade, concept_id, difficulty } = req.query;

        let sql = `
            SELECT
                q.*,
                co.concept_name,
                ch.chapter_name,
                s.name AS subject_name,
                s.domain
            FROM questions q
            JOIN concepts co ON q.concept_id = co.id
            JOIN chapters ch ON co.chapter_id = ch.id
            JOIN subjects s ON ch.subject_id = s.id
            WHERE q.is_active = 1
        `;

        const params = [];

        if (grade !== undefined) {
            const gradeNumber = Number(grade);

            if (!Number.isInteger(gradeNumber) ||
                gradeNumber < 6 || gradeNumber > 10) {
                return res.status(400).json({
                    error: "Grade must be between 6 and 10."
                });
            }

            sql += " AND q.grade = ?";
            params.push(gradeNumber);
        }

        if (concept_id !== undefined) {
            const id = Number(concept_id);

            if (!Number.isInteger(id) || id < 1) {
                return res.status(400).json({
                    error: "Invalid concept ID."
                });
            }

            sql += " AND q.concept_id = ?";
            params.push(id);
        }

        if (difficulty !== undefined) {
            if (![
                "Beginner",
                "Intermediate",
                "Advanced"
            ].includes(difficulty)) {
                return res.status(400).json({
                    error: "Invalid difficulty level."
                });
            }

            sql += " AND q.difficulty = ?";
            params.push(difficulty);
        }

        sql += " ORDER BY q.grade, co.concept_name, q.difficulty";

        const questions = db.prepare(sql).all(...params);

        res.json(questions.map(question => ({
            ...question,
            options: question.options
                ? JSON.parse(question.options)
                : []
        })));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ADD QUESTION
router.post("/questions", (req, res) => {
    try {
        const {
            concept_id,
            grade,
            difficulty,
            question_type,
            question_text,
            options,
            correct_answer,
            explanation,
            marks
        } = req.body;

        if (!Number.isInteger(Number(concept_id)) ||
            Number(concept_id) < 1 ||
            !Number.isInteger(Number(grade)) ||
            Number(grade) < 6 || Number(grade) > 10 ||
            !["Beginner", "Intermediate", "Advanced"].includes(difficulty) ||
            !isValidText(question_text) ||
            !isValidText(correct_answer) ||
            (marks !== undefined &&
                (!Number.isFinite(Number(marks)) || Number(marks) <= 0)) ||
            (options !== undefined && !Array.isArray(options))) {
            return res.status(400).json({
                error: "Please provide valid question details."
            });
        }

        const concept = db.prepare(`
            SELECT ch.grade
            FROM concepts co
            JOIN chapters ch ON co.chapter_id = ch.id
            WHERE co.id = ?
        `).get(Number(concept_id));

        if (!concept) {
            return res.status(404).json({
                error: "Concept not found."
            });
        }

        if (concept.grade !== Number(grade)) {
            return res.status(400).json({
                error: "Question grade must match the concept grade."
            });
        }

        const result = db.prepare(`
            INSERT INTO questions (
                concept_id,
                grade,
                difficulty,
                question_type,
                question_text,
                options,
                correct_answer,
                explanation,
                marks
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            Number(concept_id),
            Number(grade),
            difficulty,
            question_type || "Short Answer",
            question_text.trim(),
            options ? JSON.stringify(options) : null,
            correct_answer.trim(),
            explanation || null,
            marks === undefined ? 1 : Number(marks)
        );

        res.status(201).json({
            message: "Question added successfully.",
            id: result.lastInsertRowid
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DISABLE QUESTION (SOFT DELETE)
router.patch("/questions/:id/disable", (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({
                error: "Invalid question ID."
            });
        }

        const result = db.prepare(`
            UPDATE questions
            SET is_active = 0
            WHERE id = ?
        `).run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                error: "Question not found."
            });
        }

        res.json({
            message: "Question disabled successfully."
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
