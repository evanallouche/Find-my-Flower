// דף הבית: כפתור התחלת האבחון וטופסי ההתחברות וההרשמה.
// בחלק ב אין שרת, לכן ההתחברות רק בודקת את השדות ומעבירה לשאלון.
// בחלק ג השרת יבדוק את המשתמש וישמור את התוצאה שלו.

function startAssessment() {
    window.location.href = "quiz.html";
}

// כותבת הודעת שגיאה מתחת לשדה (או מוחקת אותה אם message ריק)
function showError(errorId, message) {
    document.getElementById(errorId).innerHTML = message;
}

// בדיקת טופס ההתחברות
function checkLogin(event) {
    event.preventDefault(); // מונע מהטופס להישלח ולרענן את העמוד

    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value.trim();
    let isValid = true;

    showError("login-username-error", "");
    showError("login-password-error", "");

    if (username === "") {
        showError("login-username-error", "הזינו שם משתמש.");
        isValid = false;
    }
    if (password === "") {
        showError("login-password-error", "הזינו סיסמה.");
        isValid = false;
    }

    if (isValid) {
        startAssessment();
    }
}

// בדיקת טופס ההרשמה
function checkRegister(event) {
    event.preventDefault();

    const username = document.getElementById("register-username").value.trim();
    const password = document.getElementById("register-password").value.trim();
    const confirm = document.getElementById("register-confirm").value.trim();
    let isValid = true;

    showError("register-username-error", "");
    showError("register-password-error", "");
    showError("register-confirm-error", "");

    if (username === "") {
        showError("register-username-error", "הזינו שם משתמש.");
        isValid = false;
    }
    if (password === "") {
        showError("register-password-error", "הזינו סיסמה.");
        isValid = false;
    }
    if (password !== confirm) {
        showError("register-confirm-error", "הסיסמאות אינן תואמות.");
        isValid = false;
    }

    if (isValid) {
        startAssessment();
    }
}

document.getElementById("start-btn").addEventListener("click", startAssessment);
document.getElementById("login-form").addEventListener("submit", checkLogin);
document.getElementById("register-form").addEventListener("submit", checkRegister);
