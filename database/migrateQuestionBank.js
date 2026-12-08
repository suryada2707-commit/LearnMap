
const db = require('./db');

async function migrateQuestionBank() {
    try {
        console.log('Starting LearnMap question-bank migration...');

        await db.execute('PRAGMA foreign_keys = ON');

        await db.executeMultiple(`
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
        `);

        const result = await db.execute(`
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
              AND name IN (
                  'subjects',
                  'chapters',
                  'concepts',
                  'questions'
              )
            ORDER BY name
        `);

        console.log('Question-bank tables created successfully.');
        console.table(result.rows);

        console.log('Migration completed. Existing tables were preserved.');

    } catch (error) {
        console.error('Question-bank migration failed:', error);
        process.exitCode = 1;
    }
}

migrateQuestionBank();
