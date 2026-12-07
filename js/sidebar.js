const sidebarContainer = document.getElementById("sidebar-container");

if (sidebarContainer) {
  const currentPage = document.body.dataset.page || "feed";

  const navigationItems = [
    { name: "Feed", icon: "⌂", page: "feed", href: "index.html" },
    { name: "Chats", icon: "▤", page: "chats", href: "chats.html" },
    { name: "Search", icon: "⌕", page: "search", href: "#" },
    { name: "Friends", icon: "♧", page: "friends", href: "friends.html" },
    { name: "Communities", icon: "◉", page: "communities", href: "#" },
    { name: "Events", icon: "▦", page: "events", href: "#" },
    { name: "Notifications", icon: "♢", page: "notifications", href: "#" },
  ];

  sidebarContainer.innerHTML = `
        <aside class="sidebar">

            <div class="sidebar-brand">
                <div class="brand-logo">T</div>
                <span class="brand-name">TheCampus</span>
            </div>

            <div class="sidebar-university">
                <span>Cardiff University</span>
            </div>

            <p class="sidebar-label">MENU</p>

            <nav class="sidebar-nav">
                ${navigationItems
                  .map(
                    (item) => `
                    <a
                        href="${item.href}"
                        class="sidebar-link ${currentPage === item.page ? "active" : ""}"
                        ${currentPage === item.page ? 'aria-current="page"' : ""}
                    >
                        <span class="sidebar-icon">${item.icon}</span>
                        <span>${item.name}</span>
                    </a>
                `,
                  )
                  .join("")}
            </nav>

            <div class="sidebar-profile">
                <a href="profile.html" class="profile-link">
                    <div class="profile-avatar">AM</div>

                    <div class="profile-info">
                        <strong>Alex Morgan</strong>
                        <span>Computer Science</span>
                    </div>
                </a>
            </div>

        </aside>
    `;
}

