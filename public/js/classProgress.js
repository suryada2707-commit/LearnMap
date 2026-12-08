
document.addEventListener("DOMContentLoaded", () => {
    const tableBody = document.getElementById("classStudentTable");
    const refreshButton = document.getElementById("refreshButton");

    let distributionChart = null;

    function escapeHTML(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    async function loadClassProgress() {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Loading class data...</td>
            </tr>
        `;

        try {
            const response = await fetch("/api/progress/class");

            if (!response.ok) {
                throw new Error("Failed to load class progress.");
            }

            const data = await response.json();

            displaySummary(data);
            displayStudents(data.students);
            displayChart(data);

        } catch (error) {
            console.error(error);

            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">Unable to load class data.</td>
                </tr>
            `;
        }
    }

    function displaySummary(data) {
        document.getElementById("totalStudents").textContent =
            data.total_students ?? 0;

        document.getElementById("classAverage").textContent =
            data.class_average != null
                ? Number(data.class_average).toFixed(1) + "%"
                : "0%";

        document.getElementById("priorityCount").textContent =
            data.priority_support ?? 0;

        document.getElementById("assessedCount").textContent =
            data.assessed_students ?? 0;

        document.getElementById("priorityOverview").textContent =
            data.priority_support ?? 0;

        document.getElementById("developingOverview").textContent =
            data.developing ?? 0;

        document.getElementById("strongOverview").textContent =
            data.strong ?? 0;

        document.getElementById("unassessedOverview").textContent =
            data.not_assessed ?? 0;
    }

    function displayStudents(students) {
        if (!students || students.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">No students found.</td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = students.map(student => {
            let statusClass = "status-neutral";

            if (student.status === "Priority Support") {
                statusClass = "status-declined";
            } else if (student.status === "Developing") {
                statusClass = "status-neutral";
            } else if (student.status === "Strong") {
                statusClass = "status-improved";
            }

            const literacy = student.literacy_score != null
                ? Number(student.literacy_score).toFixed(1) + "%"
                : "--";

            const numeracy = student.numeracy_score != null
                ? Number(student.numeracy_score).toFixed(1) + "%"
                : "--";

            const overall = student.overall_score != null
                ? Number(student.overall_score).toFixed(1) + "%"
                : "--";

            const assessmentDate = student.assessment_date
                ? escapeHTML(student.assessment_date)
                : "--";

            return `
                <tr>
                    <td>
                        <strong>${escapeHTML(student.name)}</strong>
                        <p class="student-subtext">
                            ${escapeHTML(student.register_number)}
                        </p>
                    </td>

                    <td>
                        ${escapeHTML(student.grade)}
                        ${student.section
                            ? " - " + escapeHTML(student.section)
                            : ""}
                    </td>

                    <td>${literacy}</td>
                    <td>${numeracy}</td>
                    <td><strong>${overall}</strong></td>
                    <td>${assessmentDate}</td>

                    <td>
                        <span class="progress-status ${statusClass}">
                            ${escapeHTML(student.status)}
                        </span>
                    </td>

                    <td>
                        ${
                            student.assessment_date
                            ? `<a class="view-progress-link"
                                 href="progress.html?studentId=${encodeURIComponent(student.id)}">
                                 View
                               </a>`
                            : "--"
                        }
                    </td>
                </tr>
            `;
        }).join("");
    }

    function displayChart(data) {
        const ctx = document.getElementById("distributionChart");

        const chartData = [
            data.priority_support ?? 0,
            data.developing ?? 0,
            data.strong ?? 0,
            data.not_assessed ?? 0
        ];

        if (distributionChart) {
            distributionChart.destroy();
        }

        distributionChart = new Chart(ctx, {
            type: "doughnut",

            data: {
                labels: [
                    "Priority Support",
                    "Developing",
                    "Strong",
                    "Not Assessed"
                ],

                datasets: [{
                    data: chartData,
                    backgroundColor: [
                        "#f97316",
                        "#facc15",
                        "#22c55e",
                        "#94a3b8"
                    ],
                    borderWidth: 2,
                    borderColor: "#ffffff"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        });
    }

    refreshButton.addEventListener("click", loadClassProgress);

    loadClassProgress();
});
