// שאלון האבחון: מציג שאלה אחת בכל פעם, מדלג על שאלות לא רלוונטיות,
// בודק את הקלט, ובסוף מחשב באיזה שלב הפרח נמצא ומציג את התוצאה.

// השאלון פתוח רק למשתמשים מחוברים. מי שלא התחבר בדף הבית חוזר לשם עם הודעה.
// replace (ולא href) כדי שכפתור "אחורה" בדפדפן לא יחזיר אותו שוב לשאלון.
if (sessionStorage.getItem("flowerUser") === null) {
    window.location.replace("index.html?login=required#login");
}

const stageNames = ["מכין", "בסיסי", "ראשוני", "מבואות", "מסלולים", "מתקדם"];
const totalSteps = 9;   // מספר השאלות בטופס (step-1 עד step-9)
const courseMonths = 36; // אורך הקורס בחודשים
const monthsPerStage = 6; // כל שלב נמשך חצי שנה

// האירועים (תיבות הסימון) של כל שלב. המיקום במערך = מספר השלב
const stageEvents = [
    ["event-intake", "event-basic-training", "event-oath", "event-check-10", "event-check-15"], // מכין
    ["event-navigation", "event-parachute", "event-escape", "event-officer", "event-masada", "event-track-check"], // בסיסי
    ["event-flying", "event-solo", "event-mutual"], // ראשוני
    ["event-university", "event-intro-flight"], // מבואות
    ["event-pow", "event-centrifuge"], // מסלולים
    ["event-advanced-flight", "event-wings"] // מתקדם
];
// באיזו שאלה (step) מופיעים האירועים של כל שלב
const stageEventStep = [2, 3, 5, 6, 6, 7];

// אפשרויות המגורים לפי סדר השלבים (הרודס השכלה מתאים למבואות וגם למסלולים)
const homeIds = ["home-giladim", "home-hiltons", "home-herods-flight", "home-herods-study"];

const quizForm = document.getElementById("quiz-form");
const enlistDate = document.getElementById("enlist-date");
const unknownDate = "unknown";
const courseNumber = document.getElementById("course-number");
const mismatch = document.getElementById("mismatch");
const result = document.getElementById("result");

let currentStep = 0;   // השאלה שמוצגת עכשיו (0 = השאלה הראשונה)
let finalAssessment;   // תוצאת החישוב, נשמרת עד שהמשתמש מאשר אותה

// ---------- חישובי תאריכים ----------

function populateDetails() {
    const today = new Date();
    const monthFormat = new Intl.DateTimeFormat("he-IL", { month: "long" });
    let yearGroup;

    for (let offset = 0; offset <= courseMonths; offset++) {
        const date = new Date(today.getFullYear(), today.getMonth() - offset, 1);
        const year = String(date.getFullYear());
        const month = String(date.getMonth() + 1).padStart(2, "0");
        if (!yearGroup || yearGroup.label !== year) {
            yearGroup = document.createElement("optgroup");
            yearGroup.label = year;
            enlistDate.append(yearGroup);
        }
        yearGroup.append(new Option(monthFormat.format(date) + " " + year, year + "-" + month));
    }

    // טווח מחזורים לדוגמה בחלק ב, ללא תלות בתאריך הגיוס.
    for (let course = 200; course >= 190; course--) {
        courseNumber.add(new Option(String(course), String(course)));
    }
}

// מחזירה כמה חודשים עברו מתאריך הגיוס עד היום.
// ערך השדה נראה כך: "2025-03" (שנה-חודש)
function getElapsedMonths() {
    if (!enlistDate.value || enlistDate.value === unknownDate) {
        return null;
    }
    const year = Number(enlistDate.value.slice(0, 4));
    const month = Number(enlistDate.value.slice(5, 7));
    const today = new Date();
    return (today.getFullYear() - year) * 12 + (today.getMonth() + 1) - month;
}

// מחזירה את מספר השלב (0-5) לפי מספר החודשים מהגיוס
function getStageByMonths(months) {
    let stage = Math.floor(months / monthsPerStage);
    if (stage > 5) {
        stage = 5;
    }
    return stage;
}

// מחזירה את השלב לפי המגורים שנבחרו, או -1 אם לא ידוע
function getHomeStage() {
    for (let i = 0; i < homeIds.length; i++) {
        if (document.getElementById(homeIds[i]).checked) {
            return i;
        }
    }
    return -1;
}

// ---------- בדיקת הקלט בשאלה הראשונה ----------

// מציגה הודעת שגיאה ליד השדה ומסמנת אותו באדום (או מנקה אם אין שגיאה)
function setFieldError(field, errorId, message) {
    document.getElementById(errorId).innerHTML = message;
    if (message === "") {
        field.classList.remove("invalid");
    } else {
        field.classList.add("invalid");
    }
}

