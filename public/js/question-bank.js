
const API = "/api/question-bank";

// DOM helper
const $ = (id) => document.getElementById(id);

// API request helper
async function apiRequest(endpoint, options = {}) {
    const response = await fetch(API + endpoint, {
        headers: {
            "Content-Type": "application/json"
        },
        ...options
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
    }

    return data;
}

// Display messages
function showMessage(elementId, message, type = "success") {
    const element = $(elementId);
    element.textContent = message;
    element.className = "message " + type;
}

// Load subjects
async function loadSubjects() {
    try {
        const subjects = await apiRequest("/subjects");

        const select = $("chapterSubject");
        select.innerHTML = '<option value="">Select subject</option>';

        subjects.forEach(subject => {
            const option = document.createElement("option");
            option.value = subject.id;
            option.textContent =
                `${subject.name} (${subject.domain})`;
            select.appendChild(option);
        });

    } catch (error) {
        showMessage("chapterMessage", error.message, "error");
    }
}

// Load chapters for a grade
async function loadChapters() {
    const grade = $("conceptGrade").value;
    const select = $("conceptChapter");

    select.innerHTML = '<option value="">Select chapter</option>';

    if (!grade) return;

    try {
        const chapters = await apiRequest(
            `/chapters?grade=${encodeURIComponent(grade)}`
        );

        chapters.forEach(chapter => {
            const option = document.createElement("option");
            option.value = chapter.id;
            option.textContent =
                `${chapter.subject_name} - ${chapter.chapter_name}`;
            select.appendChild(option);
        });

    } catch (error) {
        showMessage("conceptMessage", error.message, "error");
    }
}

// Load concepts for a grade
async function loadConcepts() {
    const grade = $("questionGrade").value;
    const select = $("questionConcept");

    select.innerHTML = '<option value="">Select concept</option>';

    if (!grade) return;

    try {
        const concepts = await apiRequest(
            `/concepts?grade=${encodeURIComponent(grade)}`
        );

        concepts.forEach(concept => {
            const option = document.createElement("option");
            option.value = concept.id;
            option.textContent =
                `${concept.domain} - ${concept.subject_name} - ${concept.concept_name}`;
            select.appendChild(option);
        });

    } catch (error) {
        showMessage("questionMessage", error.message, "error");
    }
}

// Add subject
$("subjectForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
        await apiRequest("/subjects", {
            method: "POST",
            body: JSON.stringify({
                name: $("subjectName").value.trim(),
                domain: $("subjectDomain").value
            })
        });

        showMessage(
            "subjectMessage",
            "Subject added successfully!"
        );

        $("subjectForm").reset();
        await loadSubjects();

    } catch (error) {
        showMessage("subjectMessage", error.message, "error");
    }
});

// Add chapter
$("chapterForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
        await apiRequest("/chapters", {
            method: "POST",
            body: JSON.stringify({
                grade: Number($("chapterGrade").value),
                subject_id: Number($("chapterSubject").value),
                chapter_name: $("chapterName").value.trim()
            })
        });

        showMessage(
            "chapterMessage",
            "Chapter added successfully!"
        );

        $("chapterForm").reset();

    } catch (error) {
        showMessage("chapterMessage", error.message, "error");
    }
});

// Add concept
$("conceptForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
        await apiRequest("/concepts", {
            method: "POST",
            body: JSON.stringify({
                chapter_id: Number($("conceptChapter").value),
                concept_name: $("conceptName").value.trim(),
                description: $("conceptDescription").value.trim()
            })
        });

        showMessage(
            "conceptMessage",
            "Learning concept added successfully!"
        );

        $("conceptForm").reset();
        $("conceptChapter").innerHTML =
            '<option value="">Select chapter</option>';

    } catch (error) {
        showMessage("conceptMessage", error.message, "error");
    }
});

// Show or hide multiple-choice options
$("questionType").addEventListener("change", () => {
    const type = $("questionType").value;

    $("optionsField").hidden = type !== "Multiple Choice";
});

