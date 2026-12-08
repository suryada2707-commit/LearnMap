
function checkLogin() {
    const staff = localStorage.getItem('learnmapStaff');

    if (!staff) {
        window.location.href = '/login.html';
    }
}

function logout() {
    localStorage.removeItem('learnmapStaff');
    window.location.href = '/login.html';
}
