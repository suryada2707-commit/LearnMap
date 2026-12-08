
async function loadDashboard() {
    try {
        const response = await fetch('/api/dashboard');

        if (!response.ok) {
            throw new Error('Failed to load dashboard');
        }

        const data = await response.json();

        // Update statistics
        document.getElementById('totalStudents').textContent =
            data.total_students;

        document.getElementById('totalAssessments').textContent =
            data.total_assessments;

        document.getElementById('prioritySupport').textContent =
            data.priority_support;

        document.getElementById('classAverage').textContent =
            data.class_average !== null
                ? data.class_average + '%'
                : 'N/A';

        // Learning Progress
        const notAssessed =
            data.total_students - data.assessed_students;

        const progressCategories = [
            {
                name: 'Priority Support',
                count: data.priority_support,
                color: '#e76f51'
            },
            {
                name: 'Developing',
                count: data.developing,
                color: '#f4a261'
            },
            {
                name: 'Strong',
                count: data.strong,
                color: '#2a9d8f'
            },
            {
                name: 'Not Assessed',
                count: notAssessed,
                color: '#94a3b8'
            }
        ];

        const progressContainer =
            document.getElementById('learningProgressContainer');

        if (data.total_students === 0) {
            progressContainer.innerHTML =
                '<div class="empty-chart"><h4>No students available</h4></div>';
        } else {
            progressContainer.innerHTML = `
                <div style="padding:20px 0;">
                    ${progressCategories.map(category => {
                        const percentage =
                            data.total_students > 0
                                ? (category.count / data.total_students) * 100
                                : 0;

                        return `
                            <div style="margin-bottom:22px;">
                                <div style="display:flex;
                                            justify-content:space-between;
                                            margin-bottom:8px;">
                                    <span>${category.name}</span>
                                    <strong>${category.count}</strong>
                                </div>

                                <div style="background:#edf0f5;
                                            height:10px;
                                            border-radius:10px;
                                            overflow:hidden;">
                                    <div style="width:${percentage}%;
                                                background:${category.color};
                                                height:100%;
                                                border-radius:10px;">
                                    </div>
                                </div>

                                <small style="color:#687487;">
                                    ${percentage.toFixed(1)}% of class
                                </small>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }

        // Learning Focus
        const focusContainer =
            document.getElementById('learningFocusContainer');

        if (!data.learning_focus ||
            data.learning_focus.length === 0) {

            focusContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">◎</div>
                    <p>No assessment data available.</p>
                </div>
            `;

        } else {

            const weakestMetrics =
                data.learning_focus.slice(0, 5);

            focusContainer.innerHTML = `
                <div style="padding:15px 0;">
                    ${weakestMetrics.map(metric => {

                        let barColor = '#e76f51';

                        if (metric.average >= 80) {
                            barColor = '#2a9d8f';
                        } else if (metric.average >= 60) {
                            barColor = '#f4a261';
                        }

                        return `
                            <div style="margin-bottom:20px;">
                                <div style="display:flex;
                                            justify-content:space-between;
                                            align-items:center;
                                            margin-bottom:8px;">
                                    <div>
                                        <strong>${metric.metric_name}</strong>
                                        <div style="font-size:12px;
                                                    color:#687487;">
                                            ${metric.domain}
                                        </div>
                                    </div>

                                    <strong>${metric.average}%</strong>
                                </div>

                                <div style="background:#edf0f5;
                                            height:9px;
                                            border-radius:10px;
                                            overflow:hidden;">
                                    <div style="width:${metric.average}%;
                                                background:${barColor};
                                                height:100%;
                                                border-radius:10px;">
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }

    } catch (error) {
        console.error('Dashboard error:', error);

        document.getElementById('learningProgressContainer').innerHTML =
            '<p>Unable to load progress data.</p>';

        document.getElementById('learningFocusContainer').innerHTML =
            '<p>Unable to load learning focus.</p>';
    }
}

// Load dashboard when page opens
loadDashboard();
