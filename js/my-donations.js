
document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. STORAGE KEYS
    // =========================================

    const DONATIONS_KEY = "kindlinkDonations";
    const SESSION_KEY = "kindlinkCurrentUser";

    // =========================================
    // 2. HTML ELEMENTS
    // =========================================

    const totalDonationsEl = document.getElementById("totalDonations");
    const availableDonationsEl = document.getElementById("availableDonations");
    const claimedDonationsEl = document.getElementById("claimedDonations");
    const completedDonationsEl = document.getElementById("completedDonations");

    const donationsGrid = document.getElementById("myDonationsGrid");
    const emptyDonations = document.getElementById("emptyDonations");
    const donationsMessage = document.getElementById("donationsMessage");

    const searchInput = document.getElementById("donationSearch");
    const filterButtons = document.querySelectorAll(".filter-btn");

    let selectedFilter = "all";

    // =========================================
    // 3. SAFE STORAGE READING
    // =========================================

    function getDonations() {
        try {
            const donations = JSON.parse(
                localStorage.getItem(DONATIONS_KEY) || "[]"
            );

            return Array.isArray(donations) ? donations : [];

        } catch (error) {
            return [];
        }
    }

    // =========================================
    // 4. GET LOGGED-IN USER
    // =========================================

    let currentUser = null;

    try {
        currentUser = JSON.parse(
            sessionStorage.getItem(SESSION_KEY) || "null"
        );
    } catch (error) {
        currentUser = null;
    }

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    // =========================================
    // 5. GET DONATIONS CREATED BY THIS USER
    // =========================================

    function getMyDonations() {
        return getDonations().filter(donation =>
            String(donation.donorId) === String(currentUser.id)
        );
    }

    // =========================================
    // 6. FORMAT DATE
    // =========================================

    function formatDate(dateValue) {
        if (!dateValue) return "Not provided";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not provided";
        }

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    // =========================================
    // 7. UPDATE STATISTICS
    // =========================================

    function updateStatistics(donations) {

        totalDonationsEl.textContent = donations.length;

        availableDonationsEl.textContent = donations.filter(
            donation => (donation.status || "available") === "available"
        ).length;

        claimedDonationsEl.textContent = donations.filter(
            donation => donation.status === "claimed"
        ).length;

        completedDonationsEl.textContent = donations.filter(
            donation => donation.status === "completed"
        ).length;
    }

    // =========================================
    // 8. CREATE DONATION CARD
    // =========================================

    function createDonationCard(donation) {

        const card = document.createElement("article");

        card.className = "donation-card";

        // Food image
        if (donation.image) {

            const image = document.createElement("img");

            image.src = donation.image;

            image.alt = donation.foodName || "Donated food";

            image.loading = "lazy";

            card.appendChild(image);
        }

        const content = document.createElement("div");

        content.className = "donation-card-content";

        // Status
        const status = document.createElement("span");

        const donationStatus = donation.status || "available";

        status.className = `donation-status ${donationStatus}`;

        status.textContent = donationStatus;

        // Food name
        const title = document.createElement("h3");

        title.textContent = donation.foodName || "Unnamed Food";

        // Category
        const category = createDetail(
            "Category",
            donation.category
        );

        // Quantity
        const quantity = createDetail(
            "Quantity",
            donation.quantity
        );

        // Preparation date
        const prepared = createDetail(
            "Prepared Date",
            donation.preparedDate
        );

        // Expiry date
        const expiry = createDetail(
            "Collect Before",
            formatDate(donation.expiryTime)
        );

        // Description
        const description = createDetail(
            "Description",
            donation.description || "No description provided"
        );

        // Donation creation date
        const created = createDetail(
            "Donated On",
            formatDate(donation.createdAt)
        );

        // View details button
        const detailsButton = document.createElement("button");

        detailsButton.type = "button";

        detailsButton.className = "view-details-btn";

        detailsButton.textContent = "View Food Details ↗";

        detailsButton.addEventListener("click", () => {

            window.location.href =
                `food-details.html?id=${encodeURIComponent(donation.id)}`;

        });

        content.append(
            status,
            title,
            category,
            quantity,
            prepared,
            expiry,
            description,
            created,
            detailsButton
        );

        card.appendChild(content);

        return card;
    }

    // =========================================
    // 9. CREATE DETAIL ROW
    // =========================================

    function createDetail(labelText, valueText) {

        const row = document.createElement("p");

        const label = document.createElement("strong");

        label.textContent = `${labelText}: `;

        const value = document.createElement("span");

        value.textContent = valueText || "Not provided";

        row.append(label, value);

        return row;
    }

    // =========================================
    // 10. RENDER DONATIONS
    // =========================================

    function renderDonations() {

        const donations = getMyDonations();

        updateStatistics(donations);

        donationsGrid.innerHTML = "";

        const searchTerm = searchInput.value
            .trim()
            .toLowerCase();

        const filteredDonations = donations.filter(donation => {

            const status = donation.status || "available";

            const matchesFilter =
                selectedFilter === "all" ||
                status === selectedFilter;

            const searchableText = [
                donation.foodName,
                donation.category,
                donation.quantity,
                donation.description,
                donation.address,
                status
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchTerm);

            return matchesFilter && matchesSearch;
        });

        if (filteredDonations.length === 0) {

            emptyDonations.hidden = false;

            return;
        }

        emptyDonations.hidden = true;

        filteredDonations.forEach(donation => {

            const card = createDonationCard(donation);

            donationsGrid.appendChild(card);

        });
    }

    // =========================================
    // 11. STATUS FILTERS
    // =========================================

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            selectedFilter = button.dataset.filter;

            renderDonations();

        });

    });

    // =========================================
    // 12. SEARCH DONATIONS
    // =========================================

    searchInput.addEventListener("input", () => {

        renderDonations();

    });

    // =========================================
    // 13. REFRESH WHEN STORAGE CHANGES
    // =========================================

    window.addEventListener("storage", event => {

        if (event.key === DONATIONS_KEY) {
            renderDonations();
        }

    });

    // =========================================
    // 14. INITIAL PAGE LOAD
    // =========================================

    renderDonations();

});
