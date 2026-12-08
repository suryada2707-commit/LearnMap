
const express = require('express');
const db = require('./database/db');

const studentRoutes = require('./routes/studentRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const interventionRoutes = require('./routes/interventionRoutes');
const progressRoutes = require('./routes/progressRoutes');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const foundationalWorksheetRoutes = require('./routes/foundationalWorksheetRoutes');

const app = express();
const PORT = 5000;

app.use(express.json());
app.use(express.static('public'));

// Existing Grade 6-10 question bank
app.use('/api/question-bank', require('./routes/questionBankRoutes'));

// Server status
app.get('/api/status', (req, res) => {
    res.json({
        message: 'Invisible Learning Gap Mapper is running!'
    });
});

// Authentication APIs
app.use('/api/auth', authRoutes);

// Dashboard APIs
app.use('/api/dashboard', dashboardRoutes);

// Student APIs
app.use('/api/students', studentRoutes);

// Assessment APIs
app.use('/api/assessments', assessmentRoutes);

// Learning Gap APIs
app.use('/api/learning-gaps', require('./routes/learningGapRoutes'));

// Intervention APIs
app.use('/api/interventions', interventionRoutes);

// Progress Tracking APIs
app.use('/api/progress', progressRoutes);

// Foundational Adaptive Worksheet APIs (Grades 1-5)
app.use('/api/foundational-worksheets', foundationalWorksheetRoutes);

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
