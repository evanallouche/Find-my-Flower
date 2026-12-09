// דף הבית: כפתור התחלת האבחון וטופסי ההתחברות וההרשמה.
// בחלק ב אין שרת, לכן אחרי שהשדות תקינים שומרים את שם המשתמש ב-sessionStorage
// (זיכרון של הדפדפן שנמחק כשסוגרים את הלשונית), וכך השאלון יודע שהמשתמש מחובר.
// בחלק ג השרת יבדוק את המשתמש וישמור את התוצאה שלו.

// בודקת אם המשתמש כבר התחבר
function isLoggedIn() {
    return sessionStorage.getItem("flowerUser") !== null;
}

// מציגה הודעה שצריך להתחבר ומעבירה את הסמן לשדה שם המשתמש
function showLoginRequired() {
    showError("start-message", "כדי להתחיל את האבחון יש להתחבר או להירשם.");
    document.getElementById("login-username").focus();
}

// לחיצה על "התחל אבחון מסלול": משתמש מחובר עובר לשאלון, ומי שלא מחובר מקבל הודעה
function checkStart(event) {
    if (!isLoggedIn()) {
        event.preventDefault(); // מונע מהקישור לעבור לשאלון
        showLoginRequired();
    }
}

// התחברות מוצלחת: שומרים את שם המשתמש ועוברים לשאלון
function startAssessment(username) {
    sessionStorage.setItem("flowerUser", username);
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
        startAssessment(username);
    }
}

// בדיקת טופס ההרשמה
function checkRegister(event) {
    event.preventDefault();

    const username = document.getElementById("register-username").value.trim();
    const passwordField = document.getElementById("register-password");
    const password = passwordField.value.trim();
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
    } else if (password.length < passwordField.minLength) {
        showError("register-password-error", "הסיסמה צריכה לכלול לפחות 6 תווים.");
        isValid = false;
    }
    if (password !== confirm) {
        showError("register-confirm-error", "הסיסמאות אינן תואמות.");
        isValid = false;
    }

    if (isValid) {
        startAssessment(username);
    }
}

document.getElementById("start-btn").addEventListener("click", checkStart);
document.getElementById("login-form").addEventListener("submit", checkLogin);
document.getElementById("register-form").addEventListener("submit", checkRegister);

// אם השאלון החזיר אותנו לכאן כי המשתמש לא מחובר (index.html?login=required)
if (new URLSearchParams(window.location.search).get("login") === "required") {
    showLoginRequired();
}
