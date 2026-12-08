const startMessage = document.getElementById('start-message');

function startAssessment() {
    if (!sessionStorage.getItem('flower-user')) {
        startMessage.textContent = 'כדי להתחיל, התחברו או הירשמו למטה.';
        document.getElementById('login-username').focus();
        return;
    }
    location.href = savedAssessment() ? 'map.html' : 'quiz.html';
}

function signIn(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const prefix = form.id === 'register-form' ? 'register' : 'login';
    const username = document.getElementById(prefix + '-username').value.trim();
    const password = document.getElementById(prefix + '-password').value;
    document.getElementById(prefix + '-username-error').textContent = username ? '' : 'הזינו שם משתמש.';
    document.getElementById(prefix + '-password-error').textContent = password.trim() ? '' : 'הזינו סיסמה.';
    let confirmationMatches = true;
    if (prefix === 'register') {
        confirmationMatches = password === document.getElementById('register-confirm').value;
        document.getElementById('register-confirm-error').textContent =
            confirmationMatches ? '' : 'הסיסמאות אינן תואמות.';
    }
    if (username && password.trim() && confirmationMatches) {
        // Part B demo. The form starts a local session without storing the password.
        sessionStorage.setItem('flower-user', username);
        startAssessment();
    }
}

document.getElementById('start-btn').addEventListener('click', startAssessment);
document.getElementById('login-form').addEventListener('submit', signIn);
document.getElementById('register-form').addEventListener('submit', signIn);
if (new URLSearchParams(location.search).has('start')) {
    startAssessment();
}
