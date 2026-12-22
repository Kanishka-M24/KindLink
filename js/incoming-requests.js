
document.addEventListener("DOMContentLoaded", async () => {

    /* ELEMENTS */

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

    let allRequests = [];
    let activeFilter = "all";


    /* AUTHENTICATION */

    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.href = "login.html?mode=login";
        return;
    }


    /* MESSAGE */

    function showMessage(message) {
        pageMessage.textContent = message;

        setTimeout(() => {
            pageMessage.textContent = "";
        }, 4000);
    }


    /* DATE FORMAT */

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


    /* LOAD DONOR REQUESTS */

    async function loadRequests() {

        requestsGrid.innerHTML = "";
        showMessage("Loading requests...");

        const { data, error } =
            await supabaseClient.rpc("get_donor_food_requests");

        if (error) {
            console.error("Request loading error:", error);
            showMessage(error.message);
            return;
        }

        allRequests = data || [];

        updateStatistics();
        renderRequests();

        pageMessage.textContent = "";

        if (allRequests.length === 0) {
            emptyState.hidden = false;
        }
    }


    /* STATISTICS */

    function updateStatistics() {

        totalRequests.textContent = allRequests.length;

        pendingRequests.textContent =
            allRequests.filter(r => r.request_status === "pending").length;

        acceptedRequests.textContent =
            allRequests.filter(r => r.request_status === "accepted").length;

        rejectedRequests.textContent =
            allRequests.filter(r => r.request_status === "rejected").length;
    }


    /* CREATE REQUEST CARD */

    function createRequestCard(request) {

        const card = document.createElement("article");
        card.className = "request-card";

        const status = request.request_status;

        /* FOOD INFORMATION */

        const top = document.createElement("div");
        top.className = "card-top";

        const foodInfo = document.createElement("div");

        const foodTitle = document.createElement("h3");
        foodTitle.className = "food-name";
        foodTitle.textContent = request.food_name || "Food donation";

        const category = document.createElement("p");
        category.className = "food-category";
        category.textContent = "Food donation";

        foodInfo.append(foodTitle, category);

        const badge = document.createElement("span");
        badge.className = `status-badge status-${status}`;
        badge.textContent = status;

        top.append(foodInfo, badge);
        card.appendChild(top);


        /* DIVIDER */

        const divider = document.createElement("div");
        divider.className = "card-divider";
        card.appendChild(divider);


        /* NGO INFORMATION */

        const heading = document.createElement("p");
        heading.className = "ngo-heading";
        heading.textContent = "REQUESTED BY";

        const ngoName = document.createElement("h4");
        ngoName.className = "ngo-name";
        ngoName.textContent =
            request.organization_name ||
            request.requester_name ||
            "NGO / Organization";

        card.append(heading, ngoName);


        /* REQUEST DETAILS */

        const details = document.createElement("div");
        details.className = "request-details";

        const detailItems = [
            ["Contact Person", request.requester_name || "Not provided"],
            ["Request ID", request.request_id],
            ["Requested on", formatDate(request.requested_at)]
        ];

        detailItems.forEach(([label, value]) => {

            const item = document.createElement("div");
            item.className = "detail-item";

            const labelElement = document.createElement("span");
            labelElement.textContent = label;

            const valueElement = document.createElement("strong");
            valueElement.textContent = value || "Not provided";

            item.append(labelElement, valueElement);
            details.appendChild(item);
        });

        card.appendChild(details);


        /* COLLECTION DETAILS */

        if (status === "accepted") {

            const collectionBox = document.createElement("div");
            collectionBox.className = "collection-details";

            const collectionHeading = document.createElement("h4");
            collectionHeading.textContent = "Collection details";

            const collectionText = document.createElement("p");
            collectionText.textContent =
                request.collection_details ||
                "Collection details have not been shared yet.";

            const collectionStatus = document.createElement("p");
            collectionStatus.textContent =
                "Collection status: " +
                (request.collection_status || "pending");

            collectionBox.append(
                collectionHeading,
                collectionText,
                collectionStatus
            );

            card.appendChild(collectionBox);
        }


        /* ACCEPT / REJECT BUTTONS */

        if (status === "pending") {

            const actions = document.createElement("div");
            actions.className = "card-actions";

            const acceptButton = document.createElement("button");
            acceptButton.className = "accept-btn";
            acceptButton.textContent = "✓ Accept Request";

            acceptButton.addEventListener("click", () => {
                updateRequest(request, "accepted");
            });

            const rejectButton = document.createElement("button");
            rejectButton.className = "reject-btn";
            rejectButton.textContent = "✕ Reject";

            rejectButton.addEventListener("click", () => {
                updateRequest(request, "rejected");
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


    /* ACCEPT OR REJECT */

    async function updateRequest(request, decision) {

        let collectionDetails = "";

        if (decision === "accepted") {

            collectionDetails = prompt(
                "Enter the food collection address and instructions:"
            );

            if (
                collectionDetails === null ||
                collectionDetails.trim().length < 5
            ) {
                showMessage("Acceptance cancelled. Valid collection details are required.");
                return;
            }
        }

        const confirmed = confirm(
            decision === "accepted"
                ? "Are you sure you want to accept this request?"
                : "Are you sure you want to reject this request?"
        );

        if (!confirmed) return;

        const { error: responseError } =
            await supabaseClient.rpc("respond_to_food_request", {
                p_request_id: request.request_id,
                p_decision: decision
            });

        if (responseError) {
            console.error(responseError);
            showMessage(responseError.message);
            return;
        }

        /* SHARE COLLECTION DETAILS AFTER ACCEPTING */

        if (decision === "accepted") {

            const { error: detailsError } =
                await supabaseClient.rpc("share_collection_details", {
                    p_request_id: request.request_id,
                    p_details: collectionDetails.trim()
                });

            if (detailsError) {
                console.error(detailsError);
                showMessage(
                    "Request accepted, but collection details could not be shared: " +
                    detailsError.message
                );

                await loadRequests();
                return;
            }
        }

        showMessage(
            decision === "accepted"
                ? "Request accepted and collection details shared!"
                : "Food request rejected successfully!"
        );

        await loadRequests();
    }


    /* SEARCH AND FILTER */

    function renderRequests() {

        const searchTerm =
            searchInput.value.trim().toLowerCase();

        const filteredRequests = allRequests.filter(request => {

            const matchesFilter =
                activeFilter === "all" ||
                request.request_status === activeFilter;

            const searchText = [
                request.food_name,
                request.requester_name,
                request.organization_name,
                request.request_status
            ].join(" ").toLowerCase();

            return matchesFilter &&
                searchText.includes(searchTerm);
        });

        requestsGrid.innerHTML = "";

        emptyState.hidden = filteredRequests.length !== 0;

        filteredRequests.forEach(request => {
            requestsGrid.appendChild(createRequestCard(request));
        });
    }


    /* FILTER BUTTONS */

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


    /* SEARCH */

    searchInput.addEventListener("input", renderRequests);


    /* REFRESH */

    refreshBtn.addEventListener("click", loadRequests);


    /* LOGOUT */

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


    /* INITIAL LOAD */

    await loadRequests();

});
