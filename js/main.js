// קוד משותף לכל העמודים: כפתור התפריט (☰) בטלפון

const menuButton = document.getElementById("menu-btn");
const mainNav = document.getElementById("main-nav");
const closeMenuButton = mainNav.querySelector(".menu-close");
const menuBackdrop = document.querySelector(".menu-backdrop");
const menuLinks = mainNav.querySelectorAll("a");
const lastMenuLink = menuLinks[menuLinks.length - 1];
const mobileLayout = window.matchMedia("(max-width: 42rem)");

function openMenu() {
    mainNav.classList.add("open");
    document.body.classList.add("menu-open");
    menuButton.setAttribute("aria-expanded", "true");
    closeMenuButton.focus();
}

function closeMenu() {
    mainNav.classList.remove("open");
    document.body.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
    if (mobileLayout.matches) {
        menuButton.focus();
    }
}

function handleMenuKeys(event) {
    if (!mainNav.classList.contains("open")) {
        return;
    }
    if (event.key === "Escape") {
        closeMenu();
    } else if (event.key === "Tab" && event.shiftKey && document.activeElement === closeMenuButton) {
        event.preventDefault();
        lastMenuLink.focus();
    } else if (event.key === "Tab" && !event.shiftKey && document.activeElement === lastMenuLink) {
        event.preventDefault();
        closeMenuButton.focus();
    }
}

menuButton.addEventListener("click", openMenu);
closeMenuButton.addEventListener("click", closeMenu);
menuBackdrop.addEventListener("click", closeMenu);
document.addEventListener("keydown", handleMenuKeys);
mobileLayout.addEventListener("change", closeMenu);
for (let i = 0; i < menuLinks.length; i++) {
    menuLinks[i].addEventListener("click", function () {
        if (mainNav.classList.contains("open")) {
            closeMenu();
        }
    });
}