// בודקת את תאריך הגיוס ומספר הקורס. מחזירה true אם הכל תקין
function validateDetails() {
    let dateError = "";
    if (enlistDate.value === "") {
        dateError = "בחרו חודש ושנת גיוס.";
    } else if (enlistDate.value !== unknownDate && !/^\d{4}-(0[1-9]|1[0-2])$/.test(enlistDate.value)) {
        dateError = "בחרו חודש ושנת גיוס תקינים.";
    } else if (getElapsedMonths() < 0) {
        dateError = "תאריך הגיוס אינו יכול להיות בעתיד.";
    } else if (getElapsedMonths() > courseMonths) {
        dateError = "תאריך הגיוס אינו תקין. יש לבחור תאריך גיוס מהעבר בטווח של עד 3 שנים.";
    }
    setFieldError(enlistDate, "date-error", dateError);

    return dateError === "";
}

// ---------- מעבר בין שאלות ----------

// בודקת אם צריך להציג שאלה מסוימת, לפי התשובות הקודמות.
// כך נדלג על שאלות על שלבים שהפרח עוד לא הגיע אליהם.
function isStepVisible(step) {
    const months = getElapsedMonths();
    const dateStage = months === null ? -1 : getStageByMonths(months);
    const latestStage = Math.max(dateStage, getHomeStage());
    const showAll = (enlistDate.value === unknownDate && latestStage < 0) ||
        document.getElementById("show-all-milestones").checked;
    const passedTrackCheck = document.getElementById("event-track-check").checked;

    if (step === 4) { // שאלת המגמה
        return latestStage >= 2 || passedTrackCheck || showAll;
    }
    if (step === 5 || step === 6) { // ראשוני והשכלה
        return latestStage >= 2 || showAll;
    }
    if (step === 7) { // מתקדם
        return latestStage >= 3 || showAll;
    }
    return true; // שאר השאלות מוצגות תמיד
}

// מציגה את השאלה המבוקשת ומסתירה את כל השאר
function showStep(step) {
    currentStep = step;
    for (let i = 0; i < totalSteps; i++) {
        const section = document.getElementById("step-" + (i + 1));
        if (i === step) {
            section.classList.remove("hidden");
        } else {
            section.classList.add("hidden");
        }
    }
    updateProgress();
    if (step === totalSteps - 1) {
        updateSummary();
    }
}

// מעדכנת את מד ההתקדמות: "שאלה X מתוך Y" (סופרים רק שאלות שמוצגות)
function updateProgress() {
    let visibleCount = 0;
    let position = 0;
    for (let i = 0; i < totalSteps; i++) {
        if (isStepVisible(i)) {
            visibleCount++;
            if (i <= currentStep) {
                position++;
            }
        }
    }
    const progress = document.getElementById("quiz-progress");
    progress.max = visibleCount;
    progress.value = position;
    document.getElementById("step-counter").innerHTML = "שאלה " + position + " מתוך " + visibleCount;
}

// עוברת לשאלה הבאה (direction = 1) או הקודמת (direction = -1), ומדלגת על שאלות מוסתרות
function moveStep(direction) {
    if (direction === 1 && currentStep === 0 && !validateDetails()) {
        return; // לא ממשיכים עד שהשאלה הראשונה תקינה
    }
    let nextStep = currentStep + direction;
    while (!isStepVisible(nextStep)) {
        nextStep = nextStep + direction;
    }
    showStep(nextStep);
}

// ---------- סיכום וחישוב ----------

// מחזירה את המגמה שנבחרה, או "לא ידועה" אם שאלת המגמה דולגה
function getTrack() {
    const trackIds = ["track-fighter", "track-navigator", "track-helicopter", "track-transport"];
    if (!isStepVisible(4)) {
        return "לא ידועה";
    }
    for (let i = 0; i < trackIds.length; i++) {
        const radio = document.getElementById(trackIds[i]);
        if (radio.checked) {
            return radio.value;
        }
    }
    return "לא ידועה";
}

// מחזירה רשימה של כל האירועים שסומנו (רק משאלות שהוצגו)
function getCheckedEvents() {
    const checked = [];
    for (let stage = 0; stage < stageEvents.length; stage++) {
        if (isStepVisible(stageEventStep[stage])) {
            for (let i = 0; i < stageEvents[stage].length; i++) {
                const box = document.getElementById(stageEvents[stage][i]);
                if (box.checked) {
                    checked.push(box.value);
                }
            }
        }
    }
    return checked;
}

// מחזירה את השלב הכי מאוחר שיש בו אירוע מסומן, או ‎-1 אם לא סומן כלום
function getEventsStage() {
    let latest = -1;
    for (let stage = 0; stage < stageEvents.length; stage++) {
        if (isStepVisible(stageEventStep[stage])) {
            for (let i = 0; i < stageEvents[stage].length; i++) {
                if (document.getElementById(stageEvents[stage][i]).checked) {
                    latest = stage;
                }
            }
        }
    }
    return latest;
}

