// מפת המסלול: הסליידר והכפתורים מציגים את המידע על השלב שנבחר.
// אם הגענו מהשאלון, הכתובת כוללת את השלב של הפרח (למשל map.html?stage=2)
// ואז מסמנים את השלבים שהושלמו ואת השלב הנוכחי.

const slider = document.getElementById("pazam-slider");
const stageNames = ["מכין", "בסיסי", "ראשוני", "מבואות", "מסלולים", "מתקדם"];
const monthsPerStage = 6;

// קריאת מספר השלב מהכתובת. -1 = לא הגענו מהשאלון
let flowerStage = -1;
const stageFromUrl = new URLSearchParams(window.location.search).get("stage");
if (stageFromUrl !== null && stageFromUrl >= 0 && stageFromUrl <= 6) {
    flowerStage = Number(stageFromUrl);
}

// מעדכנת את המפה לפי מיקום הסליידר
function updateMap() {
    const month = Number(slider.value);
    const selectedStage = Math.floor((month - 1) / monthsPerStage);
    document.getElementById("pazam-output").innerHTML = "חודש " + month;

    for (let i = 0; i < stageNames.length; i++) {
        const button = document.getElementById("stage-" + i);
        const slide = document.getElementById("slide-" + i);

        // השלב שנבחר בסליידר: מודגש, והמידע שלו מוצג
        if (i === selectedStage) {
            button.classList.add("selected");
            slide.classList.remove("hidden");
        } else {
            button.classList.remove("selected");
            slide.classList.add("hidden");
        }

        // שלבים שהפרח כבר עבר מקבלים סימון ירוק, והשלב הנוכחי מקבל סיכה
        button.classList.remove("completed");
        button.classList.remove("current");
        if (i < flowerStage) {
            button.classList.add("completed");
        } else if (i === flowerStage) {
            button.classList.add("current");
        }
    }
}

// לחיצה על שלב מקפיצה את הסליידר לחודש הראשון של אותו שלב
function jumpToStage(stage) {
    slider.value = stage * monthsPerStage + 1;
    updateMap();
}

// אם הגענו מהשאלון: כותבים סיכום קצר ומזיזים את הסליידר לשלב של הפרח
if (flowerStage === 6) {
    document.getElementById("map-summary").innerHTML = "הפרח שלכם סיים את הקורס! כל השלבים הושלמו.";
} else if (flowerStage >= 0) {
    document.getElementById("map-summary").innerHTML = "הפרח שלכם נמצא בשלב: " + stageNames[flowerStage];
    slider.value = flowerStage * monthsPerStage + 1;
}

slider.addEventListener("input", updateMap);

// כל כפתור שלב מקבל פונקציה שקופצת לשלב שלו
for (let i = 0; i < stageNames.length; i++) {
    document.getElementById("stage-" + i).addEventListener("click", function () {
        jumpToStage(i);
    });
}

updateMap();
