
const studentSelect = document.getElementById('studentSelect');

let progressChart = null;

// Load students
async function loadStudents() {
    try {
        const response = await fetch('/api/students');
        const students = await response.json();

        studentSelect.innerHTML = '<option value="">Select a student</option>';

        students.forEach(student => {
            const option = document.createElement('option');
            option.value = student.id;
            option.textContent = `${student.name} (${student.register_number})`;
            studentSelect.appendChild(option);
        });

    } catch (error) {
        studentSelect.innerHTML = '<option value="">Unable to load students</option>';
        console.error(error);
    }
}

// Load progress
async function loadProgress(studentId) {
    if (!studentId) return;

    try {
        const response = await fetch(`/api/progress/${studentId}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to load progress');
        }

        displayStudent(data);
        displaySummaryCards(data);
        displayComparison(data);
        displayChart(data);
        displayHistory(data);
        displayProgressSummary(data);

    } catch (error) {
        console.error(error);

        document.getElementById('progressSummary').textContent =
            'Unable to retrieve progress data.';
    }
}

// Student overview
function displayStudent(data) {
    const student = data.student;

    document.getElementById('studentDetails').classList.remove('hidden');

    document.getElementById('studentInfo').innerHTML = `
        <p><strong>Name:</strong> ${escapeHTML(student.name)}</p>
        <p><strong>Register Number:</strong> ${escapeHTML(student.register_number || '-')}</p>
        <p><strong>Grade:</strong> ${escapeHTML(String(student.grade))}</p>
        <p><strong>Section:</strong> ${escapeHTML(student.section || '-')}</p>
    `;
}

// Summary cards
function displaySummaryCards(data) {
    document.getElementById('overallScore').textContent =
        data.overall_score !== null ? `${data.overall_score}%` : '--';

    document.getElementById('literacyScore').textContent =
        data.domain_summary.Literacy !== null
            ? `${data.domain_summary.Literacy}%`
            : '--';

    document.getElementById('numeracyScore').textContent =
        data.domain_summary.Numeracy !== null
            ? `${data.domain_summary.Numeracy}%`
            : '--';

    document.getElementById('assessmentCount').textContent =
        data.total_assessments;
}

// Comparison table
function displayComparison(data) {
    const tbody = document.getElementById('comparisonTable');
    tbody.innerHTML = '';

    if (!data.latest_assessment) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">No assessments available.</td>
            </tr>
        `;
        return;
    }

    data.comparison.forEach(metric => {
        const previous = metric.previous_score !== null
            ? `${metric.previous_score}%`
            : '--';

        const latest = `${metric.latest_score}%`;

        let change = '--';
        let status = 'No Previous Data';
        let statusClass = 'status-neutral';
        let changeClass = 'change-neutral';

        if (metric.improvement !== null) {
            change = metric.improvement > 0
                ? `+${metric.improvement}%`
                : `${metric.improvement}%`;

            status = metric.status;

            if (metric.status === 'Improved') {
                statusClass = 'status-improved';
                changeClass = 'change-improved';
            } else if (metric.status === 'Declined') {
                statusClass = 'status-declined';
                changeClass = 'change-declined';
            } else {
                statusClass = 'status-neutral';
                changeClass = 'change-neutral';
            }
        }

        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${escapeHTML(metric.metric_name)}</td>
            <td>${previous}</td>
            <td><strong>${latest}</strong></td>
            <td class="${changeClass}">${change}</td>
            <td>
                <span class="progress-status ${statusClass}">
                    ${escapeHTML(status)}
                </span>
            </td>
        `;

        tbody.appendChild(row);
    });
}

// Chart
function displayChart(data) {
    const ctx = document.getElementById('progressChart');
    const message = document.getElementById('chartMessage');

    message.textContent = '';

    if (progressChart) {
        progressChart.destroy();
        progressChart = null;
    }

    if (!data.latest_assessment) {
        message.textContent = 'No assessment data available.';
        return;
    }

    const latestMetrics = data.latest_assessment.metrics;
    const labels = latestMetrics.map(metric => metric.metric_name);
    const latestScores = latestMetrics.map(metric => metric.percentage);

    const previousScores = latestMetrics.map(metric => {
        const previous = data.comparison.find(
            item => item.metric_id === metric.metric_id
        );

        return previous && previous.previous_score !== null
            ? previous.previous_score
            : null;
    });

    const hasPrevious = previousScores.some(score => score !== null);

    const datasets = [];

    if (hasPrevious) {
        datasets.push({
            label: 'Previous Assessment',
            data: previousScores,
            borderWidth: 2
        });
    }

    datasets.push({
        label: 'Latest Assessment',
        data: latestScores,
        borderWidth: 2
    });

    progressChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Score (%)'
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45,
                        minRotation: 0
                    }
                }
            },
            plugins: {
                legend: {
                    display: true
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y}%`;
                        }
                    }
                }
            }
        }
    });
}

