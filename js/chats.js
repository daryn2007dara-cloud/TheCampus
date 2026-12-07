const STORAGE_KEY = "thecampus_chats_v1";

const DEFAULT_CHATS = [
  {
    id: "chat-1",
    name: "Amina Kassymova",
    initials: "AK",
    type: "direct",
    subtitle: "Computer Science • Online",
    online: true,
    unread: 2,
    messages: [
      {
        id: "m1",
        sender: "them",
        senderName: "Amina Kassymova",
        text: "Hey! Are you going to the Algorithms seminar in Room 304 today?",
        time: "13:40",
      },
      {
        id: "m2",
        sender: "me",
        senderName: "Alex Morgan",
        text: "Yeah, heading there in 15 mins. Did you finish the lab sheet?",
        time: "13:42",
      },
      {
        id: "m3",
        sender: "them",
        senderName: "Amina Kassymova",
        text: "Almost! Just stuck on the last graph traversal question, let's compare notes before class.",
        time: "13:44",
      },
    ],
  },
  {
    id: "chat-2",
    name: "CS Year 2 — Study Hub",
    initials: "CS",
    type: "groups",
    subtitle: "48 members • 12 online",
    online: true,
    unread: 1,
    messages: [
      {
        id: "m4",
        sender: "them",
        senderName: "Daniyar S.",
        text: "Anyone has the Cisco Packet Tracer topology file from yesterday's lab?",
        time: "12:15",
      },
      {
        id: "m5",
        sender: "them",
        senderName: "Madina T.",
        text: "Just uploaded it to our shared drive folder!",
        time: "12:18",
      },
    ],
  },
  {
    id: "chat-3",
    name: "Timur Bekov",
    initials: "TB",
    type: "direct",
    subtitle: "Business Management • Last seen 20m ago",
    online: false,
    unread: 0,
    messages: [
      {
        id: "m6",
        sender: "me",
        senderName: "Alex Morgan",
        text: "Bro, are we still booking the student lounge for Friday's hackathon prep?",
        time: "Yesterday",
      },
      {
        id: "m7",
        sender: "them",
        senderName: "Timur Bekov",
        text: "Confirmed! Reserved from 16:00 to 19:00.",
        time: "Yesterday",
      },
    ],
  },
  {
    id: "chat-4",
    name: "Cardiff Gaming & Esports Club",
    initials: "CG",
    type: "groups",
    subtitle: "84 members • 19 online",
    online: true,
    unread: 0,
    messages: [
      {
        id: "m8",
        sender: "them",
        senderName: "Alikhan N.",
        text: "Registration for the weekend CS2 & Valorant inter-faculty cup closes tonight!",
        time: "10:05",
      },
    ],
  },
];

// State (starts on the folder list view: activeChatId = null)
let chats = loadChats();
let activeChatId = null;
let currentFilter = "all";
let searchQuery = "";

// Views
const listViewEl = document.getElementById("chats-list-view");
const windowViewEl = document.getElementById("chat-window-view");

// List DOM Elements
const conversationListEl = document.getElementById("conversation-list");
const searchInputEl = document.getElementById("chat-search-input");
const unreadTotalBadgeEl = document.getElementById("unread-total-badge");
const tabButtons = document.querySelectorAll(".chat-tab");

// Window DOM Elements
const backBtnEl = document.getElementById("chat-back-btn");
const clearChatBtn = document.getElementById("clear-chat-btn");
const activeAvatarEl = document.getElementById("active-chat-avatar");
const activeNameEl = document.getElementById("active-chat-name");
const activeMetaEl = document.getElementById("active-chat-meta");
const messagesAreaEl = document.getElementById("chat-messages-area");
const messagesInnerEl = document.getElementById("chat-messages-inner");
const chatFormEl = document.getElementById("chat-input-form");
const messageInputEl = document.getElementById("chat-message-input");

function loadChats() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : structuredClone(DEFAULT_CHATS);
  } catch {
    return structuredClone(DEFAULT_CHATS);
  }
}

function saveChats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

function getCurrentTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ==========================================
   NAVIGATION: FOLDER LIST <-> FULLSCREEN CHAT
========================================== */

function openChat(chatId) {
  const chat = chats.find((c) => c.id === chatId);
  if (!chat) return;

  activeChatId = chatId;

  if (chat.unread > 0) {
    chat.unread = 0;
    saveChats();
  }

  listViewEl.classList.add("hidden");
  windowViewEl.classList.remove("hidden");

  renderActiveChat();
  messageInputEl.focus();
}

function closeChat() {
  activeChatId = null;
  windowViewEl.classList.add("hidden");
  listViewEl.classList.remove("hidden");
  renderConversationList();
}

/* ==========================================
   RENDERING
========================================== */