// כותבת את סיכום התשובות בשלב האחרון של השאלון
function updateSummary() {
    let events = getCheckedEvents().join(", ");
    if (events === "") {
        events = "לא סומנו";
    }
    let course = courseNumber.value;
    if (course === "") {
        course = "לא ידוע";
    }
    const summaryDate = document.getElementById("summary-enlist-date");
    summaryDate.textContent = enlistDate.value === unknownDate
        ? "לא ידוע"
        : enlistDate.selectedOptions[0].textContent;
    document.getElementById("summary-course").textContent = course;
    document.getElementById("summary-track").textContent = getTrack();
    document.getElementById("summary-events").textContent = events;
}

// מחשבת את השלב של הפרח לפי התאריך, האירועים והמגורים, ובודקת אם יש סתירה
function assessProgress() {
    const months = getElapsedMonths();
    const dateStage = months === null ? -1 : getStageByMonths(months);
    const eventsStage = getEventsStage();
    const homeStage = getHomeStage();

    // השלב הסופי = השלב הכי מאוחר מבין שלושת הרמזים
    const stage = Math.max(dateStage, eventsStage, homeStage);

    // סתירה: אירוע משלב מאוחר יותר ממה שהתאריך מאפשר, או מגורים שלא מתאימים
    let homeLastStage = homeStage;
    if (homeStage === 3) {
        homeLastStage = 4; // הרודס השכלה = מבואות וגם מסלולים
    }
    const dateConflict = dateStage >= 0 && (eventsStage > dateStage ||
        (homeStage >= 0 && (dateStage < homeStage || dateStage > homeLastStage)));
    const conflict = dateConflict || (homeStage >= 0 && eventsStage > homeLastStage);

    const finished = isStepVisible(7) && document.getElementById("event-wings").checked;

    return {
        months: months,
        stage: stage,
        track: getTrack(),
        finished: finished,
        conflict: conflict
    };
}

// מציגה את תוצאת האבחון במקום הטופס
function showResult() {
    mismatch.classList.add("hidden");
    quizForm.classList.add("hidden");
    result.classList.remove("hidden");

    let stageText = stageNames[finalAssessment.stage] || "אין מספיק מידע להערכת השלב";
    let mapStage = finalAssessment.stage;
    if (finalAssessment.finished) {
        stageText = "סיום הקורס";
        mapStage = 6; // 6 = כל השלבים הושלמו
    }
    document.getElementById("result-stage").innerHTML = stageText;
    const elapsedText = finalAssessment.months === null
        ? "מועד הגיוס לא ידוע"
        : finalAssessment.months + " חודשים מהגיוס";
    document.getElementById("result-text").textContent = elapsedText + " · מגמה: " + finalAssessment.track;

    // הקישור למפה מעביר את כל הפרטים הדרושים לסיכום האבחון.
    const stageLink = document.getElementById("result-link");
    stageLink.hidden = finalAssessment.stage < 0;
    document.getElementById("result-map-link").href = "map.html";
    if (finalAssessment.stage >= 0) {
        stageLink.href = "stage.html?stage=" + finalAssessment.stage;
        const mapParams = new URLSearchParams();
        mapParams.set("stage", mapStage);
        if (finalAssessment.months !== null) {
            mapParams.set("months", finalAssessment.months);
        }
        mapParams.set("track", finalAssessment.track);
        document.getElementById("result-map-link").href = "map.html?" + mapParams.toString();
    }
    result.focus();
}

// שליחת הטופס: מחשבים את המיקום, ואם יש סתירה מציגים חלון הבהרה
function submitQuiz(event) {
    event.preventDefault();

    // לחיצה על Enter באמצע השאלון שולחת את הטופס - במקרה כזה רק עוברים לשאלה הבאה
    if (currentStep < totalSteps - 1) {
        moveStep(1);
        return;
    }

    finalAssessment = assessProgress();

    if (finalAssessment.conflict) {
        quizForm.classList.add("hidden");
        document.getElementById("mismatch-text").innerHTML =
            "מועד הגיוס, המגורים או האירועים שסימנתם מצביעים על שלבים שונים. " +
            "אפשר לתקן או להמשיך עם ההערכה שלנו: " + stageNames[finalAssessment.stage] + ".";
        mismatch.classList.remove("hidden");
    } else {
        showResult();
    }
}

// "תקנו את התשובות": חוזרים לטופס, לשאלה הראשונה
function fixAnswers() {
    mismatch.classList.add("hidden");
    quizForm.classList.remove("hidden");
    showStep(0);
}

// ---------- חיבור הכפתורים לפונקציות ----------

const nextButtons = document.getElementsByClassName("next-btn");
for (let i = 0; i < nextButtons.length; i++) {
    nextButtons[i].addEventListener("click", function () {
        moveStep(1);
    });
}

const backButtons = document.getElementsByClassName("back-btn");
for (let i = 0; i < backButtons.length; i++) {
    backButtons[i].addEventListener("click", function () {
        moveStep(-1);
    });
}

quizForm.addEventListener("submit", submitQuiz);
document.getElementById("fix-btn").addEventListener("click", fixAnswers);
document.getElementById("continue-btn").addEventListener("click", showResult);

populateDetails();
showStep(0);
