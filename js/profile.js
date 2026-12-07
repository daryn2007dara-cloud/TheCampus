
// ========================================
// INCAMPUS — PROFILE PAGE
// ========================================

// PROFILE TABS

const profileTabs = document.querySelectorAll(".profile-tab");

const tabContents = document.querySelectorAll(".profile-tab-content");

profileTabs.forEach((tab) => {

    tab.addEventListener("click", () => {

        // Remove active class from all tabs
        profileTabs.forEach((item) => {
            item.classList.remove("active");
        });

        // Hide all tab contents
        tabContents.forEach((content) => {
            content.classList.remove("active");
        });

        // Activate selected tab
        tab.classList.add("active");

        const selectedContent = document.getElementById(
            tab.dataset.tab
        );

        if (selectedContent) {
            selectedContent.classList.add("active");
        }

    });

});


// ========================================
// EDIT PROFILE FUNCTIONALITY
// ========================================

const editButton = document.getElementById("edit-profile-btn");
const modal = document.getElementById("profile-modal");
const closeButton = document.getElementById("close-modal-btn");
const cancelButton = document.getElementById("cancel-edit-btn");
const editForm = document.getElementById("edit-profile-form");

const profileName = document.getElementById("profile-name");

const nameInput = document.getElementById("edit-name");
const courseInput = document.getElementById("edit-course");
const yearInput = document.getElementById("edit-year");
const locationInput = document.getElementById("edit-location");
const bioInput = document.getElementById("edit-bio");

function openProfileModal() {
    nameInput.value = profileName.textContent;

    modal.classList.add("show");
}

function closeProfileModal() {
    modal.classList.remove("show");
}

editButton.addEventListener("click", openProfileModal);

closeButton.addEventListener("click", closeProfileModal);

cancelButton.addEventListener("click", closeProfileModal);

editForm.addEventListener("submit", function(event) {
    event.preventDefault();

    profileName.textContent = nameInput.value.trim();

    document.querySelector(".profile-bio").textContent =
        bioInput.value.trim();

    document.querySelector(".profile-location").textContent =
        locationInput.value.trim();

    document.querySelector(".profile-tags span").textContent =
        courseInput.value.trim();

    document.querySelectorAll(".profile-tags span")[1].textContent =
        yearInput.value;

    closeProfileModal();

    alert("Profile updated successfully!");
});

// ========================================
// PROFILE LOCAL STORAGE
// ========================================

const STORAGE_KEY = "incampus_profile";

const courseElement = document.querySelector(
    ".profile-tags span"
);

const yearElement = document.querySelectorAll(
    ".profile-tags span"
)[1];

const bioElement = document.querySelector(".profile-bio");
const locationElement = document.querySelector(".profile-location");

function saveProfile() {

    const profileData = {
        name: profileName.textContent,
        course: courseElement.textContent,
        year: yearElement.textContent,
        location: locationElement.textContent,
        bio: bioElement.textContent
    };

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(profileData)
    );
}

function loadProfile() {

    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) return;

    const profileData = JSON.parse(savedData);

    profileName.textContent = profileData.name;
    courseElement.textContent = profileData.course;
    yearElement.textContent = profileData.year;
    locationElement.textContent = profileData.location;
    bioElement.textContent = profileData.bio;
}

// Load saved information when page opens
loadProfile();

// Save information when the form is submitted
editForm.addEventListener("submit", function() {
    saveProfile();
});

// ========================================
// PROFILE PICTURE UPLOAD
// ========================================

const pictureInput = document.getElementById("profile-picture-input");
const profileImage = document.getElementById("profile-image");
const imagePreview = document.getElementById("image-preview");
const previewContainer = document.querySelector(".image-preview");
const avatarContainer = document.getElementById("profile-avatar");

let selectedProfileImage = null;

