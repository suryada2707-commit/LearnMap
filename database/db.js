const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'learning_mapper.db');
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

// Create database tables
db.exec(`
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
        FOREIGN KEY (student_id) REFERENCES students(id)
            ON DELETE CASCADE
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
        FOREIGN KEY (assessment_id) REFERENCES assessments(id)
            ON DELETE CASCADE,
        FOREIGN KEY (metric_id) REFERENCES metrics(id)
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
`);

// Initial learning metrics
const insertMetric = db.prepare(`
    INSERT OR IGNORE INTO metrics (code, domain, name, description)
    VALUES (?, ?, ?, ?)
`);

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

for (const metric of initialMetrics) {
    insertMetric.run(...metric);
}

console.log('SQLite database connected successfully!');

module.exports = db;