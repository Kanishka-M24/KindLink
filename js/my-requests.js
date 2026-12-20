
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

    function saveStoredArray(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    let allRequests = getStoredArray("kindlinkFoodRequests");
    let allDonations = getStoredArray("kindlinkDonations");

    let activeFilter = "all";


    // =====================================
    // DATE FORMAT
    // =====================================

    function formatDate(dateValue) {
        if (!dateValue) return "Date unavailable";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        return date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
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
        return allRequests.filter(request =>
            String(request.requesterId) === String(currentUser.id)
        );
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
        return allDonations.find(donation =>
            String(donation.id) === String(request.donationId)
        );
    }


    // =====================================
    // CONFIRM FOOD COLLECTION
    // =====================================

    function confirmFoodCollection(requestId) {

        const requests = getStoredArray("kindlinkFoodRequests");
        const donations = getStoredArray("kindlinkDonations");

        const requestIndex = requests.findIndex(request =>
            String(request.id) === String(requestId) &&
            String(request.requesterId) === String(currentUser.id)
        );

        if (requestIndex === -1) {
            showMessage("Request could not be found.");
            return;
        }

        const request = requests[requestIndex];

        if (request.status !== "accepted") {
            showMessage("Only accepted requests can be completed.");
            return;
        }

        if (request.collectionStatus === "completed") {
            showMessage("Food collection is already completed.");
            displayRequests();
            return;
        }

        const donationIndex = donations.findIndex(donation =>
            String(donation.id) === String(request.donationId)
        );

        if (donationIndex === -1) {
            showMessage("Related food donation could not be found.");
            return;
        }

        const donation = donations[donationIndex];

        // VERIFY THE DONATION BELONGS TO THIS REQUEST

        if (
            donation.status !== "claimed" ||
            String(donation.claimedBy) !== String(currentUser.id)
        ) {
            showMessage("This donation is not assigned to your account.");
            return;
        }

        const confirmCollection = confirm(
            "Have you successfully collected this food donation?"
        );

        if (!confirmCollection) {
            return;
        }

        // UPDATE REQUEST

        request.collectionStatus = "completed";
        request.collectionCompletedAt = new Date().toISOString();

        // UPDATE DONATION

        donation.status = "completed";
        donation.completedAt = new Date().toISOString();

        // SAVE

        saveStoredArray("kindlinkFoodRequests", requests);
        saveStoredArray("kindlinkDonations", donations);

        showMessage("Food collection confirmed successfully!");

        displayRequests();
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

        const collectionStatus =
            request.collectionStatus || "pending";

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


        // COLLECTION DETAILS

        if (status === "accepted") {

            const collection =
                request.collectionDetails ||
                donation?.collectionDetails ||
                {};

            const collectionBox = document.createElement("div");
            collectionBox.className = "collection-details";

            const heading = document.createElement("h4");
            heading.textContent = "Food collection details";

            const address = document.createElement("p");
            address.textContent =
                "Pickup address: " +
                (collection.pickupAddress || "Not provided");

            const instructions = document.createElement("p");
            instructions.textContent =
                "Instructions: " +
                (collection.instructions || "No special instructions");

            const collectionStatusText = document.createElement("p");
            collectionStatusText.textContent =
                "Collection status: " + collectionStatus;

            collectionBox.append(
                heading,
                address,
                instructions,
                collectionStatusText
            );

            card.appendChild(collectionBox);


            // CONFIRM COLLECTION BUTTON

            if (
                collectionStatus !== "completed" &&
                donation?.status === "claimed"
            ) {

                const collectButton = document.createElement("button");

                collectButton.className = "accept-btn";
                collectButton.textContent = "✓ Confirm Food Collected";

                collectButton.addEventListener("click", () => {
                    confirmFoodCollection(request.id);
                });

                card.appendChild(collectButton);

            } else if (collectionStatus === "completed") {

                const completedNote = document.createElement("p");

                completedNote.className = "decision-note";
                completedNote.textContent =
                    "✓ Food collection completed on " +
                    formatDate(request.collectionCompletedAt);

                card.appendChild(completedNote);
            }
        }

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
            requestsGrid.appendChild(createRequestCard(request));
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

        if (!confirmLogout) return;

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
    // MESSAGE
    // =====================================

    function showMessage(message) {

        pageMessage.textContent = message;

        setTimeout(() => {
            pageMessage.textContent = "";
        }, 3500);
    }


    // =====================================
    // INITIAL LOAD
    // =====================================

    displayRequests();

});
