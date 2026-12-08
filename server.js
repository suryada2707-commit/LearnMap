
const express = require('express');
const path = require('path');
const db = require('./database/db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Import routes
const studentRoutes = require('./routes/studentRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const interventionRoutes = require('./routes/interventionRoutes');
const progressRoutes = require('./routes/progressRoutes');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const foundationalWorksheetRoutes = require('./routes/foundationalWorksheetRoutes');
const questionBankRoutes = require('./routes/questionBankRoutes');
const learningGapRoutes = require('./routes/learningGapRoutes');

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/learning-gaps', learningGapRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/question-bank', questionBankRoutes);
app.use('/api/foundational-worksheets', foundationalWorksheetRoutes);

// Server status
app.get('/api/status', (req, res) => {
    res.json({
        message: 'LearnMap is running!',
        database: 'Turso'
    });
});

// Initialize database once per server instance
let databaseReady;

function ensureDatabase() {
    if (!databaseReady) {
        databaseReady = db.initDatabase().catch(error => {
            databaseReady = null;
            throw error;
        });
    }

    return databaseReady;
}

// Ensure database is initialized before API requests
app.use(async (req, res, next) => {
    try {
        await ensureDatabase();
        next();
    } catch (error) {
        console.error('Database initialization failed:', error);
        res.status(500).json({
            message: 'Database initialization failed'
        });
    }
});

// Local development
if (require.main === module) {
    ensureDatabase()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`LearnMap running at http://localhost:${PORT}`);
            });
        })
        .catch(error => {
            console.error('Server startup failed:', error);
            process.exit(1);
        });
}

module.exports = app;
