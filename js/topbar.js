const topbarContainer = document.getElementById("topbar-container");

if (topbarContainer) {
  const currentPage = document.body.dataset.page || "feed";

  const pageTitles = {
    feed: "Feed",
    chats: "Chats",
    search: "Search",
    friends: "Friends",
    communities: "Communities",
    events: "Events",
    notifications: "Notifications",
    profile: "Profile",
  };

  topbarContainer.innerHTML = `
        <header class="topbar">

            <h1 class="topbar-title">
                ${pageTitles[currentPage] || "TheCampus"}
            </h1>

            <div class="topbar-search">
                <span>⌕</span>
                <input
                    type="search"
                    placeholder="Search TheCampus..."
                    aria-label="Search TheCampus"
                >
            </div>

            
<div class="topbar-actions">

    <button
        class="topbar-theme"
        id="theme-toggle"
        type="button"
        aria-label="Switch theme"
        title="Switch theme"
    >
        ☼
    </button>

    <button
        class="topbar-notifications"
        aria-label="Notifications"
        type="button"
    >
        ♢
    </button>

    <div class="topbar-avatar">AM</div>

</div>


        </header>
    `;
}
