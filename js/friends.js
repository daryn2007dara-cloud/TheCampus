const FRIENDS_STORAGE_KEY = "thecampus_friends_v1";

const INITIAL_FRIENDS_DATA = {
  friends: [
    {
      id: "f1",
      name: "Amina Kassymova",
      initials: "AK",
      major: "Computer Science • Year 2",
      online: true,
      bio: "Working on algorithms and backend systems. Always down for coffee between lectures.",
      interests: ["Algorithms", "Python", "Hackathons"],
    },
    {
      id: "f2",
      name: "Timur Bekov",
      initials: "TB",
      major: "Business Management • Year 2",
      online: false,
      bio: "Organizing startup pitch nights and student lounge study sessions.",
      interests: ["Startups", "Finance", "Chess"],
    },
    {
      id: "f3",
      name: "Daniyar Suleimenov",
      initials: "DS",
      major: "Computer Science • Year 2",
      online: true,
      bio: "Cisco networking labs, Linux servers, and late-night CTF challenges.",
      interests: ["Cybersecurity", "Networking", "Linux"],
    },
    {
      id: "f4",
      name: "Madina Tolegenova",
      initials: "MT",
      major: "Software Engineering • Year 3",
      online: false,
      bio: "UI/UX designer and frontend developer helping build campus tools.",
      interests: ["UI/UX", "React", "Design"],
    },
  ],
  requests: [
    {
      id: "r1",
      name: "Alikhan Nurpeisov",
      initials: "AN",
      major: "Computer Science • Year 1",
      online: true,
      bio: "Captain of the Cardiff Esports roster. Looking for teammates for the weekend cup.",
      interests: ["Esports", "C++", "Gaming"],
    },
    {
      id: "r2",
      name: "Sofiya Kim",
      initials: "SK",
      major: "International Relations • Year 2",
      online: true,
      bio: "Debate club coordinator and Welcome Week volunteer.",
      interests: ["Debate", "Events", "Volunteering"],
    },
  ],
  discover: [
    {
      id: "d1",
      name: "Nurlan Akhmetov",
      initials: "NA",
      major: "Data Science • Year 2",
      online: true,
      bio: "Building ML models and looking for study partners for Discrete Math.",
      interests: ["Machine Learning", "Math", "Data"],
      requested: false,
    },
    {
      id: "d2",
      name: "Aigerim Satpayeva",
      initials: "AS",
      major: "Computer Science • Year 3",
      online: false,
      bio: "Peer mentor for first-year programming modules.",
      interests: ["Mentoring", "Java", "Web Dev"],
      requested: false,
    },
    {
      id: "d3",
      name: "Dias Omarov",
      initials: "DO",
      major: "Business & Economics • Year 1",
      online: true,
      bio: "New to Cardiff campus! Interested in football club and tech societies.",
      interests: ["Football", "Economics", "Music"],
      requested: false,
    },
  ],
};

let friendsState = loadFriendsState();
let activeTab = "all";
let searchQuery = "";

const gridEl = document.getElementById("friends-grid");
const searchInputEl = document.getElementById("friends-search-input");
const tabButtons = document.querySelectorAll(".friends-tab");

function loadFriendsState() {
  try {
    const saved = localStorage.getItem(FRIENDS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : structuredClone(INITIAL_FRIENDS_DATA);
  } catch {
    return structuredClone(INITIAL_FRIENDS_DATA);
  }
}

function saveFriendsState() {
  localStorage.setItem(FRIENDS_STORAGE_KEY, JSON.stringify(friendsState));
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function updateCounters() {
  const totalFriends = friendsState.friends.length;
  const onlineFriends = friendsState.friends.filter((f) => f.online).length;
  const totalRequests = friendsState.requests.length;

  document.getElementById("friends-count").textContent = totalFriends;
  document.getElementById("requests-count").textContent = totalRequests;
  document.getElementById("tab-all-count").textContent = totalFriends;
  document.getElementById("tab-online-count").textContent = onlineFriends;
  document.getElementById("tab-requests-count").textContent = totalRequests;
}

function renderFriends() {
  updateCounters();

  let list = [];
  if (activeTab === "all") {
    list = friendsState.friends;
  } else if (activeTab === "online") {
    list = friendsState.friends.filter((f) => f.online);
  } else if (activeTab === "requests") {
    list = friendsState.requests;
  } else if (activeTab === "discover") {
    list = friendsState.discover;
  }

  const q = searchQuery.toLowerCase().trim();
  if (q) {
    list = list.filter(
      (person) =>
        person.name.toLowerCase().includes(q) ||
        person.major.toLowerCase().includes(q) ||
        person.interests.some((tag) => tag.toLowerCase().includes(q))
    );
  }

  if (list.length === 0) {
    gridEl.innerHTML = `
      <div class="friends-empty">
        No students found in this section.
      </div>
    `;
    return;
  }

  gridEl.innerHTML = list
    .map((person) => {
      let actionButtons = "";

      if (activeTab === "all" || activeTab === "online") {
        actionButtons = `
          <a href="chats.html" class="friend-btn friend-btn-primary">Message</a>
          <button type="button" class="friend-btn friend-btn-danger" data-action="remove" data-id="${person.id}" title="Remove friend">✕</button>
        `;
      } else if (activeTab === "requests") {
        actionButtons = `
          <button type="button" class="friend-btn friend-btn-primary" data-action="accept" data-id="${person.id}">Accept</button>
          <button type="button" class="friend-btn friend-btn-secondary" data-action="decline" data-id="${person.id}">Decline</button>
        `;
      } else if (activeTab === "discover") {
        actionButtons = person.requested
          ? `<button type="button" class="friend-btn friend-btn-secondary" data-action="cancel-request" data-id="${person.id}">Request Sent ✓</button>`
          : `<button type="button" class="friend-btn friend-btn-primary" data-action="add" data-id="${person.id}">+ Add Friend</button>`;
      }

      return `
        <article class="friend-card">
          <div>
            <div class="friend-card-top">
              <div class="friend-avatar">
                <span>${escapeHTML(person.initials)}</span>
                <span class="friend-status-dot ${person.online ? "online" : ""}"></span>
              </div>
              <div class="friend-info">
                <h3>${escapeHTML(person.name)}</h3>
                <p class="friend-major">${escapeHTML(person.major)}</p>
              </div>
            </div>

            <p class="friend-bio">${escapeHTML(person.bio)}</p>

            <div class="friend-tags">
              ${person.interests
                .map((tag) => `<span class="friend-tag">${escapeHTML(tag)}</span>`)
                .join("")}
            </div>
          </div>

          <div class="friend-actions">
            ${actionButtons}
          </div>
        </article>
      `;
    })
    .join("");
}

// Handle button clicks inside cards
gridEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === "accept") {
    const req = friendsState.requests.find((r) => r.id === id);
    if (req) {
      friendsState.requests = friendsState.requests.filter((r) => r.id !== id);
      friendsState.friends.unshift(req);
    }
  } else if (action === "decline") {
    friendsState.requests = friendsState.requests.filter((r) => r.id !== id);
  } else if (action === "remove") {
    friendsState.friends = friendsState.friends.filter((f) => f.id !== id);
  } else if (action === "add") {
    const target = friendsState.discover.find((d) => d.id === id);
    if (target) target.requested = true;
  } else if (action === "cancel-request") {
    const target = friendsState.discover.find((d) => d.id === id);
    if (target) target.requested = false;
  }

  saveFriendsState();
  renderFriends();
});

// Tab switching
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeTab = btn.dataset.tab;
    renderFriends();
  });
});

// Live search
searchInputEl.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderFriends();
});

renderFriends();