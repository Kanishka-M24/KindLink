
document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       ELEMENTS
    ===================================== */

    const requestsGrid = document.getElementById("requestsGrid");
    const emptyState = document.getElementById("emptyState");
    const pageMessage = document.getElementById("pageMessage");

    const totalRequests = document.getElementById("totalRequests");
    const pendingRequests = document.getElementById("pendingRequests");
    const acceptedRequests = document.getElementById("acceptedRequests");
    const rejectedRequests = document.getElementById("rejectedRequests");

    const filterButtons = document.querySelectorAll(".filter-btn");
    const searchInput = document.getElementById("requestSearch");

    const refreshBtn = document.getElementById("refreshBtn");
    const logoutBtn = document.getElementById("logoutBtn");


    /* =====================================
       CURRENT USER
    ===================================== */

    let currentUser = null;

    try {
        currentUser = JSON.parse(
            sessionStorage.getItem("kindlinkCurrentUser") || "null"
        );
    } catch (error) {
        console.error("Unable to read user session:", error);
    }

    if (!currentUser) {
        window.location.href = "login.html?next=incoming-requests.html";
        return;
    }


    /* =====================================
       STORAGE FUNCTIONS
    ===================================== */

    function getStorage(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch (error) {
            console.error(`Error reading ${key}:`, error);
            return [];
        }
    }

    function saveStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function getRequestStatus(request) {
        return (request.status || "pending").toLowerCase();
    }

    function getDonationForRequest(request, donations) {
        return donations.find(donation =>
            String(donation.id) === String(request.donationId)
        );
    }


    /* =====================================
       DONOR REQUESTS
    ===================================== */

    function getDonorRequests() {
        const requests = getStorage("kindlinkFoodRequests");
        const donations = getStorage("kindlinkDonations");

        return requests
            .map((request, index) => ({
                ...request,
                originalIndex: index,
                donation: getDonationForRequest(request, donations)
            }))
            .filter(request =>
                request.donation &&
                String(request.donation.donorId) === String(currentUser.id)
            );
    }


    /* =====================================
       FORMAT DATE
    ===================================== */

    function formatDate(value) {
        if (!value) return "Date not available";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Date not available";
        }

        return date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    }


    /* =====================================
       UPDATE STATISTICS
    ===================================== */

    function updateStatistics(requests) {
        totalRequests.textContent = requests.length;

        pendingRequests.textContent = requests.filter(request =>
            getRequestStatus(request) === "pending"
        ).length;

        acceptedRequests.textContent = requests.filter(request =>
            getRequestStatus(request) === "accepted"
        ).length;

        rejectedRequests.textContent = requests.filter(request =>
            getRequestStatus(request) === "rejected"
        ).length;
    }


    /* =====================================
       CREATE REQUEST CARD
    ===================================== */

    function createRequestCard(request) {
        const donation = request.donation;
        const status = getRequestStatus(request);

        const card = document.createElement("article");
        card.className = "request-card";

        // FOOD INFORMATION

        const top = document.createElement("div");
        top.className = "card-top";

        const foodInfo = document.createElement("div");

        const foodTitle = document.createElement("h3");
        foodTitle.className = "food-name";
        foodTitle.textContent = donation.foodName || "Food donation";

        const category = document.createElement("p");
        category.className = "food-category";
        category.textContent = donation.category || "Food";

        foodInfo.append(foodTitle, category);

        const badge = document.createElement("span");
        badge.className = `status-badge status-${status}`;
        badge.textContent = status;

        top.append(foodInfo, badge);
        card.appendChild(top);

        // DIVIDER

        const divider = document.createElement("div");
        divider.className = "card-divider";
        card.appendChild(divider);

        // NGO INFORMATION

        const heading = document.createElement("p");
        heading.className = "ngo-heading";
        heading.textContent = "REQUESTED BY";

        const ngoName = document.createElement("h4");
        ngoName.className = "ngo-name";
        ngoName.textContent =
            request.organizationName ||
            request.requesterName ||
            "NGO / Organization";

        card.append(heading, ngoName);

        // REQUEST DETAILS

        const details = document.createElement("div");
        details.className = "request-details";

        const detailItems = [
            ["Contact Person", request.requesterName || "Not provided"],
            ["Email", request.requesterEmail || "Not provided"],
            ["Phone", request.requesterPhone || "Not provided"],
            ["Quantity", donation.quantity || "Not specified"]
        ];

        detailItems.forEach(([label, value]) => {
            const item = document.createElement("div");
            item.className = "detail-item";

            const labelElement = document.createElement("span");
            labelElement.textContent = label;

            const valueElement = document.createElement("strong");
            valueElement.textContent = value;

            item.append(labelElement, valueElement);
            details.appendChild(item);
        });

        card.appendChild(details);

        // REQUEST DATE

        const date = document.createElement("p");
        date.className = "request-date";
        date.textContent =
            "Requested on: " + formatDate(request.createdAt);

        card.appendChild(date);


        // COLLECTION DETAILS FOR ACCEPTED REQUESTS

        if (status === "accepted") {
            const collection = request.collectionDetails ||
                donation.collectionDetails;

            const collectionBox = document.createElement("div");
            collectionBox.className = "collection-details";

            const collectionHeading = document.createElement("h4");
            collectionHeading.textContent = "Collection details";

            const address = document.createElement("p");
            address.textContent =
                "Pickup address: " +
                (collection?.pickupAddress || "Not provided");

            const instructions = document.createElement("p");
            instructions.textContent =
                "Instructions: " +
                (collection?.instructions || "No special instructions");

            const collectionStatus = document.createElement("p");
            collectionStatus.textContent =
                "Collection status: " +
                (request.collectionStatus || "pending");

            collectionBox.append(
                collectionHeading,
                address,
                instructions,
                collectionStatus
            );

            card.appendChild(collectionBox);
        }


        // ACTION BUTTONS

        if (status === "pending") {
            const actions = document.createElement("div");
            actions.className = "card-actions";

            const acceptButton = document.createElement("button");
            acceptButton.className = "accept-btn";
            acceptButton.textContent = "✓ Accept Request";

            acceptButton.addEventListener("click", () => {
                updateRequest(request.originalIndex, "accepted");
            });

            const rejectButton = document.createElement("button");
            rejectButton.className = "reject-btn";
            rejectButton.textContent = "✕ Reject";

            rejectButton.addEventListener("click", () => {
                updateRequest(request.originalIndex, "rejected");
            });

            actions.append(acceptButton, rejectButton);
            card.appendChild(actions);

        } else {
            const note = document.createElement("p");
            note.className = "decision-note";

            note.textContent = status === "accepted"
                ? "You accepted this food request."
                : "You rejected this food request.";

            card.appendChild(note);
        }

        return card;
    }


    /* =====================================
       ACCEPT OR REJECT REQUEST
    ===================================== */

    function updateRequest(requestIndex, newStatus) {
        const requests = getStorage("kindlinkFoodRequests");
        const donations = getStorage("kindlinkDonations");

        const request = requests[requestIndex];

        if (!request) {
            showMessage("Request could not be found.");
            return;
        }

        if (getRequestStatus(request) !== "pending") {
            showMessage("This request has already been processed.");
            renderRequests();
            return;
        }

        // FIND DONATION

        const donationIndex = donations.findIndex(donation =>
            String(donation.id) === String(request.donationId)
        );

        if (donationIndex === -1) {
            showMessage("The related food donation could not be found.");
            return;
        }

        const donation = donations[donationIndex];

        // DONOR OWNERSHIP CHECK

        if (String(donation.donorId) !== String(currentUser.id)) {
            showMessage("You cannot manage another donor's request.");
            return;
        }

        // ACCEPT REQUEST

        if (newStatus === "accepted") {

            if (donation.status !== "available") {
                showMessage("This donation is no longer available.");
                renderRequests();
                return;
            }

            if (
                donation.expiryTime &&
                new Date(donation.expiryTime).getTime() <= Date.now()
            ) {
                showMessage("This donation has expired.");
                renderRequests();
                return;
            }

            // PREVENT MULTIPLE ACCEPTED REQUESTS

            const alreadyAccepted = requests.some((otherRequest, index) =>
                index !== requestIndex &&
                String(otherRequest.donationId) === String(request.donationId) &&
                getRequestStatus(otherRequest) === "accepted"
            );

            if (alreadyAccepted) {
                showMessage("Another request has already been accepted.");
                renderRequests();
                return;
            }

            // ASK DONOR FOR COLLECTION DETAILS

            const existingAddress =
                donation.pickupAddress ||
                donation.address ||
                "";

            const pickupAddress = prompt(
                "Enter the exact food collection address:",
                existingAddress
            );

            if (pickupAddress === null || !pickupAddress.trim()) {
                showMessage("Acceptance cancelled. Pickup address is required.");
                return;
            }

            const instructions = prompt(
                "Enter collection instructions (optional):",
                donation.collectionDetails?.instructions || ""
            );

            if (instructions === null) {
                showMessage("Acceptance cancelled.");
                return;
            }

            const collectionDetails = {
                pickupAddress: pickupAddress.trim(),
                instructions: instructions.trim(),
                sharedAt: new Date().toISOString()
            };

            // UPDATE DONATION

            donation.status = "claimed";
            donation.claimedBy = request.requesterId;
            donation.claimedByName =
                request.organizationName ||
                request.requesterName;

            donation.claimedAt = new Date().toISOString();
            donation.collectionDetails = collectionDetails;

            // UPDATE REQUEST COLLECTION INFORMATION

            request.collectionStatus = "pending";
            request.collectionDetails = collectionDetails;
        }

        // UPDATE REQUEST STATUS

        request.status = newStatus;
        request.respondedAt = new Date().toISOString();

        // SAVE BOTH STORAGE RECORDS

        saveStorage("kindlinkFoodRequests", requests);
        saveStorage("kindlinkDonations", donations);

        showMessage(
            newStatus === "accepted"
                ? "Request accepted! Collection details have been shared."
                : "Food request rejected successfully!"
        );

        renderRequests();
    }


    /* =====================================
       SEARCH AND FILTER
    ===================================== */

    let activeFilter = "all";

    function renderRequests() {
        const allRequests = getDonorRequests();

        updateStatistics(allRequests);

        const searchTerm = searchInput.value.trim().toLowerCase();

        const filteredRequests = allRequests.filter(request => {
            const status = getRequestStatus(request);
            const donation = request.donation;

            const searchText = [
                donation.foodName,
                donation.category,
                request.organizationName,
                request.requesterName,
                request.requesterEmail
            ].join(" ").toLowerCase();

            const matchesFilter =
                activeFilter === "all" || status === activeFilter;

            const matchesSearch = searchText.includes(searchTerm);

            return matchesFilter && matchesSearch;
        });

        requestsGrid.innerHTML = "";

        emptyState.hidden = filteredRequests.length !== 0;

        filteredRequests.forEach(request => {
            requestsGrid.appendChild(createRequestCard(request));
        });
    }


    /* =====================================
       FILTER BUTTON EVENTS
    ===================================== */

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(item =>
                item.classList.remove("active")
            );

            button.classList.add("active");
            activeFilter = button.dataset.filter;

            renderRequests();
        });
    });


    /* =====================================
       SEARCH EVENT
    ===================================== */

    searchInput.addEventListener("input", renderRequests);


    /* =====================================
       REFRESH
    ===================================== */

    refreshBtn.addEventListener("click", () => {
        renderRequests();
        showMessage("Requests refreshed.");
    });


    /* =====================================
       LOGOUT
    ===================================== */

    logoutBtn.addEventListener("click", () => {
        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (confirmLogout) {
            sessionStorage.removeItem("kindlinkCurrentUser");
            window.location.href = "login.html";
        }
    });


    /* =====================================
       MESSAGE
    ===================================== */

    function showMessage(message) {
        pageMessage.textContent = message;

        setTimeout(() => {
            pageMessage.textContent = "";
        }, 3500);
    }


    /* =====================================
       INITIAL LOAD
    ===================================== */

    renderRequests();

});
