
document.addEventListener("DOMContentLoaded", async () => {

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

    let allRequests = [];
    let activeFilter = "all";


    // =====================================
    // AUTHENTICATION
    // =====================================

    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.href = "login.html?mode=login";
        return;
    }


    // =====================================
    // MESSAGE
    // =====================================

    function showMessage(message) {
        pageMessage.textContent = message;

        setTimeout(() => {
            pageMessage.textContent = "";
        }, 4000);
    }


    // =====================================
    // DATE FORMAT
    // =====================================

    function formatDate(value) {
        if (!value) return "Date unavailable";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        return date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    }


    // =====================================
    // LOAD MY REQUESTS
    // =====================================

    async function loadRequests() {

        requestsGrid.innerHTML = "";
        showMessage("Loading your requests...");

        const { data, error } =
            await supabaseClient.rpc("get_my_food_requests");

        if (error) {
            console.error("My requests loading error:", error);
            showMessage(error.message);
            return;
        }

        allRequests = data || [];

        updateStatistics();
        displayRequests();

        pageMessage.textContent = "";
    }


    // =====================================
    // UPDATE STATISTICS
    // =====================================

    function updateStatistics() {

        totalRequests.textContent = allRequests.length;

        pendingRequests.textContent =
            allRequests.filter(r =>
                r.request_status === "pending"
            ).length;

        acceptedRequests.textContent =
            allRequests.filter(r =>
                r.request_status === "accepted"
            ).length;

        rejectedRequests.textContent =
            allRequests.filter(r =>
                r.request_status === "rejected"
            ).length;
    }


    // =====================================
    // CONFIRM FOOD COLLECTION
    // =====================================

    async function confirmFoodCollection(request) {

        if (request.collection_status !== "details_shared") {
            showMessage("Collection details must be shared before confirmation.");
            return;
        }

        const confirmed = confirm(
            "Have you successfully collected this food donation?"
        );

        if (!confirmed) return;

        const { data, error } =
            await supabaseClient.rpc("confirm_food_collection", {
                p_request_id: request.request_id
            });

        if (error) {
            console.error("Collection confirmation error:", error);
            showMessage(error.message);
            return;
        }

        showMessage(data || "Food collection confirmed successfully!");

        await loadRequests();
    }


    // =====================================
    // CREATE REQUEST CARD
    // =====================================

    function createRequestCard(request) {

        const status = request.request_status || "pending";

        const collectionStatus =
            request.collection_status || "pending";

        const card = document.createElement("article");
        card.className = "request-card";


        // FOOD INFORMATION

        const top = document.createElement("div");
        top.className = "request-card-top";

        const foodInfo = document.createElement("div");

        const foodTitle = document.createElement("h3");
        foodTitle.textContent = request.food_name || "Food donation";

        const category = document.createElement("span");
        category.className = "request-category";
        category.textContent = "Food donation";

        foodInfo.append(foodTitle, category);

        const badge = document.createElement("span");
        badge.className = `request-status ${status}`;
        badge.textContent = status;

        top.append(foodInfo, badge);
        card.appendChild(top);


        // REQUEST DETAILS

        const details = document.createElement("div");
        details.className = "request-details";

        const detailItems = [
            ["Quantity", request.quantity || "Not specified"],
            ["Request status", status],
            ["Requested on", formatDate(request.requested_at)]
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


        // COLLECTION DETAILS

        if (status === "accepted") {

            const collectionBox = document.createElement("div");
            collectionBox.className = "collection-details";

            const heading = document.createElement("h4");
            heading.textContent = "Food collection details";

            const collectionText = document.createElement("p");
            collectionText.textContent =
                request.collection_details ||
                "The donor has not shared collection details yet.";

            collectionBox.append(heading, collectionText);


            // PICKUP ADDRESS

            if (request.pickup_address) {

                const address = document.createElement("p");
                address.textContent =
                    "Pickup address: " + request.pickup_address;

                collectionBox.appendChild(address);
            }


            // COLLECTION STATUS

            const collectionStatusText = document.createElement("p");

            collectionStatusText.textContent =
                "Collection status: " + collectionStatus;

            collectionBox.appendChild(collectionStatusText);

            card.appendChild(collectionBox);


            // CONFIRM COLLECTION BUTTON

            if (collectionStatus === "details_shared") {

                const collectButton = document.createElement("button");

                collectButton.className = "accept-btn";
                collectButton.textContent = "✓ Confirm Food Collected";

                collectButton.addEventListener("click", () => {
                    confirmFoodCollection(request);
                });

                card.appendChild(collectButton);

            } else if (collectionStatus === "completed") {

                const completedNote = document.createElement("p");

                completedNote.className = "decision-note";
                completedNote.textContent =
                    "✓ Food collection completed successfully.";

                card.appendChild(completedNote);
            }
        }

        return card;
    }


    // =====================================
    // DISPLAY REQUESTS
    // =====================================

    function displayRequests() {

        const searchTerm =
            searchInput.value.trim().toLowerCase();

        const filteredRequests = allRequests.filter(request => {

            const status = request.request_status || "pending";

            const foodName =
                (request.food_name || "").toLowerCase();

            const matchesFilter =
                activeFilter === "all" ||
                status === activeFilter;

            const matchesSearch =
                foodName.includes(searchTerm);

            return matchesFilter && matchesSearch;
        });

        requestsGrid.innerHTML = "";

        if (filteredRequests.length === 0) {

            emptyState.hidden = false;

            if (allRequests.length === 0) {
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

    logoutBtn.addEventListener("click", async () => {

        const confirmed = confirm("Are you sure you want to logout?");

        if (!confirmed) return;

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            showMessage(error.message);
            return;
        }

        window.location.href = "login.html";
    });


    // =====================================
    // INITIAL LOAD
    // =====================================

    await loadRequests();

});
