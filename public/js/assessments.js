// ============================================
// LEARNMAP - ASSESSMENT MANAGEMENT
// ============================================

const studentSelect = document.getElementById('studentSelect');
const metricsContainer = document.getElementById('metricsContainer');
const assessmentForm = document.getElementById('assessmentForm');
const assessmentMessage = document.getElementById('assessmentMessage');

const API_BASE = '/api/assessments';

let availableMetrics = [];

function showMessage(message, type = 'error') {
    assessmentMessage.textContent = message;
    assessmentMessage.className = `assessment-message ${type}`;
}

function getTodayDate() {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    return new Date(today.getTime() - offset * 60000)
        .toISOString()
        .split('T')[0];
}

// --------------------------------------------
// LOAD STUDENTS
// --------------------------------------------

async function loadStudents() {
    try {
        const response = await fetch('/api/students');

        if (!response.ok) {
            throw new Error('Unable to load students.');
        }

        const students = await response.json();

        studentSelect.innerHTML =
            '<option value="">Select a student</option>';

        students.forEach(student => {
            const option = document.createElement('option');

            option.value = student.id;
            option.textContent =
                `${student.name} (${student.register_number}) - Grade ${student.grade}`;

            studentSelect.appendChild(option);
        });

    } catch (error) {
        console.error('Student loading error:', error);
        studentSelect.innerHTML =
            '<option value="">Could not load students</option>';
        showMessage('Could not load students. Check whether the server is running.');
    }
}

// --------------------------------------------
// LOAD FOUNDATIONAL METRICS
// --------------------------------------------

async function loadMetrics() {
    try {
        const response = await fetch(`${API_BASE}/metrics`);

        if (!response.ok) {
            throw new Error('Unable to load learning metrics.');
        }

        availableMetrics = await response.json();

        if (!Array.isArray(availableMetrics) ||
            availableMetrics.length === 0) {
            throw new Error('No learning metrics were found.');
        }

        displayMetrics();

    } catch (error) {
        console.error('Metric loading error:', error);
        metricsContainer.innerHTML =
            '<p class="error">Unable to load learning metrics.</p>';
        showMessage(error.message);
    }
}

// --------------------------------------------
// DISPLAY METRICS
// --------------------------------------------

function displayMetrics() {
    metricsContainer.innerHTML = '';

    const domains = {
        Literacy: availableMetrics.filter(
            metric => metric.domain.toLowerCase() === 'literacy'
        ),
        Numeracy: availableMetrics.filter(
            metric => metric.domain.toLowerCase() === 'numeracy'
        )
    };

    Object.entries(domains).forEach(([domain, metrics]) => {
        if (metrics.length === 0) return;

        const group = document.createElement('div');
        group.className = 'metric-group';

        const heading = document.createElement('h4');
        heading.textContent = domain;
        group.appendChild(heading);

        const header = document.createElement('div');
        header.className = 'metric-header';
        header.innerHTML = `
            <span>Learning Skill</span>
            <span>Correct / Total</span>
        `;
        group.appendChild(header);

        metrics.forEach(metric => {
            const row = document.createElement('div');
            row.className = 'metric-row';

            const details = document.createElement('div');

            const name = document.createElement('div');
            name.className = 'metric-name';
            name.textContent = metric.name;

            const description = document.createElement('div');
            description.className = 'metric-description';
            description.textContent = metric.description || '';

            details.appendChild(name);
            details.appendChild(description);

            const inputs = document.createElement('div');
            inputs.className = 'metric-inputs';

            const correctInput = document.createElement('input');
            correctInput.type = 'number';
            correctInput.min = '0';
            correctInput.step = '1';
            correctInput.placeholder = 'Correct';
            correctInput.className = 'correct-input';
            correctInput.dataset.metricId = metric.id;
            correctInput.setAttribute(
                'aria-label',
                `Correct answers for ${metric.name}`
            );

            const totalInput = document.createElement('input');
            totalInput.type = 'number';
            totalInput.min = '1';
            totalInput.step = '1';
            totalInput.placeholder = 'Total';
            totalInput.className = 'total-input';
            totalInput.dataset.metricId = metric.id;
            totalInput.setAttribute(
                'aria-label',
                `Total questions for ${metric.name}`
            );

            inputs.appendChild(correctInput);
            inputs.appendChild(totalInput);

            row.appendChild(details);
            row.appendChild(inputs);

            group.appendChild(row);
        });

        metricsContainer.appendChild(group);
    });
}

// --------------------------------------------
// SAVE ASSESSMENT
// --------------------------------------------

assessmentForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    assessmentMessage.textContent = '';

    const studentId = studentSelect.value;
    const assessmentType =
        document.getElementById('assessmentType').value;
    const assessmentDate =
        document.getElementById('assessmentDate').value;
    const notes =
        document.getElementById('assessmentNotes').value.trim();

    if (!studentId) {
        showMessage('Please select a student.');
        return;
    }

    if (!assessmentDate) {
        showMessage('Please select an assessment date.');
        return;
    }

    const results = [];

    for (const metric of availableMetrics) {
        const correctInput = document.querySelector(
            `.correct-input[data-metric-id="${metric.id}"]`
        );

        const totalInput = document.querySelector(
            `.total-input[data-metric-id="${metric.id}"]`
        );

        const correctValue = correctInput.value.trim();
        const totalValue = totalInput.value.trim();

        // Both blank means this skill was not assessed.
        if (correctValue === '' && totalValue === '') {
            continue;
        }

        // Require both values when a skill is assessed.
        if (correctValue === '' || totalValue === '') {
            showMessage(
                `Enter both correct answers and total questions for ${metric.name}.`
            );
            return;
        }

        const correct = Number(correctValue);
        const total = Number(totalValue);

        if (
            !Number.isInteger(correct) ||
            !Number.isInteger(total) ||
            correct < 0 ||
            total <= 0
        ) {
            showMessage(
                `Enter valid whole numbers for ${metric.name}.`
            );
            return;
        }

        if (correct > total) {
            showMessage(
                `Correct answers cannot exceed total questions for ${metric.name}.`
            );
            return;
        }

        results.push({
            metric_id: metric.id,
            correct_items: correct,
            total_items: total
        });
    }

    if (results.length === 0) {
        showMessage('Enter results for at least one learning skill.');
        return;
    }

    const submitButton =
        assessmentForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    submitButton.textContent = 'Saving...';

    const assessmentData = {
        student_id: Number(studentId),
        assessment_date: assessmentDate,
        assessment_type: assessmentType,
        notes,
        results
    };

    try {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(assessmentData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || 'Failed to save assessment.'
            );
        }

        showMessage(
            'Assessment saved successfully!',
            'success'
        );

        assessmentForm.reset();

        document.getElementById('assessmentDate').value =
            getTodayDate();

        displayMetrics();

    } catch (error) {
        console.error('Assessment save error:', error);
        showMessage(error.message);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Save Assessment';
    }
});

// --------------------------------------------
// INITIALIZE PAGE
// --------------------------------------------

document.getElementById('assessmentDate').value = getTodayDate();

loadStudents();
loadMetrics();