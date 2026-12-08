
const { createClient } = require('@libsql/client');

// Check Turso environment variables
if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) {
    throw new Error('Turso database environment variables are missing.');
}

// Connect to Turso
const db = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
});

// Foundational learning metrics for Grades 1-5
const initialMetrics = [
    ['LIT_LETTER', 'Literacy', 'Letter Recognition', 'Recognizing letters'],
    ['LIT_WORD', 'Literacy', 'Word Reading', 'Reading familiar and simple words'],
    ['LIT_FLUENCY', 'Literacy', 'Reading Fluency', 'Reading accurately and fluently'],
    ['LIT_COMPREHENSION', 'Literacy', 'Reading Comprehension', 'Understanding a short passage'],
    ['NUM_RECOGNITION', 'Numeracy', 'Number Recognition', 'Recognizing numbers'],
    ['NUM_COMPARISON', 'Numeracy', 'Number Comparison', 'Comparing numbers'],
    ['NUM_ADDITION', 'Numeracy', 'Addition', 'Solving addition problems'],
    ['NUM_SUBTRACTION', 'Numeracy', 'Subtraction', 'Solving subtraction problems']
];

// Initialize all database tables
async function initDatabase() {
    try {
        console.log('Connecting to Turso database...');

        await db.executeMultiple(`
            -- Core LearnMap tables

            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                register_number TEXT UNIQUE,
                grade INTEGER NOT NULL,
                section TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS metrics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT NOT NULL UNIQUE,
                domain TEXT NOT NULL,
                name TEXT NOT NULL,
                description TEXT
            );

            CREATE TABLE IF NOT EXISTS assessments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                assessment_date TEXT NOT NULL DEFAULT CURRENT_DATE,
                assessment_type TEXT NOT NULL DEFAULT 'Weekly',
                notes TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id)
                    REFERENCES students(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS assessment_results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                assessment_id INTEGER NOT NULL,
                metric_id INTEGER NOT NULL,
                correct_items INTEGER NOT NULL,
                total_items INTEGER NOT NULL,
                UNIQUE (assessment_id, metric_id),
                CHECK (correct_items >= 0),
                CHECK (total_items > 0),
                CHECK (correct_items <= total_items),
                FOREIGN KEY (assessment_id)
                    REFERENCES assessments(id) ON DELETE CASCADE,
                FOREIGN KEY (metric_id)
                    REFERENCES metrics(id)
            );

            CREATE TABLE IF NOT EXISTS staff (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                staff_name TEXT NOT NULL,
                staff_id TEXT NOT NULL UNIQUE,
                email TEXT NOT NULL UNIQUE,
                school_name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            -- Grades 6-10 question bank

            CREATE TABLE IF NOT EXISTS subjects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                domain TEXT NOT NULL
                    CHECK(domain IN ('Literacy', 'Numeracy')),
                UNIQUE(name, domain)
            );

            CREATE TABLE IF NOT EXISTS chapters (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                grade INTEGER NOT NULL
                    CHECK(grade BETWEEN 6 AND 10),
                subject_id INTEGER NOT NULL,
                chapter_name TEXT NOT NULL,
                FOREIGN KEY(subject_id) REFERENCES subjects(id),
                UNIQUE(grade, subject_id, chapter_name)
            );

            CREATE TABLE IF NOT EXISTS concepts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                chapter_id INTEGER NOT NULL,
                concept_name TEXT NOT NULL,
                description TEXT,
                existing_metric_code TEXT,
                FOREIGN KEY(chapter_id) REFERENCES chapters(id),
                UNIQUE(chapter_id, concept_name)
            );

            CREATE TABLE IF NOT EXISTS questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                concept_id INTEGER NOT NULL,
                grade INTEGER NOT NULL
                    CHECK(grade BETWEEN 6 AND 10),
                difficulty TEXT NOT NULL
                    CHECK(difficulty IN (
                        'Beginner',
                        'Intermediate',
                        'Advanced'
                    )),
                question_type TEXT NOT NULL DEFAULT 'Short Answer',
                question_text TEXT NOT NULL,
                options TEXT,
                correct_answer TEXT NOT NULL,
                explanation TEXT,
                marks REAL NOT NULL DEFAULT 1
                    CHECK(marks > 0),
                is_active INTEGER NOT NULL DEFAULT 1
                    CHECK(is_active IN (0, 1)),
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(concept_id) REFERENCES concepts(id)
            );

            CREATE INDEX IF NOT EXISTS idx_chapters_grade
                ON chapters(grade);

            CREATE INDEX IF NOT EXISTS idx_concepts_chapter
                ON concepts(chapter_id);

            CREATE INDEX IF NOT EXISTS idx_questions_selection
                ON questions(grade, concept_id, difficulty, is_active);

            -- Grades 1-5 foundational question bank

            CREATE TABLE IF NOT EXISTS foundational_questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                metric_id INTEGER NOT NULL,
                difficulty TEXT NOT NULL
                    CHECK(difficulty IN (
                        'Beginner',
                        'Intermediate',
                        'Advanced'
                    )),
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
                FOREIGN KEY(metric_id) REFERENCES metrics(id)
            );

            CREATE TABLE IF NOT EXISTS foundational_question_usage (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                question_id INTEGER NOT NULL,
                used_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(student_id) REFERENCES students(id),
                FOREIGN KEY(question_id)
                    REFERENCES foundational_questions(id)
            );

            CREATE INDEX IF NOT EXISTS idx_foundational_questions_selection
                ON foundational_questions(metric_id, difficulty, is_active);

            CREATE INDEX IF NOT EXISTS idx_foundational_question_usage
                ON foundational_question_usage(student_id, question_id);
        `);

        // Insert foundational metrics without duplicates
        for (const metric of initialMetrics) {
            await db.execute({
                sql: `
                    INSERT OR IGNORE INTO metrics
                    (code, domain, name, description)
                    VALUES (?, ?, ?, ?)
                `,
                args: metric
            });
        }

        console.log('All database tables initialized.');

        // Seed the 120 bilingual foundational questions
        const seedFoundationalQuestions =
            require('./seedFoundationalQuestions');

        if (typeof seedFoundationalQuestions !== 'function') {
            throw new Error(
                'Seed file must export the seedFoundationalQuestions function.'
            );
        }

        await seedFoundationalQuestions();

        console.log('LearnMap database initialization completed.');

    } catch (error) {
        console.error('Database initialization failed:', error);
        throw error;
    }
}

// Export database client and initialization function
module.exports = db;
module.exports.initDatabase = initDatabase;
