const studentForm = document.getElementById('studentForm');
const studentTableBody = document.getElementById('studentTableBody');
const formMessage = document.getElementById('formMessage');
const searchStudent = document.getElementById('searchStudent');
const studentCount = document.getElementById('studentCount');

let students = [];

// Safely display text in the table
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[character]));
}

// Fetch students from the database through the API
async function loadStudents() {
    try {
        const response = await fetch('/api/students');

        if (!response.ok) {
            throw new Error('Unable to load students');
        }

        students = await response.json();
        displayStudents(students);

    } catch (error) {
        studentTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-table">
                    Unable to load students.
                </td>
            </tr>
        `;
    }
}

// Display students in the table
function displayStudents(list) {
    studentCount.textContent =
        `${list.length} student${list.length === 1 ? '' : 's'}`;

    if (list.length === 0) {
        studentTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-table">
                    No students added yet.
                </td>
            </tr>
        `;
        return;
    }

    studentTableBody.innerHTML = list.map((student, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.register_number)}</td>
            <td>Grade ${escapeHTML(student.grade)}</td>
            <td>${escapeHTML(student.section || '-')}</td>
            <td>
                <button class="delete-button"
                    data-id="${student.id}">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Add student
studentForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const studentData = {
        name: document.getElementById('name').value.trim(),
        register_number: document.getElementById('registerNumber').value.trim(),
        grade: Number(document.getElementById('grade').value),
        section: document.getElementById('section').value.trim()
    };

    if (!studentData.name || !studentData.register_number || !studentData.grade) {
        showMessage('Please fill in all required fields.', 'error');
        return;
    }

    try {
        const response = await fetch('/api/students', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(studentData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Unable to add student');
        }

        showMessage('Student added successfully!', 'success');
        studentForm.reset();
        await loadStudents();

    } catch (error) {
        showMessage(error.message, 'error');
    }
});

// Delete student
studentTableBody.addEventListener('click', async (event) => {
    const button = event.target.closest('.delete-button');

    if (!button) return;

    const studentId = button.dataset.id;

    if (!confirm('Are you sure you want to delete this student?')) {
        return;
    }

    try {
        const response = await fetch(`/api/students/${studentId}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Unable to delete student');
        }

        await loadStudents();

    } catch (error) {
        alert(error.message);
    }
});

// Search students
searchStudent.addEventListener('input', () => {
    const searchValue = searchStudent.value.toLowerCase();

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchValue) ||
        student.register_number.toLowerCase().includes(searchValue) ||
        String(student.grade).includes(searchValue) ||
        (student.section || '').toLowerCase().includes(searchValue)
    );

    displayStudents(filteredStudents);
});

// Show message
function showMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `message ${type}`;

    setTimeout(() => {
        formMessage.textContent = '';
        formMessage.className = 'message';
    }, 3000);
}

// Initial loading
loadStudents();