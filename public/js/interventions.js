
const studentSelect = document.getElementById('studentSelect');

const summaryGrid = document.getElementById('summaryGrid');
const teacherNote = document.getElementById('teacherNote');

const literacySection = document.getElementById('literacySection');
const numeracySection = document.getElementById('numeracySection');

const literacyContainer = document.getElementById('literacyInterventions');
const numeracyContainer = document.getElementById('numeracyInterventions');

const emptyState = document.getElementById('emptyState');
const interventionMessage = document.getElementById('interventionMessage');

const studentInfo = document.getElementById('studentInfo');

let interventionData = [];

// Load intervention data from API
async function loadInterventions() {
    try {
        const response = await fetch('/api/interventions');

        if (!response.ok) {
            throw new Error('Unable to load intervention data');
        }

        interventionData = await response.json();

        populateStudents();

    } catch (error) {

        studentSelect.innerHTML =
            '<option value="">Unable to load students</option>';

        interventionMessage.innerHTML = `
            <div class="intervention-message error">
                Unable to retrieve interventions.
                Check whether the server is running.
            </div>
        `;
    }
}

// Populate student dropdown
function populateStudents() {

    studentSelect.innerHTML =
        '<option value="">Select student</option>';

    interventionData.forEach((record, index) => {

        const option = document.createElement('option');

        option.value = index;

        option.textContent =
            `${record.student.name} - ${record.student.register_number}`;

        studentSelect.appendChild(option);
    });

    if (interventionData.length === 0) {
        studentSelect.innerHTML =
            '<option value="">No assessment records available</option>';
    }
}

// Handle student selection
studentSelect.addEventListener('change', () => {

    clearDisplay();

    if (studentSelect.value === '') {
        studentInfo.textContent =
            'Select a student to view recommended activities.';
        return;
    }

    const record =
        interventionData[Number(studentSelect.value)];

    displayInterventions(record);
});

// Clear previous data
function clearDisplay() {

    summaryGrid.style.display = 'none';
    teacherNote.style.display = 'none';

    literacySection.style.display = 'none';
    numeracySection.style.display = 'none';

    emptyState.style.display = 'none';

    literacyContainer.innerHTML = '';
    numeracyContainer.innerHTML = '';

    interventionMessage.innerHTML = '';
}

// Display interventions for selected student
function displayInterventions(record) {

    const student = record.student;
    const assessment = record.assessment;
    const recommendations = record.recommendations;

    studentInfo.textContent =
        `${student.name} | Grade ${student.grade} | ` +
        `${assessment.assessment_type} Assessment | ` +
        `${assessment.assessment_date}`;

    if (!recommendations || recommendations.length === 0) {

        emptyState.style.display = 'block';

        return;
    }

    // Separate Literacy and Numeracy
    const literacy = recommendations.filter(
        item => item.domain === 'Literacy'
    );

    const numeracy = recommendations.filter(
        item => item.domain === 'Numeracy'
    );

    // Summary
    document.getElementById('recommendationCount').textContent =
        recommendations.length;

    document.getElementById('literacyCount').textContent =
        literacy.length;

    document.getElementById('numeracyCount').textContent =
        numeracy.length;

    summaryGrid.style.display = 'grid';
    teacherNote.style.display = 'block';

    // Display domains
    if (literacy.length > 0) {

        literacySection.style.display = 'block';

        literacy.forEach(item => {
            createInterventionCard(item, literacyContainer);
        });
    }

    if (numeracy.length > 0) {

        numeracySection.style.display = 'block';

        numeracy.forEach(item => {
            createInterventionCard(item, numeracyContainer);
        });
    }
}

// Create individual intervention cards
function createInterventionCard(item, container) {

    const card = document.createElement('div');

    card.className = 'intervention-card';

    const badgeClass =
        item.category === 'Developing'
            ? 'developing-badge'
            : 'support-badge';

    // Card header
    const header = document.createElement('div');
    header.className = 'intervention-card-header';

    const headerLeft = document.createElement('div');

    const title = document.createElement('h3');
    title.textContent = item.intervention.title;

    const metricLabel = document.createElement('div');
    metricLabel.className = 'metric-label';
    metricLabel.textContent = item.metric_name;

    const badge = document.createElement('span');
    badge.className = `category-badge ${badgeClass}`;
    badge.textContent = item.category;

    headerLeft.appendChild(title);
    headerLeft.appendChild(metricLabel);
    headerLeft.appendChild(badge);

    const score = document.createElement('div');
    score.className = 'score-label';
    score.textContent = `${item.percentage}%`;

    header.appendChild(headerLeft);
    header.appendChild(score);

    card.appendChild(header);

    // Objective
    const objectiveSection = createSection(
        'Learning Objective'
    );

    const objectiveText = document.createElement('p');
    objectiveText.textContent = item.intervention.objective;

    objectiveSection.appendChild(objectiveText);

    card.appendChild(objectiveSection);

    // Activities
    const activitySection = createSection(
        'Suggested Activities'
    );

    const activityList = document.createElement('ul');

    item.intervention.activities.forEach(activity => {

        const listItem = document.createElement('li');

        listItem.textContent = activity;

        activityList.appendChild(listItem);
    });

    activitySection.appendChild(activityList);

    card.appendChild(activitySection);

    // Materials
    const materialSection = createSection(
        'Materials Required'
    );

    const materialList = document.createElement('div');
    materialList.className = 'material-list';

    item.intervention.materials.forEach(material => {

        const tag = document.createElement('span');

        tag.className = 'material-tag';
        tag.textContent = material;

        materialList.appendChild(tag);
    });

    materialSection.appendChild(materialList);

    card.appendChild(materialSection);

    // Duration
    const durationSection = createSection(
        'Suggested Duration'
    );

    const durationTag = document.createElement('span');

    durationTag.className = 'duration-tag';
    durationTag.textContent = item.intervention.duration;

    durationSection.appendChild(durationTag);

    card.appendChild(durationSection);

    // Assessment score details
    const scoreSection = createSection(
        'Assessment Result'
    );

    const scoreDetails = document.createElement('p');

    scoreDetails.textContent =
        `${item.correct_items} out of ${item.total_items} questions correct.`;

    scoreSection.appendChild(scoreDetails);

    card.appendChild(scoreSection);

    container.appendChild(card);
}

// Create a reusable section
function createSection(title) {

    const section = document.createElement('div');

    section.className = 'intervention-section';

    const heading = document.createElement('h4');

    heading.textContent = title;

    section.appendChild(heading);

    return section;
}

// Initial load
loadInterventions();