// Add question
$("questionForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
        const type = $("questionType").value;

        const options = type === "Multiple Choice"
            ? $("questionOptions").value
                .split("\n")
                .map(option => option.trim())
                .filter(Boolean)
            : [];

        if (type === "Multiple Choice" && options.length < 2) {
            throw new Error(
                "Enter at least two options for a multiple-choice question."
            );
        }

        const question = {
            concept_id: Number($("questionConcept").value),
            grade: Number($("questionGrade").value),
            difficulty: $("questionDifficulty").value,
            question_type: type,
            question_text: $("questionText").value.trim(),
            options,
            correct_answer: $("correctAnswer").value.trim(),
            explanation: $("questionExplanation").value.trim(),
            marks: Number($("questionMarks").value)
        };

        await apiRequest("/questions", {
            method: "POST",
            body: JSON.stringify(question)
        });

        showMessage(
            "questionMessage",
            "Question saved successfully!"
        );

        $("questionForm").reset();
        $("optionsField").hidden = true;

        await loadQuestions();

    } catch (error) {
        showMessage("questionMessage", error.message, "error");
    }
});

// Load and display saved questions
async function loadQuestions() {
    const grade = $("filterGrade").value;
    const difficulty = $("filterDifficulty").value;

    const params = new URLSearchParams();

    if (grade) params.set("grade", grade);
    if (difficulty) params.set("difficulty", difficulty);

    const query = params.toString();
    const endpoint = "/questions" + (query ? `?${query}` : "");

    const tableBody = $("questionTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="empty-state">
                Loading questions...
            </td>
        </tr>
    `;

    try {
        const questions = await apiRequest(endpoint);

        if (questions.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        No questions found. Add your first question above.
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = "";

        questions.forEach(question => {
            const row = document.createElement("tr");

            const gradeCell = document.createElement("td");
            gradeCell.textContent = `Grade ${question.grade}`;

            const conceptCell = document.createElement("td");
            conceptCell.textContent =
                `${question.concept_name} (${question.domain})`;

            const questionCell = document.createElement("td");
            questionCell.textContent = question.question_text;

            const difficultyCell = document.createElement("td");
            const badge = document.createElement("span");

            badge.className =
                "difficulty " + question.difficulty.toLowerCase();
            badge.textContent = question.difficulty;

            difficultyCell.appendChild(badge);

            const marksCell = document.createElement("td");
            marksCell.textContent = question.marks;

            const actionCell = document.createElement("td");
            const disableButton = document.createElement("button");

            disableButton.className = "disable-button";
            disableButton.textContent = "Disable";

            disableButton.addEventListener("click", () => {
                disableQuestion(question.id);
            });

            actionCell.appendChild(disableButton);

            row.append(
                gradeCell,
                conceptCell,
                questionCell,
                difficultyCell,
                marksCell,
                actionCell
            );

            tableBody.appendChild(row);
        });

    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    Unable to load questions.
                </td>
            </tr>
        `;

        showMessage("listMessage", error.message, "error");
    }
}

// Disable a question without permanently deleting it
async function disableQuestion(id) {
    if (!confirm("Are you sure you want to disable this question?")) {
        return;
    }

    try {
        await apiRequest(`/questions/${id}/disable`, {
            method: "PATCH"
        });

        showMessage(
            "listMessage",
            "Question disabled successfully!"
        );

        await loadQuestions();

    } catch (error) {
        showMessage("listMessage", error.message, "error");
    }
}

// Event listeners
$("conceptGrade").addEventListener("change", loadChapters);
$("questionGrade").addEventListener("change", loadConcepts);

$("filterGrade").addEventListener("change", loadQuestions);
$("filterDifficulty").addEventListener("change", loadQuestions);

$("refreshQuestions").addEventListener("click", loadQuestions);

// Initialize page
async function initializeQuestionBank() {
    await loadSubjects();
    await loadQuestions();
}

initializeQuestionBank();
