
const studentSelect = document.getElementById("studentSelect");
const languageSelect = document.getElementById("languageSelect");
const generateButton = document.getElementById("generateAdaptiveWorksheet");
const adaptiveStatus = document.getElementById("adaptiveStatus");
const worksheetOutput = document.getElementById("worksheetOutput");

let studentsData = [];

const API_URL = "/api/learning-gaps";
const GENERATE_URL = "/api/foundational-worksheets/generate";

const skillNames = {
    LIT_LETTER: "Letter Recognition",
    LIT_WORD: "Word Reading",
    LIT_FLUENCY: "Reading Fluency",
    LIT_COMPREHENSION: "Reading Comprehension",
    NUM_RECOGNITION: "Number Recognition",
    NUM_COMPARISON: "Number Comparison",
    NUM_ADDITION: "Addition",
    NUM_SUBTRACTION: "Subtraction"
};

// --------------------------------------------------
// LOAD STUDENTS
// --------------------------------------------------

async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load students.");
        }

        studentsData = await response.json();

        studentSelect.innerHTML =
            '<option value="">Select student</option>';

        studentsData.forEach((record, index) => {
            const option = document.createElement("option");

            option.value = index;
            option.textContent =
                `${record.student.name} (${record.student.register_number})`;

            studentSelect.appendChild(option);
        });

        if (studentsData.length === 0) {
            studentSelect.innerHTML =
                '<option value="">No students available</option>';
        }

    } catch (error) {
        console.error(error);

        studentSelect.innerHTML =
            '<option value="">Unable to load students</option>';

        adaptiveStatus.textContent =
            "Unable to load student information.";
    }
}

// --------------------------------------------------
// GET SELECTED STUDENT
// --------------------------------------------------

function getSelectedStudent() {
    if (studentSelect.value === "") {
        return null;
    }

    return studentsData[Number(studentSelect.value)] || null;
}

// --------------------------------------------------
// ANALYSE FOUNDATIONAL SKILLS
// --------------------------------------------------

function analyseLearningGaps(record) {
    if (!record || !record.assessment) {
        return {
            assessed: false,
            needsPractice: [],
            strongSkills: [],
            unassessedSkills: []
        };
    }

    const needsPractice = [];
    const strongSkills = [];
    const unassessedSkills = [];

    const metrics = Array.isArray(record.metrics)
        ? record.metrics
        : [];

    Object.entries(skillNames).forEach(([code, name]) => {
        const metric = metrics.find(item =>
            item.metric_code === code ||
            item.code === code ||
            item.metric_name === name
        );

        if (!metric || metric.percentage === null ||
            metric.percentage === undefined) {
            unassessedSkills.push(name);
            return;
        }

        const score = Number(metric.percentage);

        if (!Number.isFinite(score)) {
            unassessedSkills.push(name);
            return;
        }

        if (score < 60) {
            needsPractice.push({
                code,
                name,
                score,
                difficulty: "Beginner"
            });
        } else if (score < 80) {
            needsPractice.push({
                code,
                name,
                score,
                difficulty: "Intermediate"
            });
        } else {
            strongSkills.push({
                name,
                score
            });
        }
    });

    return {
        assessed: true,
        needsPractice,
        strongSkills,
        unassessedSkills
    };
}

// --------------------------------------------------
// DISPLAY LEARNING ANALYSIS
// --------------------------------------------------

function displayAnalysis() {
    const record = getSelectedStudent();

    if (!record) {
        adaptiveStatus.textContent =
            "Select a student to analyse their learning progress.";
        return;
    }

    const analysis = analyseLearningGaps(record);

    if (!analysis.assessed) {
        adaptiveStatus.textContent =
            "No assessment is available for this student. Complete an assessment before generating a worksheet.";
        return;
    }

    if (analysis.needsPractice.length === 0) {
        adaptiveStatus.innerHTML = `
            <strong>No regular practice worksheet is needed.</strong>
            <p>All assessed foundational skills have scores of 80% or above.</p>
        `;
        return;
    }

    const skillHTML = analysis.needsPractice.map(skill => `
        <div>
            <strong>${escapeHTML(skill.name)}</strong>:
            ${skill.score}% —
            ${skill.difficulty}
        </div>
    `).join("");

    adaptiveStatus.innerHTML = `
        <strong>Learning Gap Analysis</strong>
        <p>LearnMap identified ${analysis.needsPractice.length}
        skill(s) requiring practice.</p>
        ${skillHTML}
        <p><small>
        Strong skills are excluded from regular practice.
        Difficulty is selected independently for each skill.
        </small></p>
    `;
}

