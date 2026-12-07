const PAGE_NAMES = {
    "campaign-details": "Campaign details",
    "contributions": "My contributions",
    "joined-campaigns": "Joined campaigns",
    "transactions": "Transactions",
    "reports": "Reports",
    "profile": "My profile",
    "settings": "Settings",
    "help": "Help",
    "forgot-password": "Password reset"
};

const requested = new URLSearchParams(window.location.search).get("page");

if (Object.hasOwn(PAGE_NAMES, requested)) {
    const name = PAGE_NAMES[requested];

    document.title = `${name} | ContriEase`;
    document.getElementById("pageName").textContent = name;
    document.getElementById("pageMessage").textContent =
        `${name} is not available yet.`;
}

document.getElementById("backButton").addEventListener("click", () => {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        window.location.href = "index.html";
    }
});
