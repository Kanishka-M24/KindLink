
document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.getElementById("donationsGrid");
    const emptyState = document.getElementById("emptyDonations");
    const searchInput = document.getElementById("donationSearch");
    const statusFilter = document.getElementById("statusFilter");
    const message = document.getElementById("donationsMessage");

    let donations = [];

    async function checkAdmin() {
        const { data: { user }, error } =
            await supabaseClient.auth.getUser();

        if (error || !user) {
            window.location.href = "admin-login.html";
            return false;
        }

        const { data, error: adminError } =
            await supabaseClient.rpc("is_admin");

        if (adminError || data !== true) {
            await supabaseClient.auth.signOut();
            window.location.href = "admin-login.html";
            return false;
        }

        return true;
    }

    function formatDate(date) {
        if (!date) return "Not provided";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not provided";
        }

        return parsedDate.toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function updateStats() {
        document.getElementById("totalDonations").textContent =
            donations.length;

        document.getElementById("availableDonations").textContent =
            donations.filter(item => item.status === "available").length;

        document.getElementById("claimedDonations").textContent =
            donations.filter(item => item.status === "claimed").length;

        document.getElementById("completedDonations").textContent =
            donations.filter(item => item.status === "completed").length;
    }

    async function createCard(donation) {
        const card = document.createElement("article");
        card.className = "donation-card";

        if (donation.image_path) {
            const { data, error } = await supabaseClient.storage
                .from("food-images")
                .createSignedUrl(donation.image_path, 60);

            if (!error && data?.signedUrl) {
                const image = document.createElement("img");
                image.src = data.signedUrl;
                image.alt = donation.food_name || "Food donation";
                image.loading = "lazy";
                card.appendChild(image);
            }
        }

        const content = document.createElement("div");
        content.className = "donation-content";

        const title = document.createElement("h3");
        title.textContent = donation.food_name || "Unnamed donation";

        const details = document.createElement("div");

        const fields = [
            ["Donor", donation.donor_name],
            ["Category", donation.category],
            ["Quantity", donation.quantity],
            ["Location", donation.pickup_address],
            ["Prepared", formatDate(donation.prepared_at)],
            ["Expiry", formatDate(donation.expires_at)],
            ["Submitted", formatDate(donation.created_at)]
        ];

        fields.forEach(([label, value]) => {
            const paragraph = document.createElement("p");
            paragraph.textContent = `${label}: ${value || "Not provided"}`;
            details.appendChild(paragraph);
        });

        const statusValue = donation.status || "available";
        const status = document.createElement("span");

        status.className = `status-badge status-${statusValue}`;
        status.textContent = statusValue;

        content.append(title, details, status);
        card.appendChild(content);

        return card;
    }

    async function renderDonations() {
        updateStats();

        const search = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const filtered = donations.filter(donation => {
            const searchableText = [
                donation.food_name,
                donation.donor_name,
                donation.category,
                donation.pickup_address
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(search);

            const matchesStatus =
                selectedStatus === "all" ||
                donation.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        grid.replaceChildren();

        emptyState.hidden = filtered.length > 0;

        for (const donation of filtered) {
            const card = await createCard(donation);
            grid.appendChild(card);
        }
    }

    async function loadDonations() {
        message.textContent = "Loading donations...";

        const { data, error } = await supabaseClient.rpc(
            "get_admin_donations"
        );

        if (error) {
            console.error("Donation loading error:", error);
            message.textContent = "Unable to load donations.";
            return;
        }

        donations = data || [];
        await renderDonations();

        message.textContent = "";
    }

    searchInput.addEventListener("input", renderDonations);
    statusFilter.addEventListener("change", renderDonations);

    document.getElementById("refreshBtn")
        .addEventListener("click", loadDonations);

    document.getElementById("adminLogoutBtn")
        .addEventListener("click", async () => {
            await supabaseClient.auth.signOut();
            window.location.href = "admin-login.html";
        });

    if (await checkAdmin()) {
        await loadDonations();
    }
});
