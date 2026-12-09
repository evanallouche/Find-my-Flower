// עמוד המידע על השלב: בחירת שלב, מעבר בין לשוניות, סינון הטיפים לפי השלב
// והוספת טיפ חדש. בחלק ב הטיפ מתווסף רק לעמוד, ובחלק ג הוא יישמר בשרת.

const stageSelect = document.getElementById("stage-select");
const infoSection = document.getElementById("info-section");
const tipsSection = document.getElementById("tips-section");
const infoTab = document.getElementById("tab-info");
const tipsTab = document.getElementById("tab-tips");
const tipsList = document.getElementById("tips-list");
const tipForm = document.getElementById("tip-form");
const tipMessage = document.getElementById("tip-message");
const numberOfStages = 6;

// אם הגענו מהמפה או מהשאלון, הכתובת כוללת את השלב (למשל stage.html?stage=2)
const stageFromUrl = new URLSearchParams(window.location.search).get("stage");
if (stageFromUrl !== null && stageFromUrl >= 0 && stageFromUrl <= 5) {
    stageSelect.value = stageFromUrl;
}

// מציגה את המידע ואת הטיפים של השלב שנבחר בלבד
function updateStage() {
    const stage = stageSelect.value;

    // מידע: מציגים רק את הכרטיס של השלב שנבחר
    for (let i = 0; i < numberOfStages; i++) {
        const article = document.getElementById("info-" + i);
        if (String(i) === stage) {
            article.classList.remove("hidden");
        } else {
            article.classList.add("hidden");
        }
    }

    // טיפים: כל טיפ מסומן במחלקה של השלב שלו (stage-0 עד stage-5)
    const tips = tipsList.getElementsByClassName("tip");
    let tipsFound = 0;
    for (let i = 0; i < tips.length; i++) {
        if (tips[i].classList.contains("stage-" + stage)) {
            tips[i].classList.remove("hidden");
            tipsFound++;
        } else {
            tips[i].classList.add("hidden");
        }
    }

    // אם אין טיפים לשלב - מציגים הודעה
    const noTips = document.getElementById("no-tips");
    if (tipsFound === 0) {
        noTips.classList.remove("hidden");
    } else {
        noTips.classList.add("hidden");
    }
}

// מעבר בין הלשוניות: showTips = true מציג את הטיפים, false מציג את המידע
function showTab(showTips) {
    infoTab.setAttribute("aria-pressed", !showTips);
    tipsTab.setAttribute("aria-pressed", showTips);
    if (showTips) {
        infoSection.classList.add("hidden");
        tipsSection.classList.remove("hidden");
        infoTab.classList.remove("active");
        tipsTab.classList.add("active");
    } else {
        infoSection.classList.remove("hidden");
        tipsSection.classList.add("hidden");
        infoTab.classList.add("active");
        tipsTab.classList.remove("active");
    }
}

// מציגה הודעת שגיאה ליד השדה ומסמנת אותו באדום (או מנקה אם אין שגיאה)
function setFieldError(field, errorId, message) {
    document.getElementById(errorId).innerHTML = message;
    if (message === "") {
        field.classList.remove("invalid");
    } else {
        field.classList.add("invalid");
    }
}

// יוצרת כרטיס טיפ חדש ומוסיפה אותו לרשימה
function addTipCard(name, text, stage) {
    const card = document.createElement("article");
    card.className = "card tip stage-" + stage;

    const figure = document.createElement("figure");
    const quote = document.createElement("blockquote");
    // תוכן הטיפ נשאר טקסט רגיל, גם אם הוא מכיל סימני HTML.
    const content = document.createElement("p");
    content.textContent = text;
    const author = document.createElement("figcaption");
    author.className = "tip-author";
    author.textContent = name;

    quote.appendChild(content);
    figure.appendChild(quote);
    figure.appendChild(author);
    card.appendChild(figure);
    tipsList.appendChild(card);
}

// שליחת טיפ: בדיקת השדות, ואם הכל תקין - הוספת הטיפ לרשימה
function submitTip(event) {
    event.preventDefault();

    const nameField = document.getElementById("tip-name");
    const textField = document.getElementById("tip-text");
    const name = nameField.value.trim();
    const text = textField.value.trim();
    tipMessage.innerHTML = "";

    let nameError = "";
    if (name === "") {
        nameError = "הזינו שם משפחה.";
    } else if (name.length < 2) {
        nameError = "שם המשפחה צריך להכיל לפחות 2 תווים.";
    }
    setFieldError(nameField, "tip-name-error", nameError);

    let textError = "";
    if (text === "") {
        textError = "כתבו טיפ לפני השליחה.";
    } else if (text.length < 10) {
        textError = "הטיפ קצר מדי. כתבו לפחות 10 תווים.";
    }
    setFieldError(textField, "tip-text-error", textError);

    if (nameError === "" && textError === "") {
        addTipCard(name, text, stageSelect.value);
        tipForm.reset();
        updateStage();
        tipMessage.innerHTML = "תודה! הטיפ נוסף לשלב.";
    }
}

stageSelect.addEventListener("change", function () {
    tipMessage.innerHTML = "";
    updateStage();
});
infoTab.addEventListener("click", function () {
    showTab(false);
});
tipsTab.addEventListener("click", function () {
    showTab(true);
});
tipForm.addEventListener("submit", submitTip);

updateStage();
showTab(false);
