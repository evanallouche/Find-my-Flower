const monthsPerStage = 6;
const courseMonths = 36;

function getStageIndex(months) {
    return Math.min(courseMonths / monthsPerStage - 1, Math.floor(months / monthsPerStage));
}

function getElapsedMonths(enlistDate, today = new Date()) {
    const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(enlistDate);
    if (!match) {
        return NaN;
    }
    return (today.getFullYear() - Number(match[1])) * 12 + today.getMonth() + 1 - Number(match[2]);
}

function readLocalData(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

// משתמש מחובר שומר תוצאה תחת השם שלו, ומי שלא התחבר שומר כאורח
function assessmentKey() {
    return 'flower-assessment-' + (sessionStorage.getItem('flower-user') || 'guest');
}

function savedAssessment() {
    return readLocalData(assessmentKey(), null);
}

const menuButton = document.getElementById('menu-btn');
if (menuButton) {
    menuButton.setAttribute('aria-label', 'תפריט ניווט');
    menuButton.setAttribute('aria-controls', 'main-nav');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.addEventListener('click', function () {
        const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
        menuButton.setAttribute('aria-expanded', String(!isOpen));
    });
}
