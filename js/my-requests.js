
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // ELEMENTS
    // =====================================

    const requestsGrid = document.getElementById("requestsGrid");
    const emptyState = document.getElementById("emptyState");
    const pageMessage = document.getElementById("pageMessage");

    const totalRequests = document.getElementById("totalRequests");
    const pendingRequests = document.getElementById("pendingRequests");
    const acceptedRequests = document.getElementById("acceptedRequests");
    const rejectedRequests = document.getElementById("rejectedRequests");

    const searchInput = document.getElementById("requestSearch");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const logoutBtn = document.getElementById("logoutBtn");


    // =====================================
    // CURRENT USER
    // =====================================

    let currentUser;

    try {
        currentUser = JSON.parse(
            sessionStorage.getItem("kindlinkCurrentUser")
        );
    } catch (error) {
        currentUser = null;
    }

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }


    // =====================================
    // STORAGE
    // =====================================

    function getStoredArray(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error(`Unable to read ${key}:`, error);
            return [];
        }
    }

    let allRequests = getStoredArray("kindlinkFoodRequests");
    let allDonations = getStoredArray("kindlinkDonations");

    let activeFilter = "all";


    // =====================================
    // DATE FORMAT
    // =====================================

    function formatDate(dateValue) {

        if (!dateValue) {
            return "Date unavailable";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }


    // =====================================
    // SAFE HTML
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[character];
        });

    }


    // =====================================
    // GET NGO REQUESTS
    // =====================================

    function getMyRequests() {

        return allRequests.filter(request => {

            return String(request.requesterId) === String(currentUser.id);

        });

    }


    // =====================================
    // UPDATE STATISTICS
    // =====================================

    function updateStatistics(requests) {

        totalRequests.textContent = requests.length;

        pendingRequests.textContent = requests.filter(
            request => request.status === "pending"
        ).length;

        acceptedRequests.textContent = requests.filter(
            request => request.status === "accepted"
        ).length;

        rejectedRequests.textContent = requests.filter(
            request => request.status === "rejected"
        ).length;

    }


    // =====================================
    // GET DONATION DETAILS
    // =====================================

    function getDonation(request) {

        return allDonations.find(donation => {

            return String(donation.id) === String(request.donationId);

        });

    }


    // =====================================
    // CREATE REQUEST CARD
    // =====================================

    function createRequestCard(request) {

        const donation = getDonation(request);

        const foodName =
            donation?.foodName ||
            request.foodName ||
            "Food donation";

        const category =
            donation?.category ||
            request.category ||
            "Food";

        const quantity =
            donation?.quantity ||
            request.quantity ||
            "Not specified";

        const donorName =
            donation?.donorName ||
            request.donorName ||
            "Donor";

        const status = ["pending", "accepted", "rejected"].includes(
            request.status
        ) ? request.status : "pending";

        const requestDate = formatDate(
            request.createdAt || request.appliedAt
        );

        const card = document.createElement("article");

        card.className = "request-card";

        card.innerHTML = `

            <div class="request-card-top">

                <div>
                    <h3>${escapeHTML(foodName)}</h3>

                    <span class="request-category">
                        ${escapeHTML(category)}
                    </span>
                </div>

                <span class="request-status ${status}">
                    ${escapeHTML(status)}
                </span>

            </div>


            <div class="request-details">

                <div class="detail-item">
                    <span>Donor</span>
                    <strong>${escapeHTML(donorName)}</strong>
                </div>

                <div class="detail-item">
                    <span>Quantity</span>
                    <strong>${escapeHTML(quantity)}</strong>
                </div>

                <div class="detail-item">
                    <span>Request status</span>
                    <strong>${escapeHTML(status)}</strong>
                </div>

                <div class="detail-item">
                    <span>Food availability</span>
                    <strong>${escapeHTML(donation?.status || "Unknown")}</strong>
                </div>

            </div>


            <p class="request-date">
                Requested on ${escapeHTML(requestDate)}
            </p>

        `;

        return card;

    }


    // =====================================
    // DISPLAY REQUESTS
    // =====================================

    function displayRequests() {

        allRequests = getStoredArray("kindlinkFoodRequests");
        allDonations = getStoredArray("kindlinkDonations");

        const myRequests = getMyRequests();

        updateStatistics(myRequests);

        const searchText = searchInput.value.trim().toLowerCase();

        const filteredRequests = myRequests.filter(request => {

            const donation = getDonation(request);

            const status = request.status || "pending";

            const foodName =
                donation?.foodName ||
                request.foodName ||
                "";

            const donorName =
                donation?.donorName ||
                request.donorName ||
                "";

            const matchesFilter =
                activeFilter === "all" || status === activeFilter;

            const matchesSearch =
                foodName.toLowerCase().includes(searchText) ||
                donorName.toLowerCase().includes(searchText);

            return matchesFilter && matchesSearch;

        });


        requestsGrid.innerHTML = "";

        if (filteredRequests.length === 0) {

            emptyState.hidden = false;

            if (myRequests.length === 0) {
                emptyState.querySelector("h3").textContent =
                    "No food requests yet";

                emptyState.querySelector("p").textContent =
                    "You haven't requested any food donations yet. Explore available food and send your first request.";
            } else {
                emptyState.querySelector("h3").textContent =
                    "No matching requests";

                emptyState.querySelector("p").textContent =
                    "Try another search term or status filter.";
            }

            return;

        }

        emptyState.hidden = true;

        filteredRequests.forEach(request => {

            requestsGrid.appendChild(
                createRequestCard(request)
            );

        });

    }


    // =====================================
    // FILTER BUTTONS
    // =====================================

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            activeFilter = button.dataset.filter;

            displayRequests();

        });

    });


    // =====================================
    // SEARCH
    // =====================================

    searchInput.addEventListener("input", displayRequests);


    // =====================================
    // LOGOUT
    // =====================================

    logoutBtn.addEventListener("click", () => {

        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmLogout) {
            return;
        }

        sessionStorage.removeItem("kindlinkCurrentUser");

        window.location.href = "login.html";

    });


    // =====================================
    // REFRESH WHEN STORAGE CHANGES
    // =====================================

    window.addEventListener("storage", event => {

        if (
            event.key === "kindlinkFoodRequests" ||
            event.key === "kindlinkDonations"
        ) {
            displayRequests();
        }

    });


    // =====================================
    // INITIAL LOAD
    // =====================================

    displayRequests();

});
