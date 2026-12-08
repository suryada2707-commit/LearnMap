
document.addEventListener('DOMContentLoaded', () => {
    const studentSelect = document.getElementById('studentSelect');
    const languageSelect = document.getElementById('languageSelect');
    const generateButton = document.getElementById('generateAdaptiveWorksheet');
    const statusBox = document.getElementById('adaptiveStatus');
    const outputBox = document.getElementById('worksheetOutput');

    const API = {
        learningGaps: '/api/learning-gaps',
        generateWorksheet: '/api/foundational-worksheets/generate'
    };

    const SKILLS = {
        LIT_LETTER: 'Letter Recognition',
        LIT_WORD: 'Word Reading',
        LIT_FLUENCY: 'Reading Fluency',
        LIT_COMPREHENSION: 'Reading Comprehension',
        NUM_RECOGNITION: 'Number Recognition',
        NUM_COMPARISON: 'Number Comparison',
        NUM_ADDITION: 'Addition',
        NUM_SUBTRACTION: 'Subtraction'
    };

    let studentRecords = [];
    let selectedRecord = null;

    function escapeHTML(value) {
        return String(value ?? '').replace(/[&<>"']/g, character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[character]);
    }

    function getStudent(record) {
        return record?.student || record || {};
    }

    function getStudentId(record) {
        const student = getStudent(record);
        return student.id ?? student.student_id ?? record?.student_id;
    }

    function getStudentName(record) {
        const student = getStudent(record);
        return student.name || student.student_name || 'Unnamed Student';
    }

    function getGrade(record) {
        const student = getStudent(record);
        return student.grade || student.grade_level || 'Not specified';
    }

    function getMetrics(record) {
        return record?.metrics || record?.learningGaps || record?.results || [];
    }

    function getMetricCode(metric) {
        return metric.metric_code ||
            metric.code ||
            metric.metricCode ||
            Object.keys(SKILLS).find(code =>
                SKILLS[code] === metric.metric_name ||
                SKILLS[code] === metric.name
            );
    }

    function getMetricName(metric) {
        const code = getMetricCode(metric);
        return metric.metric_name || metric.name || SKILLS[code] || 'Foundational Skill';
    }

    function getPercentage(metric) {
        if (metric.percentage !== undefined && metric.percentage !== null) {
            return Number(metric.percentage);
        }

        const correct = Number(metric.correct_items ?? metric.correct ?? 0);
        const total = Number(metric.total_items ?? metric.total ?? 0);

        if (!total) return null;
        return (correct / total) * 100;
    }

    function getDifficulty(score) {
        if (score === null || Number.isNaN(score)) return 'Not Assessed';
        if (score < 60) return 'Beginner';
        if (score < 80) return 'Intermediate';
        return 'Strong';
    }

    function setStatus(message, type = 'info') {
        if (!statusBox) return;
        statusBox.textContent = message;
        statusBox.className = `adaptive-box ${type}`;
    }

    function showPlaceholder(message) {
        outputBox.innerHTML = `
            <div class="worksheet-placeholder">
                <div class="worksheet-icon">📄</div>
                <h3>${escapeHTML(message)}</h3>
            </div>
        `;
    }

    async function loadStudents() {
        try {
            setStatus('Loading students...');

            const response = await fetch(API.learningGaps);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Unable to load students.');
            }

            studentRecords = Array.isArray(result)
                ? result
                : result.data || result.students || result.records || [];

            studentSelect.innerHTML =
                '<option value="">Select student</option>';

            studentRecords.forEach((record, index) => {
                const option = document.createElement('option');
                option.value = String(index);
                option.textContent =
                    `${getStudentName(record)} — Grade ${getGrade(record)}`;
                studentSelect.appendChild(option);
            });

            setStatus(
                studentRecords.length
                    ? 'Select a student to view their foundational skill gaps.'
                    : 'No student records are available yet.'
            );

        } catch (error) {
            console.error('Student loading error:', error);
            setStatus(error.message || 'Unable to load students.', 'error');
        }
    }

    function showLearningAnalysis(record) {
        const metrics = getMetrics(record);
        const metricMap = new Map();

        metrics.forEach(metric => {
            const code = getMetricCode(metric);
            if (code) metricMap.set(code, metric);
        });

        const analysis = Object.entries(SKILLS).map(([code, name]) => {
            const metric = metricMap.get(code);
            const score = metric ? getPercentage(metric) : null;

            return {
                name,
                score,
                difficulty: getDifficulty(score)
            };
        });

        const assessed = analysis.filter(item => item.score !== null);
        const practice = assessed.filter(item => item.score < 80);
        const notAssessed = analysis.length - assessed.length;

        let html = `
            <div class="learning-analysis">
                <h3>Foundational Skill Analysis</h3>
                <p>Each skill is evaluated independently.</p>
                <div class="skill-analysis-grid">
        `;

        analysis.forEach(item => {
            const scoreText = item.score === null
                ? 'Not assessed'
                : `${item.score.toFixed(1)}%`;

            html += `
                <div class="skill-analysis-card">
                    <strong>${escapeHTML(item.name)}</strong>
                    <span>${scoreText}</span>
                    <small>${escapeHTML(item.difficulty)}</small>
                </div>
            `;
        });

        html += `
                </div>
                <p class="analysis-summary">
                    ${practice.length} skill(s) need practice.
                    ${assessed.length - practice.length} skill(s) are at 80% or above.
                    ${notAssessed} skill(s) not assessed.
                </p>
            </div>
        `;

        statusBox.innerHTML = html;
    }

    function getDisplayText(question, language, field) {
        const english = question[`${field}_en`] || '';
        const tamil = question[`${field}_ta`] || '';

        if (language === 'english') return escapeHTML(english);
        if (language === 'tamil') return escapeHTML(tamil || english);

        if (english && tamil) {
            return `${escapeHTML(english)}<br>
                <span class="tamil-text">${escapeHTML(tamil)}</span>`;
        }

        return escapeHTML(english || tamil);
    }

    function renderOptions(question, language) {
        let englishOptions = question.options_en || [];
        let tamilOptions = question.options_ta || [];

        if (typeof englishOptions === 'string') {
            try {
                englishOptions = JSON.parse(englishOptions);
            } catch {
                englishOptions = [];
            }
        }

        if (typeof tamilOptions === 'string') {
            try {
                tamilOptions = JSON.parse(tamilOptions);
            } catch {
                tamilOptions = [];
            }
        }

        if (!Array.isArray(englishOptions)) englishOptions = [];
        if (!Array.isArray(tamilOptions)) tamilOptions = [];

        const count = language === 'english'
            ? englishOptions.length
            : Math.max(englishOptions.length, tamilOptions.length);

        if (!count) return '';

        let html = '<ul class="worksheet-options">';

        for (let i = 0; i < count; i++) {
            const english = englishOptions[i] || '';
            const tamil = tamilOptions[i] || '';

            let label;

            if (language === 'english') {
                label = english;
            } else if (language === 'tamil') {
                label = tamil || english;
            } else {
                label = `${english}${tamil ? ` / ${tamil}` : ''}`;
            }

            html += `<li>${escapeHTML(label)}</li>`;
        }

        return html + '</ul>';
    }

    function renderQuestion(question, language) {
        const questionText = getDisplayText(question, language, 'question');

        return `
            <div class="worksheet-question">
                <p>
                    <strong>${question.questionNumber}.</strong>
                    ${questionText}
                </p>
                ${renderOptions(question, language)}
                <div class="answer-space"></div>
                <small>Marks: ${Number(question.marks) || 1}</small>
            </div>
        `;
    }

    function renderAnswerKey(sections, language) {
        let html = `
            <section class="teacher-answer-key">
                <h2>Teacher's Answer Key</h2>
                <p>Use this section to evaluate student responses.</p>
        `;

        sections.forEach(section => {
            html += `
                <h3>${escapeHTML(section.skillName)}</h3>
                <p>Practice level: ${escapeHTML(section.difficulty)}</p>
            `;

            section.questions.forEach(question => {
                const answer = getDisplayText(
                    question, language, 'correct_answer'
                );

                const explanation = getDisplayText(
                    question, language, 'explanation'
                );

                html += `
                    <div class="answer-item">
                        <p>
                            <strong>Question ${question.questionNumber}:</strong>
                            ${answer || 'Answer not provided'}
                        </p>
                        ${explanation
                            ? `<p><strong>Explanation:</strong> ${explanation}</p>`
                            : ''}
                        <small>Marks: ${Number(question.marks) || 1}</small>
                    </div>
                `;
            });
        });

        return html + '</section>';
    }

    function renderWorksheet(worksheet, language, message) {
        const student = worksheet.student || {};
        const sections = worksheet.sections || [];

        if (!sections.length) {
            showPlaceholder(message || 'No questions are available.');

            setStatus(
                message || 'No worksheet questions were returned.',
                'warning'
            );
            return;
        }

        let questionNumber = 1;

        sections.forEach(section => {
            section.questions = (section.questions || []).map(question => ({
                ...question,
                questionNumber: questionNumber++
            }));
        });

        const studentName = student.name ||
            student.student_name ||
            getStudentName(selectedRecord);

        const grade = student.grade ||
            student.grade_level ||
            getGrade(selectedRecord);

        let html = `
            <div class="generated-worksheet">
                <div class="worksheet-heading">
                    <h2>LearnMap — Foundational Skills Worksheet</h2>
                    <p><strong>Student:</strong> ${escapeHTML(studentName)}</p>
                    <p><strong>Grade:</strong> ${escapeHTML(grade)}</p>
                    <p><strong>Assessment date:</strong>
                        ${escapeHTML(worksheet.assessmentDate || 'Not available')}
                    </p>
                    <p><strong>Total questions:</strong>
                        ${Number(worksheet.totalQuestions) || questionNumber - 1}
                    </p>
                </div>

                <div class="worksheet-instructions">
                    <strong>Instructions:</strong>
                    Answer all the questions carefully.
                </div>
        `;

        sections.forEach(section => {
            html += `
                <section class="worksheet-skill-section">
                    <h3>${escapeHTML(section.skillName)}</h3>
                    <p>
                        Previous score: ${Number(section.score).toFixed(1)}%
                        | Practice level: ${escapeHTML(section.difficulty)}
                    </p>
            `;

            section.questions.forEach(question => {
                html += renderQuestion(question, language);
            });

            html += '</section>';
        });

        html += `
                <p class="worksheet-footer">
                    LearnMap · Measure · Understand · Intervene · Reassess · Adapt
                </p>

                <div class="worksheet-actions no-print">
                    <button type="button" id="printStudentWorksheet">
                        Print Student Worksheet
                    </button>
                    <button type="button" id="printTeacherAnswerKey">
                        Print Teacher Answer Key
                    </button>
                </div>

                ${renderAnswerKey(sections, language)}
            </div>
        `;

        outputBox.className = 'worksheet-output';
        outputBox.innerHTML = html;

        document.getElementById('printStudentWorksheet')
            .addEventListener('click', () => printWorksheet(false));

        document.getElementById('printTeacherAnswerKey')
            .addEventListener('click', () => printWorksheet(true));

        setStatus('Adaptive worksheet generated successfully.', 'success');
    }

    function printWorksheet(answerKeyOnly) {
        const worksheet = outputBox.querySelector('.generated-worksheet');
        if (!worksheet) return;

        const studentContent = worksheet.querySelectorAll(
            '.worksheet-heading, .worksheet-instructions, ' +
            '.worksheet-skill-section, .worksheet-footer'
        );

        const answerKey = worksheet.querySelector('.teacher-answer-key');
        const printWindow = window.open('', '_blank');

        if (!printWindow) {
            setStatus('Please allow pop-ups to print the worksheet.', 'warning');
            return;
        }

        let content = '';

        if (answerKeyOnly) {
            content = answerKey ? answerKey.outerHTML : '';
        } else {
            studentContent.forEach(element => {
                content += element.outerHTML;
            });
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>LearnMap Worksheet</title>
                <meta charset="UTF-8">
                <style>
                    body {
                        font-family: Arial, "Noto Sans Tamil", sans-serif;
                        padding: 25px;
                        color: #222;
                        line-height: 1.6;
                    }
                    h2, h3 { color: #234b70; }
                    .worksheet-question {
                        margin: 20px 0;
                        page-break-inside: avoid;
                    }
                    .answer-space {
                        height: 35px;
                        border-bottom: 1px solid #aaa;
                        margin: 12px 0;
                    }
                    .worksheet-options li { margin: 5px 0; }
                    .answer-item {
                        border-bottom: 1px solid #ddd;
                        padding: 10px 0;
                    }
                    .tamil-text {
                        display: block;
                        margin-top: 5px;
                    }
                    @media print {
                        body { padding: 0; }
                    }
                </style>
            </head>
            <body>${content}</body>
            </html>
        `);

        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    }

    async function generateWorksheet() {
        const selectedIndex = studentSelect.value;

        if (selectedIndex === '') {
            setStatus('Please select a student first.', 'warning');
            return;
        }

        selectedRecord = studentRecords[Number(selectedIndex)];

        const studentId = getStudentId(selectedRecord);
        const language = languageSelect.value.toLowerCase();

        if (!studentId) {
            setStatus('Student ID is missing. Unable to generate worksheet.', 'error');
            return;
        }

        try {
            generateButton.disabled = true;
            generateButton.textContent = 'Generating worksheet...';

            setStatus('Analysing learning gaps and preparing questions...');
            showPlaceholder('Preparing your adaptive worksheet...');

            const response = await fetch(API.generateWorksheet, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    studentId,
                    language
                })
            });

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || result.error || 'Worksheet generation failed.'
                );
            }

            const worksheet = result.worksheet || result;

            renderWorksheet(
                worksheet,
                language,
                result.message
            );

        } catch (error) {
            console.error('Worksheet generation error:', error);
            showPlaceholder(error.message || 'Unable to generate worksheet.');
            setStatus(error.message || 'Unable to generate worksheet.', 'error');

        } finally {
            generateButton.disabled = false;
            generateButton.textContent = 'Generate Adaptive Worksheet';
        }
    }

    studentSelect.addEventListener('change', () => {
        const index = studentSelect.value;

        selectedRecord = index === ''
            ? null
            : studentRecords[Number(index)];

        showPlaceholder('Your adaptive worksheet will appear here.');

        if (selectedRecord) {
            showLearningAnalysis(selectedRecord);
        } else {
            setStatus('Select a student to begin.');
        }
    });

    generateButton.addEventListener('click', generateWorksheet);

    loadStudents();
});
