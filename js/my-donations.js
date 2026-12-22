
document.addEventListener("DOMContentLoaded", async () => {

    // 1. HTML ELEMENTS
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
    let myDonations = [];

    // 2. CHECK LOGIN
    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.href = "login.html";
        return;
    }

    // 3. FORMAT DATE
    function formatDate(dateValue) {
        if (!dateValue) return "Not provided";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return "Not provided";

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    // 4. CREATE DETAIL ROW
    function createDetail(labelText, valueText) {
        const row = document.createElement("p");

        const label = document.createElement("strong");
        label.textContent = `${labelText}: `;

        const value = document.createElement("span");
        value.textContent = valueText || "Not provided";

        row.append(label, value);
        return row;
    }

    // 5. UPDATE STATISTICS
    function updateStatistics(donations) {
        totalDonationsEl.textContent = donations.length;

        availableDonationsEl.textContent =
            donations.filter(d => d.status === "available").length;

        claimedDonationsEl.textContent =
            donations.filter(d => d.status === "claimed").length;

        completedDonationsEl.textContent =
            donations.filter(d => d.status === "completed").length;
    }

    // 6. CREATE DONATION CARD
    async function createDonationCard(donation) {
        const card = document.createElement("article");
        card.className = "donation-card";

        // Food image
        if (donation.image_path) {
            const { data, error } = await supabaseClient.storage
                .from("food-images")
                .createSignedUrl(donation.image_path, 3600);

            if (!error && data?.signedUrl) {
                const image = document.createElement("img");
                image.src = data.signedUrl;
                image.alt = donation.food_name || "Donated food";
                image.loading = "lazy";
                card.appendChild(image);
            }
        }

        const content = document.createElement("div");
        content.className = "donation-card-content";

        const status = document.createElement("span");
        status.className = `donation-status ${donation.status}`;
        status.textContent = donation.status;

        const title = document.createElement("h3");
        title.textContent = donation.food_name || "Unnamed Food";

        const category = createDetail("Category", donation.category);
        const quantity = createDetail("Quantity", donation.quantity);
        const prepared = createDetail(
            "Prepared Date",
            formatDate(donation.prepared_at)
        );
        const expiry = createDetail(
            "Collect Before",
            formatDate(donation.expires_at)
        );
        const description = createDetail(
            "Description",
            donation.description || "No description provided"
        );
        const created = createDetail(
            "Donated On",
            formatDate(donation.created_at)
        );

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

    // 7. RENDER DONATIONS
    async function renderDonations() {
        donationsGrid.innerHTML = "";

        updateStatistics(myDonations);

        const searchTerm = searchInput.value.trim().toLowerCase();

        const filteredDonations = myDonations.filter(donation => {
            const status = donation.status || "available";

            const matchesFilter =
                selectedFilter === "all" ||
                status === selectedFilter;

            const searchableText = [
                donation.food_name,
                donation.category,
                donation.quantity,
                donation.description,
                status
            ].join(" ").toLowerCase();

            return matchesFilter &&
                searchableText.includes(searchTerm);
        });

        if (filteredDonations.length === 0) {
            emptyDonations.hidden = false;
            return;
        }

        emptyDonations.hidden = true;

        for (const donation of filteredDonations) {
            const card = await createDonationCard(donation);
            donationsGrid.appendChild(card);
        }
    }

    // 8. LOAD DONATIONS FROM SUPABASE
    async function loadMyDonations() {
        donationsMessage.textContent = "Loading your donations...";

        const { data, error } = await supabaseClient.rpc(
            "get_my_donations"
        );

        if (error) {
            console.error("Donation loading error:", error);
            donationsMessage.textContent =
                "Unable to load donations. Please refresh the page.";
            return;
        }

        myDonations = data || [];

        donationsMessage.textContent = "";
        await renderDonations();
    }

    // 9. STATUS FILTERS
    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(btn => btn.classList.remove("active"));

            button.classList.add("active");
            selectedFilter = button.dataset.filter;

            renderDonations();
        });
    });

    // 10. SEARCH
    searchInput.addEventListener("input", renderDonations);

    // 11. INITIAL LOAD
    await loadMyDonations();

});
