
const themeToggle = document.getElementById("theme-toggle");

const savedTheme = localStorage.getItem("thecampus-theme") || "dark";

document.documentElement.dataset.theme = savedTheme;

function updateThemeButton() {
    if (!themeToggle) return;

    const currentTheme = document.documentElement.dataset.theme;

    themeToggle.textContent = currentTheme === "dark" ? "☼" : "☾";

    themeToggle.setAttribute(
        "aria-label",
        currentTheme === "dark"
            ? "Switch to light theme"
            : "Switch to dark theme"
    );
}

updateThemeButton();

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const currentTheme = document.documentElement.dataset.theme;

        const newTheme = currentTheme === "dark" ? "light" : "dark";

        document.documentElement.dataset.theme = newTheme;

        localStorage.setItem("thecampus-theme", newTheme);

        updateThemeButton();
    });
}
