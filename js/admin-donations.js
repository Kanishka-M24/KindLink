document.addEventListener("DOMContentLoaded", () => {
    const donationsKey = "kindlinkDonations";
    const currentUser = JSON.parse(
        sessionStorage.getItem("kindlinkCurrentUser")
    );

    const grid = document.getElementById("donationsGrid");
    const emptyState = document.getElementById("emptyDonations");
    const searchInput = document.getElementById("donationSearch");
    const statusFilter = document.getElementById("statusFilter");
    const message = document.getElementById("donationsMessage");

    // Temporary frontend protection only.
    // Replace with real server-side admin authentication before deployment.
    if (sessionStorage.getItem("kindlinkAdminAuthenticated") !== "true") {
        window.location.href = "admin-login.html";
        return;
    }

    const readDonations = () => {
        try {
            return JSON.parse(localStorage.getItem(donationsKey)) || [];
        } catch {
            return [];
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not provided";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "Not provided";

        return parsedDate.toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const updateStats = (donations) => {
        document.getElementById("totalDonations").textContent =
            donations.length;

        document.getElementById("availableDonations").textContent =
            donations.filter(item => (item.status || "available") === "available").length;

        document.getElementById("claimedDonations").textContent =
            donations.filter(item => item.status === "claimed").length;

        document.getElementById("completedDonations").textContent =
            donations.filter(item => item.status === "completed").length;
    };

    const createCard = (donation) => {
        const card = document.createElement("article");
        card.className = "donation-card";

        if (donation.image) {
            const image = document.createElement("img");
            image.src = donation.image;
            image.alt = donation.foodName || "Food donation";
            image.loading = "lazy";
            card.appendChild(image);
        }

        const content = document.createElement("div");
        content.className = "donation-content";

        const title = document.createElement("h3");
        title.textContent = donation.foodName || "Unnamed donation";

        const details = document.createElement("div");

        const fields = [
            ["Donor", donation.donorName],
            ["Category", donation.category],
            ["Quantity", donation.quantity],
            ["Location", donation.address],
            ["Prepared", formatDate(donation.preparedDate)],
            ["Expiry", formatDate(donation.expiryTime)],
            ["Submitted", formatDate(donation.createdAt)]
        ];

        fields.forEach(([label, value]) => {
            const paragraph = document.createElement("p");
            paragraph.textContent = `${label}: ${value || "Not provided"}`;
            details.appendChild(paragraph);
        });

        const status = document.createElement("span");
        const statusValue = donation.status || "available";

        status.className = `status-badge status-${statusValue}`;
        status.textContent = statusValue;

        content.append(title, details, status);
        card.appendChild(content);

        return card;
    };

    const renderDonations = () => {
        const donations = readDonations();
        updateStats(donations);

        const search = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const filtered = donations.filter(donation => {
            const matchesSearch = [
                donation.foodName,
                donation.donorName,
                donation.category,
                donation.address
            ].some(value =>
                String(value || "").toLowerCase().includes(search)
            );

            const matchesStatus =
                selectedStatus === "all" ||
                (donation.status || "available") === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        grid.replaceChildren();

        filtered.forEach(donation => {
            grid.appendChild(createCard(donation));
        });

        emptyState.hidden = filtered.length > 0;
        message.textContent = "";
    };

    searchInput.addEventListener("input", renderDonations);
    statusFilter.addEventListener("change", renderDonations);

    document.getElementById("refreshBtn").addEventListener("click", renderDonations);

    document.getElementById("adminLogoutBtn").addEventListener("click", () => {
        sessionStorage.removeItem("kindlinkAdminAuthenticated");
        window.location.href = "admin-login.html";
    });

    window.addEventListener("storage", event => {
        if (event.key === donationsKey) {
            renderDonations();
        }
    });

    renderDonations();
});