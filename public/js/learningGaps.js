const studentSelect = document.getElementById("studentSelect");
const analysisMessage = document.getElementById("analysisMessage");

let learningGapData = [];

// Load learning gap data
async function loadStudents() {
    try {
        const response = await fetch("/api/learning-gaps");

        if (!response.ok) {
            throw new Error("Failed to fetch learning-gap data");
        }

        learningGapData = await response.json();

        studentSelect.innerHTML =
            '<option value="">Select Student</option>';

        learningGapData.forEach(item => {
            const option = document.createElement("option");

            option.value = item.student.id;
            option.textContent =
                `${item.student.name} (${item.student.register_number})`;

            studentSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Error loading learning gaps:", error);

        studentSelect.innerHTML =
            '<option value="">Unable to load students</option>';

        showMessage("Unable to load student data.", "error");
    }
}

// Display messages
function showMessage(message, type = "info") {
    analysisMessage.innerHTML = "";

    if (!message) return;

    const div = document.createElement("div");
    div.className = `analysis-message ${type}`;
    div.textContent = message;

    analysisMessage.appendChild(div);
}

// Get metric category
function getCategory(metric) {
    if (
        metric.percentage === null ||
        metric.percentage === undefined
    ) {
        return "Not Assessed";
    }

    if (metric.percentage >= 80) {
        return "Strong";
    }

    if (metric.percentage >= 60) {
        return "Developing";
    }

    return "Needs Support";
}

// Create individual metric card
function createMetricCard(metric) {
    const category = getCategory(metric);

    const card = document.createElement("div");
    card.className = "metric-card";

    const top = document.createElement("div");
    top.className = "metric-top";

    const details = document.createElement("div");

    const name = document.createElement("div");
    name.className = "metric-name";
    name.textContent = metric.metric_name;

    const description = document.createElement("div");
    description.className = "metric-description";
    description.textContent = metric.description || "";

    details.appendChild(name);
    details.appendChild(description);

    const score = document.createElement("div");
    score.className = "metric-score";

    if (metric.percentage === null) {
        score.textContent = "--";
    } else {
        score.textContent = `${metric.percentage}%`;
    }

    top.appendChild(details);
    top.appendChild(score);

    // Progress bar
    const track = document.createElement("div");
    track.className = "progress-track";

    const fill = document.createElement("div");
    fill.className = "progress-fill";

    if (category === "Strong") {
        fill.classList.add("strong-fill");
    } else if (category === "Developing") {
        fill.classList.add("developing-fill");
    } else if (category === "Needs Support") {
        fill.classList.add("support-fill");
    }

    fill.style.width =
        metric.percentage === null
            ? "0%"
            : `${Math.min(metric.percentage, 100)}%`;

    track.appendChild(fill);

    // Bottom information
    const bottom = document.createElement("div");
    bottom.className = "metric-bottom";

    const badge = document.createElement("span");
    badge.className = "category-badge";

    if (category === "Strong") {
        badge.classList.add("strong-badge");
    } else if (category === "Developing") {
        badge.classList.add("developing-badge");
    } else if (category === "Needs Support") {
        badge.classList.add("support-badge");
    } else {
        badge.style.background = "#f1f5f9";
        badge.style.color = "#475569";
    }

    badge.textContent = category;

    const scoreDetails = document.createElement("span");
    scoreDetails.className = "score-details";

    if (metric.percentage === null) {
        scoreDetails.textContent = "No assessment recorded";
    } else {
        scoreDetails.textContent =
            `${metric.correct_items}/${metric.total_items} correct`;
    }

    bottom.appendChild(badge);
    bottom.appendChild(scoreDetails);

    card.appendChild(top);
    card.appendChild(track);
    card.appendChild(bottom);

    return card;
}

// Display selected student's analysis
function displayAnalysis(studentData) {
    const summaryGrid = document.getElementById("summaryGrid");
    const analysisGrid = document.getElementById("analysisGrid");
    const supportSummary = document.getElementById("supportSummary");
    const emptyState = document.getElementById("emptyState");

    const literacyMetrics = document.getElementById("literacyMetrics");
    const numeracyMetrics = document.getElementById("numeracyMetrics");

    // Reset page
    summaryGrid.style.display = "none";
    analysisGrid.style.display = "none";
    supportSummary.style.display = "none";
    emptyState.style.display = "none";

    literacyMetrics.innerHTML = "";
    numeracyMetrics.innerHTML = "";

    showMessage("");

    if (!studentData) {
        document.getElementById("assessmentInfo").textContent =
            "Select a student to view analysis.";

        return;
    }

    const student = studentData.student;
    const assessment = studentData.assessment;
    const metrics = studentData.metrics || [];

    document.getElementById("assessmentInfo").textContent =
        `${student.name} | Grade ${student.grade} | Section ${student.section}`;

    // No assessment available
    if (!assessment) {
        emptyState.style.display = "block";

        document.getElementById("assessmentInfo").textContent =
            `${student.name} has no assessment records yet.`;

        showMessage(
            "No assessment available for this student.",
            "info"
        );

        return;
    }

    // Separate Literacy and Numeracy
    const literacy = metrics.filter(
        metric => metric.domain === "Literacy"
    );

    const numeracy = metrics.filter(
        metric => metric.domain === "Numeracy"
    );

    literacy.forEach(metric => {
        literacyMetrics.appendChild(createMetricCard(metric));
    });

    numeracy.forEach(metric => {
        numeracyMetrics.appendChild(createMetricCard(metric));
    });

    // Only assessed metrics are included in category counts
    const assessedMetrics = metrics.filter(
        metric => metric.percentage !== null
    );

    const strong = assessedMetrics.filter(
        metric => getCategory(metric) === "Strong"
    );

    const developing = assessedMetrics.filter(
        metric => getCategory(metric) === "Developing"
    );

    const support = assessedMetrics.filter(
        metric => getCategory(metric) === "Needs Support"
    );

    const notAssessed = metrics.filter(
        metric => getCategory(metric) === "Not Assessed"
    );

    // Update summary cards
    document.getElementById("metricCount").textContent =
        assessedMetrics.length;

    document.getElementById("strongCount").textContent =
        strong.length;

    document.getElementById("developingCount").textContent =
        developing.length;

    document.getElementById("supportCount").textContent =
        support.length;

    summaryGrid.style.display = "grid";
    analysisGrid.style.display = "grid";

    // Learning support summary
    if (support.length > 0) {
        const supportNames = support.map(
            metric => metric.metric_name
        );

        document.getElementById("supportSummaryText").textContent =
            `${student.name} needs additional support in: ` +
            supportNames.join(", ") +
            ". Focus on these skills through targeted practice and reassessment.";

        supportSummary.style.display = "block";

    } else if (assessedMetrics.length > 0) {
        document.getElementById("supportSummaryText").textContent =
            `${student.name} has no skills currently classified as Needs Support. ` +
            "Continue regular practice and reassessment.";

        supportSummary.style.display = "block";
    }

    // Assessment details
    document.getElementById("assessmentInfo").textContent =
        `${student.name} | Grade ${student.grade} | Section ${student.section} | ` +
        `${assessment.assessment_type} Assessment | ${assessment.assessment_date}`;

    // Inform teacher about unassessed skills
    if (notAssessed.length > 0) {
        showMessage(
            `${notAssessed.length} skill(s) have not been assessed yet. ` +
            "They are excluded from performance calculations.",
            "info"
        );
    }
}

// Student selection
studentSelect.addEventListener("change", function () {
    const selectedId = String(this.value);

    if (!selectedId) {
        displayAnalysis(null);
        return;
    }

    const studentData = learningGapData.find(
        item => String(item.student.id) === selectedId
    );

    displayAnalysis(studentData);
});

// Initialize page
loadStudents();