
document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       ELEMENTS AND STORAGE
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

    const currentUser = JSON.parse(
        sessionStorage.getItem("kindlinkCurrentUser") || "null"
    );

    if (!currentUser) {
        window.location.href = "login.html?next=incoming-requests.html";
        return;
    }

    if (currentUser.role !== "individual" && currentUser.role !== "ngo") {
        requestsGrid.innerHTML = "";
        emptyState.hidden = false;
        pageMessage.textContent = "Your account cannot access donor requests.";
        return;
    }

    let activeFilter = "all";


    /* =====================================
       STORAGE HELPERS
    ===================================== */

    function getStorage(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch (error) {
            console.error(`Could not read ${key}:`, error);
            return [];
        }
    }

    function saveStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function getDonationId(request) {
        return String(
            request.donationId ??
            request.foodDonationId ??
            request.foodId ??
            ""
        );
    }

    function getRequestStatus(request) {
        return String(request.status || "pending").toLowerCase();
    }

    function getRequestDonorId(request) {
        return String(
            request.donorId ??
            request.donation?.donorId ??
            ""
        );
    }

    function getRequestNGOName(request) {
        return (
            request.organizationName ||
            request.ngoName ||
            request.organization?.name ||
            request.ngo?.name ||
            request.requesterName ||
            "NGO / Organization"
        );
    }

    function getRequestDate(request) {
        const date = request.requestedAt || request.appliedAt ||
            request.createdAt || request.requestDate;

        if (!date) return "Date not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date not available";
        }

        return parsedDate.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    }

    function getDonation(request, donations) {
        const id = getDonationId(request);

        return donations.find(donation =>
            String(donation.id) === id
        );
    }


    /* =====================================
       GET DONOR REQUESTS
    ===================================== */

    function getDonorRequests() {

        const requests = getStorage("kindlinkFoodRequests");
        const donations = getStorage("kindlinkDonations");

        return requests
            .map((request, index) => ({
                ...request,
                originalIndex: index,
                donation: getDonation(request, donations)
            }))
            .filter(request => {

                const donation = request.donation;

                if (donation) {
                    return String(donation.donorId) === String(currentUser.id);
                }

                return getRequestDonorId(request) === String(currentUser.id);

            });

    }


    /* =====================================
       UPDATE STATISTICS
    ===================================== */

    function updateStatistics(requests) {

        totalRequests.textContent = requests.length;

        pendingRequests.textContent = requests.filter(
            request => getRequestStatus(request) === "pending"
        ).length;

        acceptedRequests.textContent = requests.filter(
            request => getRequestStatus(request) === "accepted"
        ).length;

        rejectedRequests.textContent = requests.filter(
            request => getRequestStatus(request) === "rejected"
        ).length;

    }


    /* =====================================
       CREATE REQUEST CARD
    ===================================== */

    function createRequestCard(request) {

        const donation = request.donation || {};

        const status = getRequestStatus(request);

        const foodName =
            donation.foodName ||
            donation.foodTitle ||
            donation.title ||
            request.foodName ||
            "Food donation";

        const category =
            donation.category ||
            request.category ||
            "Food";

        const quantity =
            donation.quantity ||
            request.quantity ||
            "Not specified";

        const ngoName = getRequestNGOName(request);

        const ngoEmail =
            request.organizationEmail ||
            request.ngoEmail ||
            request.requesterEmail ||
            request.email ||
            "Not provided";

        const ngoPhone =
            request.organizationPhone ||
            request.ngoPhone ||
            request.requesterPhone ||
            request.phone ||
            "Not provided";

        const card = document.createElement("article");
        card.className = "request-card";

        const top = document.createElement("div");
        top.className = "card-top";

        const foodInfo = document.createElement("div");

        const foodTitle = document.createElement("h3");
        foodTitle.className = "food-name";
        foodTitle.textContent = foodName;

        const foodCategory = document.createElement("p");
        foodCategory.className = "food-category";
        foodCategory.textContent = category;

        foodInfo.append(foodTitle, foodCategory);

        const badge = document.createElement("span");
        badge.className = `status-badge status-${status}`;
        badge.textContent = status;

        top.append(foodInfo, badge);
        card.appendChild(top);


        const divider = document.createElement("div");
        divider.className = "card-divider";
        card.appendChild(divider);


        const ngoHeading = document.createElement("p");
        ngoHeading.className = "ngo-heading";
        ngoHeading.textContent = "REQUESTED BY";

        const ngoTitle = document.createElement("h4");
        ngoTitle.className = "ngo-name";
        ngoTitle.textContent = ngoName;

        card.append(ngoHeading, ngoTitle);


        const details = document.createElement("div");
        details.className = "request-details";

        const detailValues = [
            ["Quantity", quantity],
            ["Email", ngoEmail],
            ["Phone", ngoPhone],
            ["Requested on", getRequestDate(request)]
        ];

        detailValues.forEach(([label, value]) => {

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
                ? "You accepted this request."
                : "You rejected this request.";

            card.appendChild(note);

        }

        return card;

    }


    /* =====================================
       ACCEPT / REJECT REQUEST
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
            return;
        }

        const donationId = getDonationId(request);

        const donationIndex = donations.findIndex(donation =>
            String(donation.id) === donationId
        );

        if (donationIndex === -1) {
            showMessage("The related donation could not be found.");
            return;
        }

        const donation = donations[donationIndex];

        if (String(donation.donorId) !== String(currentUser.id)) {
            showMessage("You cannot manage another donor's request.");
            return;
        }

        if (newStatus === "accepted") {

            if (donation.status !== "available") {
                showMessage("This donation is no longer available.");
                renderRequests();
                return;
            }

            const anotherAcceptedRequest = requests.some((otherRequest, index) => {
                return index !== requestIndex &&
                    getDonationId(otherRequest) === donationId &&
                    getRequestStatus(otherRequest) === "accepted";
            });

            if (anotherAcceptedRequest) {
                showMessage("Another request has already been accepted.");
                return;
            }

            donation.status = "claimed";
            donation.claimedBy =
                request.ngoId ||
                request.organizationId ||
                request.requesterId ||
                request.userId ||
                null;

            donation.claimedAt = new Date().toISOString();

        }

        request.status = newStatus;
        request.respondedAt = new Date().toISOString();

        saveStorage("kindlinkFoodRequests", requests);
        saveStorage("kindlinkDonations", donations);

        showMessage(
            newStatus === "accepted"
                ? "Request accepted successfully."
                : "Request rejected successfully."
        );

        renderRequests();

    }


    /* =====================================
       FILTER AND SEARCH
    ===================================== */

    function renderRequests() {

        const allRequests = getDonorRequests();

        updateStatistics(allRequests);

        const searchTerm = searchInput.value.trim().toLowerCase();

        const filteredRequests = allRequests.filter(request => {

            const status = getRequestStatus(request);

            const donation = request.donation || {};

            const foodName =
                donation.foodName ||
                donation.foodTitle ||
                donation.title ||
                request.foodName ||
                "";

            const searchText = [
                foodName,
                getRequestNGOName(request),
                donation.category,
                request.category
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
       FILTER BUTTONS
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


    searchInput.addEventListener("input", renderRequests);

    refreshBtn.addEventListener("click", () => {
        renderRequests();
        showMessage("Requests refreshed.");
    });


    /* =====================================
       LOGOUT
    ===================================== */

    logoutBtn.addEventListener("click", () => {

        const confirmLogout = confirm("Are you sure you want to logout?");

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

        window.setTimeout(() => {
            pageMessage.textContent = "";
        }, 3500);

    }


    /* =====================================
       INITIAL LOAD
    ===================================== */

    renderRequests();

});