// Assessment history
function displayHistory(data) {
    const container = document.getElementById('assessmentHistory');
    container.innerHTML = '';

    if (data.assessment_history.length === 0) {
        container.textContent = 'No assessment history available.';
        return;
    }

    data.assessment_history.slice().reverse().forEach(assessment => {
        const card = document.createElement('div');
        card.className = 'history-item';

        const average = assessment.metrics.length > 0
            ? assessment.metrics.reduce(
                (sum, metric) => sum + metric.percentage, 0
            ) / assessment.metrics.length
            : 0;

        card.innerHTML = `
            <h3>${escapeHTML(assessment.assessment_date)}</h3>
            <p><strong>Type:</strong> ${escapeHTML(assessment.assessment_type)}</p>
            <p><strong>Average Score:</strong> ${average.toFixed(2)}%</p>
            <p><strong>Metrics Assessed:</strong> ${assessment.metrics.length}</p>
        `;

        container.appendChild(card);
    });
}

// Progress summary
function displayProgressSummary(data) {
    const container = document.getElementById('progressSummary');

    if (!data.latest_assessment) {
        container.textContent = 'No assessments available for this student.';
        return;
    }

    const comparison = data.comparison;

    const improved = comparison.filter(item => item.status === 'Improved');
    const declined = comparison.filter(item => item.status === 'Declined');
    const unchanged = comparison.filter(item => item.status === 'No Change');
    const noPrevious = comparison.filter(item => item.status === 'No Previous Data');

    let summary = `
        <p><strong>Overall score:</strong> ${data.overall_score}%</p>
        <p><strong>Literacy average:</strong> ${
            data.domain_summary.Literacy !== null
                ? data.domain_summary.Literacy + '%'
                : '--'
        }</p>
        <p><strong>Numeracy average:</strong> ${
            data.domain_summary.Numeracy !== null
                ? data.domain_summary.Numeracy + '%'
                : '--'
        }</p>
    `;

    if (data.previous_assessment) {
        summary += `
            <p><strong>Improved skills:</strong> ${improved.length}</p>
            <p><strong>Declined skills:</strong> ${declined.length}</p>
            <p><strong>Unchanged skills:</strong> ${unchanged.length}</p>
        `;

        if (improved.length > 0) {
            summary += `
                <p><strong>Improving skills:</strong>
                ${improved.map(item => escapeHTML(item.metric_name)).join(', ')}</p>
            `;
        }

        if (declined.length > 0) {
            summary += `
                <p><strong>Skills to review:</strong>
                ${declined.map(item => escapeHTML(item.metric_name)).join(', ')}</p>
            `;
        }

        if (unchanged.length > 0) {
            summary += `
                <p><strong>Unchanged skills:</strong>
                ${unchanged.map(item => escapeHTML(item.metric_name)).join(', ')}</p>
            `;
        }

        if (improved.length === 0 && declined.length === 0) {
            summary += `
                <p>The student's scores remained unchanged across comparable metrics.</p>
            `;
        }
    } else {
        summary += `
            <p><strong>Baseline assessment:</strong> This is the first recorded
            assessment. Future assessments can be compared with this baseline
            to monitor learning progress.</p>
        `;
    }

    if (noPrevious.length > 0 && data.previous_assessment) {
        summary += `
            <p>${noPrevious.length} metric(s) did not have comparable
            scores in the previous assessment.</p>
        `;
    }

    container.innerHTML = summary;
}

// HTML escaping
function escapeHTML(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Student selection
studentSelect.addEventListener('change', () => {
    loadProgress(studentSelect.value);
});

// Initial load
loadStudents();