// --------------------------------------------------
// HTML SAFETY
// --------------------------------------------------

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// --------------------------------------------------
// GENERATE ADAPTIVE WORKSHEET
// --------------------------------------------------

async function generateAdaptiveWorksheet() {
    const record = getSelectedStudent();

    if (!record) {
        adaptiveStatus.textContent =
            "Please select a student first.";
        return;
    }

    const analysis = analyseLearningGaps(record);

    if (!analysis.assessed) {
        adaptiveStatus.textContent =
            "Please complete an assessment before generating a worksheet.";
        return;
    }

    if (analysis.needsPractice.length === 0) {
        adaptiveStatus.textContent =
            "No regular practice is needed. All assessed skills are at 80% or above.";
        return;
    }

    const language = languageSelect.value;

    generateButton.disabled = true;
    generateButton.textContent = "Generating Worksheet...";

    worksheetOutput.innerHTML = `
        <div class="worksheet-placeholder">
            <div class="worksheet-icon">⏳</div>
            <h3>Preparing personalised worksheet</h3>
            <p>Analysing learning gaps and selecting suitable questions...</p>
        </div>
    `;

    try {
        const response = await fetch(GENERATE_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                studentId: record.student.id,
                language
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Worksheet generation failed."
            );
        }

        displayWorksheet(result);

    } catch (error) {
        console.error("Worksheet generation error:", error);

        worksheetOutput.innerHTML = `
            <div class="worksheet-placeholder">
                <div class="worksheet-icon">⚠️</div>
                <h3>Unable to generate worksheet</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;

    } finally {
        generateButton.disabled = false;
        generateButton.textContent =
            "Generate Adaptive Worksheet";
    }
}

// --------------------------------------------------
// DISPLAY GENERATED WORKSHEET
// --------------------------------------------------

function displayWorksheet(result) {
    const worksheet = result.worksheet || result;
    const student = worksheet.student || {};
    const sections = worksheet.sections || [];

    if (sections.length === 0) {
        throw new Error("No practice questions were returned.");
    }

    const questionHTML = sections.map((section, index) => `
        <section class="adaptive-skill-section">
            <h3>${escapeHTML(section.skillName)}</h3>

            <p>
                Previous score: ${escapeHTML(section.score)}%
                | Level: ${escapeHTML(section.difficulty)}
            </p>

            ${(section.questions || []).map((question, qIndex) => `
                <div class="adaptive-question">
                    <strong>Q${qIndex + 1}.</strong>

                    <p>
                        ${escapeHTML(question.question_en || "")}
                    </p>

                    ${question.question_ta ? `
                        <p lang="ta">
                            ${escapeHTML(question.question_ta)}
                        </p>
                    ` : ""}

                    ${renderOptions(question)}

                    <div class="adaptive-answer-space"></div>
                </div>
            `).join("")}
        </section>
    `).join("");

    const answerHTML = sections.map(section => `
        <section class="answer-key-section">
            <h3>${escapeHTML(section.skillName)}</h3>

            ${(section.questions || []).map((question, index) => `
                <div class="answer-key-item">
                    <strong>Q${index + 1}.</strong>
                    ${escapeHTML(question.correct_answer_en || "")}

                    ${question.correct_answer_ta ? `
                        <p lang="ta">
                            ${escapeHTML(question.correct_answer_ta)}
                        </p>
                    ` : ""}

                    ${question.explanation_en ? `
                        <p>${escapeHTML(question.explanation_en)}</p>
                    ` : ""}
                </div>
            `).join("")}
        </section>
    `).join("");

    worksheetOutput.innerHTML = `
        <div class="worksheet-preview">

            <div class="preview-toolbar">
                <div>
                    <h3>Personalised Worksheet</h3>
                    <p>Student practice copy and teacher answer key</p>
                </div>

                <button
                    type="button"
                    class="print-action"
                    id="printWorksheet">
                    Print / Save as PDF
                </button>
            </div>

            <div id="printArea">

                <section class="print-page">

                    <h1>LearnMap</h1>
                    <h2>Personalised Learning Practice</h2>

                    <p>
                        Student: ${escapeHTML(student.name)}
                    </p>

                    <p>
                        Register Number:
                        ${escapeHTML(student.register_number)}
                    </p>

                    <p>
                        Grade: ${escapeHTML(student.grade)}
                    </p>

                    <hr>

                    <h2>Student Worksheet</h2>

                    ${questionHTML}

                </section>

                <section class="print-page answer-key-page">

                    <h1>Teacher Answer Key</h1>

                    <p>
                        Student: ${escapeHTML(student.name)}
                    </p>

                    <hr>

                    ${answerHTML}

                </section>

            </div>
        </div>
    `;

    addWorksheetStyles();

    document.getElementById("printWorksheet")
        .addEventListener("click", () => window.print());

    worksheetOutput.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// --------------------------------------------------
// QUESTION OPTIONS
// --------------------------------------------------

function renderOptions(question) {
    let options = question.options_en;

    if (typeof options === "string") {
        try {
            options = JSON.parse(options);
        } catch {
            options = [];
        }
    }

    if (!Array.isArray(options) || options.length === 0) {
        return "";
    }

    return `
        <ol class="adaptive-options" type="A">
            ${options.map(option => `
                <li>${escapeHTML(option)}</li>
            `).join("")}
        </ol>
    `;
}

// --------------------------------------------------
// WORKSHEET STYLES
// --------------------------------------------------

function addWorksheetStyles() {
    if (document.getElementById("adaptiveWorksheetStyles")) {
        return;
    }

    const style = document.createElement("style");
    style.id = "adaptiveWorksheetStyles";

    style.textContent = `
        #worksheetOutput {
            background: transparent;
            border: none;
            box-shadow: none;
            padding: 0;
        }

        .worksheet-preview {
            background: #eaf0f7;
            padding: 25px;
            border-radius: 16px;
        }

        .preview-toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            flex-wrap: wrap;
            margin-bottom: 20px;
        }

        .print-action {
            background: #1d4ed8;
            color: white;
            border: none;
            border-radius: 9px;
            padding: 12px 22px;
            font-weight: 700;
            cursor: pointer;
        }

        .print-page {
            max-width: 800px;
            min-height: 700px;
            margin: 0 auto 25px;
            padding: 45px;
            background: white;
            color: #263449;
        }

        .adaptive-skill-section {
            margin-top: 25px;
        }

        .adaptive-skill-section h3,
        .answer-key-section h3 {
            color: #0f766e;
            border-bottom: 2px solid #dcefeb;
            padding-bottom: 9px;
        }

        .adaptive-skill-section p {
            line-height: 1.7;
        }

        .adaptive-question,
        .answer-key-item {
            border: 1px solid #e1e8f0;
            padding: 15px;
            margin: 12px 0;
            border-radius: 9px;
            break-inside: avoid;
        }

        .adaptive-question p {
            white-space: pre-line;
        }

        .adaptive-answer-space {
            min-height: 45px;
            border-bottom: 1px solid #cbd5e1;
            margin-top: 15px;
        }

        .adaptive-options {
            line-height: 2;
        }

        .answer-key-section {
            margin-top: 25px;
        }

        .answer-key-item p {
            color: #64748b;
        }

        @page {
            size: A4;
            margin: 12mm;
        }

        @media print {
            body * {
                visibility: hidden !important;
            }

            #printArea,
            #printArea * {
                visibility: visible !important;
            }

            #printArea {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
            }

            .print-page {
                max-width: none;
                min-height: 0;
                padding: 0;
                margin: 0;
                box-shadow: none;
            }

            .answer-key-page {
                break-before: page;
                page-break-before: always;
            }

            .preview-toolbar {
                display: none;
            }
        }
    `;

    document.head.appendChild(style);
}

// --------------------------------------------------
// EVENT LISTENERS
// --------------------------------------------------

studentSelect.addEventListener("change", displayAnalysis);

generateButton.addEventListener(
    "click",
    generateAdaptiveWorksheet
);

// --------------------------------------------------
// INITIALISE
// --------------------------------------------------

loadStudents();
addWorksheetStyles();
