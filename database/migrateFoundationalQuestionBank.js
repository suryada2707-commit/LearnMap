
const db = require('./db');

async function migrateFoundationalQuestionBank() {
    try {
        console.log('Creating foundational question bank tables...');

        await db.executeMultiple(`
            CREATE TABLE IF NOT EXISTS foundational_questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                metric_id INTEGER NOT NULL,
                difficulty TEXT NOT NULL
                    CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
                question_type TEXT NOT NULL DEFAULT 'text',
                question_en TEXT NOT NULL,
                question_ta TEXT NOT NULL,
                instructions_en TEXT,
                instructions_ta TEXT,
                options_en TEXT,
                options_ta TEXT,
                correct_answer_en TEXT NOT NULL,
                correct_answer_ta TEXT NOT NULL,
                explanation_en TEXT,
                explanation_ta TEXT,
                marks INTEGER NOT NULL DEFAULT 1,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (metric_id) REFERENCES metrics(id)
            );

            CREATE TABLE IF NOT EXISTS foundational_question_usage (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                question_id INTEGER NOT NULL,
                used_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES students(id),
                FOREIGN KEY (question_id) REFERENCES foundational_questions(id)
            );

            CREATE INDEX IF NOT EXISTS idx_foundational_questions_selection
            ON foundational_questions(metric_id, difficulty, is_active);

            CREATE INDEX IF NOT EXISTS idx_foundational_question_usage
            ON foundational_question_usage(student_id, question_id);
        `);

        console.log('Foundational question bank tables created successfully!');
    } catch (error) {
        console.error('Error creating foundational question bank:', error);
        process.exitCode = 1;
    }
}

migrateFoundationalQuestionBank();
