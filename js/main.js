// קוד משותף לכל העמודים: כפתור התפריט (☰) בטלפון

const menuButton = document.getElementById("menu-btn");
const mainNav = document.getElementById("main-nav");

// לחיצה על ☰ פותחת את התפריט, ולחיצה נוספת סוגרת אותו
function toggleMenu() {
    mainNav.classList.toggle("open");
}

menuButton.addEventListener("click", toggleMenu);