pictureInput.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        pictureInput.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Image must be smaller than 2 MB.");
        pictureInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {

        selectedProfileImage = e.target.result;

        imagePreview.src = selectedProfileImage;

        previewContainer.classList.add("visible");

    };

    reader.readAsDataURL(file);

});

function updateProfilePicture(image) {

    if (!image) return;

    profileImage.src = image;
    avatarContainer.classList.add("has-image");

}

// Save selected picture with profile data
const previousSaveProfile = saveProfile;

saveProfile = function() {

    previousSaveProfile();

    if (selectedProfileImage) {

        localStorage.setItem(
            "incampus_profile_picture",
            selectedProfileImage
        );

    }

};

// Load saved profile picture
function loadProfilePicture() {

    const savedImage = localStorage.getItem(
        "incampus_profile_picture"
    );

    if (savedImage) {
        updateProfilePicture(savedImage);
    }

}

loadProfilePicture();

// Apply selected picture after saving
editForm.addEventListener("submit", function() {

    if (selectedProfileImage) {

        updateProfilePicture(selectedProfileImage);

        selectedProfileImage = null;

        previewContainer.classList.remove("visible");

    }

});

// ========================================
// LIKES AND COMMENTS
// ========================================

const POST_STORAGE_KEY = "incampus_profile_posts";

function getPostData() {
    try {
        return JSON.parse(
            localStorage.getItem(POST_STORAGE_KEY)
        ) || {};
    } catch {
        return {};
    }
}

function savePostData(data) {
    localStorage.setItem(
        POST_STORAGE_KEY,
        JSON.stringify(data)
    );
}

document.querySelectorAll(".profile-post").forEach(post => {

    const postId = post.dataset.postId;
    const likeButton = post.querySelector(".like-btn");
    const likeCount = post.querySelector(".like-count");
    const commentButton = post.querySelector(".comment-toggle-btn");
    const commentCount = post.querySelector(".comment-count");
    const commentsSection = post.querySelector(".comments-section");
    const commentsList = post.querySelector(".comments-list");
    const commentForm = post.querySelector(".comment-form");
    const commentInput = post.querySelector(".comment-input");

    const data = getPostData();

    if (!data[postId]) {
        data[postId] = {
            likes: 24,
            liked: false,
            comments: [
                {
                    name: "Emily Carter",
                    text: "Congratulations! Keep it up!"
                },
                {
                    name: "Oliver Davies",
                    text: "Python is a great language to start with."
                }
            ]
        };

        savePostData(data);
    }

    function renderPost() {

        const currentData = getPostData()[postId];

        likeCount.textContent = currentData.likes;

        likeButton.classList.toggle(
            "liked",
            currentData.liked
        );

        likeButton.querySelector(".like-icon").textContent =
            currentData.liked ? "♥" : "♡";

        commentCount.textContent =
            currentData.comments.length;

        commentsList.innerHTML = "";

        currentData.comments.forEach(comment => {

            const item = document.createElement("div");
            item.className = "comment-item";

            const author = document.createElement("strong");
            author.textContent = comment.name;

            const text = document.createElement("p");
            text.textContent = comment.text;

            item.append(author, text);
            commentsList.appendChild(item);

        });

    }

    // Like / Unlike

    likeButton.addEventListener("click", () => {

        const currentData = getPostData()[postId];

        currentData.liked = !currentData.liked;

        currentData.likes += currentData.liked ? 1 : -1;

        const allData = getPostData();
        allData[postId] = currentData;

        savePostData(allData);

        renderPost();

    });

    // Open / Close comments

    commentButton.addEventListener("click", () => {

        commentsSection.classList.toggle("open");

    });

    // Add comment

    commentForm.addEventListener("submit", event => {

        event.preventDefault();

        const text = commentInput.value.trim();

        if (!text) return;

        const allData = getPostData();

        allData[postId].comments.push({
            name: profileName.textContent,
            text: text
        });

        savePostData(allData);

        commentInput.value = "";

        renderPost();

        commentsSection.classList.add("open");

    });

    renderPost();

});