function renderConversationList() {
  const filtered = chats.filter((chat) => {
    const matchesFilter =
      currentFilter === "all" || chat.type === currentFilter;
    const matchesSearch = chat.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalUnread = chats.reduce((sum, c) => sum + (c.unread || 0), 0);
  unreadTotalBadgeEl.textContent = `${totalUnread} unread`;
  unreadTotalBadgeEl.style.display = totalUnread > 0 ? "inline-block" : "none";

  if (filtered.length === 0) {
    conversationListEl.innerHTML = `
      <div class="chats-empty-state">
        No chats found matching your filter.
      </div>
    `;
    return;
  }

  conversationListEl.innerHTML = filtered
    .map((chat) => {
      const lastMsg = chat.messages[chat.messages.length - 1];
      const previewText = lastMsg
        ? `${lastMsg.sender === "me" ? "You: " : ""}${lastMsg.text}`
        : "No messages yet";
      const lastTime = lastMsg ? lastMsg.time : "";
      const typeLabel = chat.type === "groups" ? "Group" : "Direct";

      return `
        <div class="conversation-item" data-id="${chat.id}" role="button" tabindex="0">
          <div class="chat-avatar">
            <span>${escapeHTML(chat.initials)}</span>
            <span class="status-dot ${chat.online ? "online" : ""}"></span>
          </div>

          <div class="conversation-meta">
            <div class="conversation-top">
              <div class="conversation-name-wrap">
                <span class="conversation-name">${escapeHTML(chat.name)}</span>
                <span class="conversation-type-tag">${typeLabel}</span>
              </div>
              <span class="conversation-time">${escapeHTML(lastTime)}</span>
            </div>

            <div class="conversation-bottom">
              <span class="conversation-preview">${escapeHTML(previewText)}</span>
              <div class="conversation-right-indicators">
                ${
                  chat.unread > 0
                    ? `<span class="conversation-unread">${chat.unread}</span>`
                    : ""
                }
                <span class="conversation-chevron">›</span>
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderActiveChat() {
  const activeChat = chats.find((c) => c.id === activeChatId);
  if (!activeChat) return;

  activeAvatarEl.innerHTML = `
    <span>${escapeHTML(activeChat.initials)}</span>
    <span class="status-dot ${activeChat.online ? "online" : ""}"></span>
  `;
  activeNameEl.textContent = activeChat.name;
  activeMetaEl.textContent = activeChat.subtitle;

  const isGroup = activeChat.type === "groups";
  messagesInnerEl.innerHTML = `
    <div class="chat-day-divider">Today</div>
    ${activeChat.messages
      .map(
        (msg) => `
        <div class="message-row ${msg.sender === "me" ? "outgoing" : "incoming"}">
          ${
            isGroup && msg.sender !== "me"
              ? `<span class="message-sender-label">${escapeHTML(msg.senderName)}</span>`
              : ""
          }
          <div class="message-bubble">${escapeHTML(msg.text)}</div>
          <span class="message-time">${escapeHTML(msg.time)}</span>
        </div>
      `
      )
      .join("")}
  `;

  messagesAreaEl.scrollTop = messagesAreaEl.scrollHeight;
}

function sendMessage(text) {
  const trimmed = text.trim();
  if (!trimmed || !activeChatId) return;

  const activeChat = chats.find((c) => c.id === activeChatId);
  if (!activeChat) return;

  activeChat.messages.push({
    id: `m-${Date.now()}`,
    sender: "me",
    senderName: "Alex Morgan",
    text: trimmed,
    time: getCurrentTime(),
  });

  // Move active chat to top of list
  chats = [activeChat, ...chats.filter((c) => c.id !== activeChat.id)];
  saveChats();
  renderActiveChat();

  // Simulated reply
  setTimeout(() => {
    const replies = [
      "Sounds good! See you on campus.",
      "Got it, thanks for the update!",
      "Let's check in the library after lecture.",
      "Awesome, count me in!",
    ];
    const randomReply = replies[Math.floor(Math.random() * replies.length)];

    activeChat.messages.push({
      id: `m-${Date.now() + 1}`,
      sender: "them",
      senderName:
        activeChat.type === "groups" ? "Daniyar S." : activeChat.name,
      text: randomReply,
      time: getCurrentTime(),
    });

    if (activeChatId !== activeChat.id) {
      activeChat.unread = (activeChat.unread || 0) + 1;
      renderConversationList();
    } else {
      renderActiveChat();
    }

    saveChats();
  }, 900);
}

/* ==========================================
   EVENT LISTENERS
========================================== */

conversationListEl.addEventListener("click", (e) => {
  const item = e.target.closest(".conversation-item");
  if (!item) return;
  openChat(item.dataset.id);
});

conversationListEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    const item = e.target.closest(".conversation-item");
    if (!item) return;
    e.preventDefault();
    openChat(item.dataset.id);
  }
});

backBtnEl.addEventListener("click", closeChat);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && activeChatId) {
    closeChat();
  }
});

searchInputEl.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderConversationList();
});

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderConversationList();
  });
});

chatFormEl.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage(messageInputEl.value);
  messageInputEl.value = "";
});

clearChatBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  chats = structuredClone(DEFAULT_CHATS);
  if (activeChatId) {
    renderActiveChat();
  } else {
    renderConversationList();
  }
});

// Initial render starts on the folder list view
renderConversationList();