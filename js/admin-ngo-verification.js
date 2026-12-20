document.addEventListener("DOMContentLoaded", () => {
    const USERS_KEY = "kindlinkUsers";

    const grid = document.getElementById("ngoGrid");
    const emptyState = document.getElementById("emptyNGOs");
    const searchInput = document.getElementById("ngoSearch");
    const statusFilter = document.getElementById("statusFilter");
    const message = document.getElementById("ngoMessage");

    // Temporary frontend protection only.
    // Real admin authentication must be enforced by the backend.
    if (sessionStorage.getItem("kindlinkAdminAuthenticated") !== "true") {
        window.location.href = "admin-login.html";
        return;
    }

    function getUsers() {
        try {
            return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function getNGOs() {
        return getUsers().filter(user => user.role === "ngo");
    }

    function getStatus(ngo) {
        return ngo.organization?.verificationStatus || "pending";
    }

    function updateStats(ngos) {
        document.getElementById("totalNGOs").textContent = ngos.length;

        document.getElementById("pendingNGOs").textContent =
            ngos.filter(ngo => getStatus(ngo) === "pending").length;

        document.getElementById("verifiedNGOs").textContent =
            ngos.filter(ngo => getStatus(ngo) === "verified").length;

        document.getElementById("rejectedNGOs").textContent =
            ngos.filter(ngo => getStatus(ngo) === "rejected").length;
    }

    function createTextElement(tag, text, parent) {
        const element = document.createElement(tag);
        element.textContent = text || "Not provided";
        parent.appendChild(element);
        return element;
    }

    function createNGOCard(ngo) {
        const card = document.createElement("article");
        card.className = "ngo-card";

        const organization = ngo.organization || {};
        const profile = ngo.profile || {};
        const status = getStatus(ngo);

        createTextElement("h3", organization.name, card);

        const details = [
            ["Contact Person", profile.name || ngo.name],
            ["Email", profile.email || ngo.email],
            ["Phone", profile.phone || ngo.phone],
            ["Address", profile.address],
            ["Registration Number", organization.registrationNumber],
            ["Organization Type", organization.type],
            ["Description", organization.description]
        ];

        details.forEach(([label, value]) => {
            createTextElement("p", `${label}: ${value || "Not provided"}`, card);
        });

        const statusBadge = document.createElement("span");
        statusBadge.className = `ngo-status status-${status}`;
        statusBadge.textContent = status;
        card.appendChild(statusBadge);

        if (organization.documentFileName) {
            createTextElement(
                "p",
                `Submitted document: ${organization.documentFileName}`,
                card
            );
        } else {
            createTextElement("p", "No document submitted.", card);
        }

        if (status === "pending") {
            const actions = document.createElement("div");
            actions.className = "action-buttons";

            const verifyButton = document.createElement("button");
            verifyButton.className = "verify-btn";
            verifyButton.textContent = "Verify NGO";

            verifyButton.addEventListener("click", () => {
                updateNGOStatus(ngo.id, "verified");
            });

            const rejectButton = document.createElement("button");
            rejectButton.className = "reject-btn";
            rejectButton.textContent = "Reject";

            rejectButton.addEventListener("click", () => {
                updateNGOStatus(ngo.id, "rejected");
            });

            actions.append(verifyButton, rejectButton);
            card.appendChild(actions);
        }

        return card;
    }

    function updateNGOStatus(ngoId, newStatus) {
        const action = newStatus === "verified" ? "verify" : "reject";

        if (!confirm(`Are you sure you want to ${action} this NGO?`)) {
            return;
        }

        const users = getUsers();

        const index = users.findIndex(user =>
            String(user.id) === String(ngoId) && user.role === "ngo"
        );

        if (index === -1 || !users[index].organization) {
            message.textContent = "Organization could not be found.";
            return;
        }

        users[index].organization.verificationStatus = newStatus;

        saveUsers(users);

        message.textContent =
            `NGO successfully ${newStatus === "verified" ? "verified" : "rejected"}.`;

        renderNGOs();
    }

    function renderNGOs() {
        const ngos = getNGOs();

        updateStats(ngos);

        const search = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const filteredNGOs = ngos.filter(ngo => {
            const organization = ngo.organization || {};
            const profile = ngo.profile || {};

            const searchableText = [
                organization.name,
                organization.registrationNumber,
                profile.name || ngo.name,
                profile.email || ngo.email,
                organization.type
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(search);

            const matchesStatus =
                selectedStatus === "all" ||
                getStatus(ngo) === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        grid.replaceChildren();

        filteredNGOs.forEach(ngo => {
            grid.appendChild(createNGOCard(ngo));
        });

        emptyState.hidden = filteredNGOs.length > 0;
    }

    searchInput.addEventListener("input", renderNGOs);
    statusFilter.addEventListener("change", renderNGOs);

    document.getElementById("refreshBtn")
        .addEventListener("click", renderNGOs);

    document.getElementById("adminLogoutBtn")
        .addEventListener("click", () => {
            sessionStorage.removeItem("kindlinkAdminAuthenticated");
            window.location.href = "admin-login.html";
        });

    window.addEventListener("storage", event => {
        if (event.key === USERS_KEY) {
            renderNGOs();
        }
    });

    renderNGOs();
});