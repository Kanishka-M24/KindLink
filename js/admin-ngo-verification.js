
document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.getElementById("ngoGrid");
    const emptyState = document.getElementById("emptyNGOs");
    const searchInput = document.getElementById("ngoSearch");
    const statusFilter = document.getElementById("statusFilter");
    const message = document.getElementById("ngoMessage");

    let ngos = [];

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

    function updateStats() {
        document.getElementById("totalNGOs").textContent = ngos.length;
        document.getElementById("pendingNGOs").textContent =
            ngos.filter(ngo => ngo.verification_status === "pending").length;
        document.getElementById("verifiedNGOs").textContent =
            ngos.filter(ngo => ngo.verification_status === "verified").length;
        document.getElementById("rejectedNGOs").textContent =
            ngos.filter(ngo => ngo.verification_status === "rejected").length;
    }

    function createTextElement(tag, text, parent) {
        const element = document.createElement(tag);
        element.textContent = text || "Not provided";
        parent.appendChild(element);
        return element;
    }

    async function openDocument(path) {
        if (!path) {
            message.textContent = "No verification document submitted.";
            return;
        }

        // The bucket is private. Only an authorized admin should
        // receive a short-lived signed URL.
        const { data, error } = await supabaseClient.storage
            .from("ngo-documents")
            .createSignedUrl(path, 60);

        if (error || !data?.signedUrl) {
            message.textContent = "Unable to open the verification document.";
            return;
        }

        window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    }

    function createNGOCard(ngo) {
        const card = document.createElement("article");
        card.className = "ngo-card";

        createTextElement("h3", ngo.organization_name, card);

        const details = [
            ["Contact Person", ngo.full_name],
            ["Email", ngo.email],
            ["Phone", ngo.phone],
            ["Address", ngo.address],
            ["Registration Number", ngo.registration_number],
            ["Organization Type", ngo.organization_type],
            ["Description", ngo.organization_description]
        ];

        details.forEach(([label, value]) => {
            createTextElement("p", `${label}: ${value || "Not provided"}`, card);
        });

        const status = ngo.verification_status || "pending";
        const statusBadge = document.createElement("span");
        statusBadge.className = `ngo-status status-${status}`;
        statusBadge.textContent = status;
        card.appendChild(statusBadge);

        const documentButton = document.createElement("button");
        documentButton.type = "button";
        documentButton.textContent = ngo.verification_document_path
            ? "View Verification Document"
            : "No Document Submitted";
        documentButton.disabled = !ngo.verification_document_path;
        documentButton.addEventListener("click", () => {
            openDocument(ngo.verification_document_path);
        });
        card.appendChild(documentButton);

        if (status === "pending") {
            const actions = document.createElement("div");
            actions.className = "action-buttons";

            const verifyButton = document.createElement("button");
            verifyButton.type = "button";
            verifyButton.className = "verify-btn";
            verifyButton.textContent = "Verify NGO";
            verifyButton.addEventListener("click", () => {
                updateNGOStatus(ngo.id, "verified");
            });

            const rejectButton = document.createElement("button");
            rejectButton.type = "button";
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

    async function loadNGOs() {
        message.textContent = "Loading NGO applications...";

        const { data, error } = await supabaseClient.rpc(
            "get_admin_ngo_applications"
        );

        if (error) {
            console.error(error);
            message.textContent = "Unable to load NGO applications.";
            return;
        }

        ngos = data || [];
        updateStats();
        renderNGOs();
        message.textContent = "";
    }

    async function updateNGOStatus(ngoId, newStatus) {
        const action = newStatus === "verified" ? "verify" : "reject";

        if (!confirm(`Are you sure you want to ${action} this NGO?`)) {
            return;
        }

        message.textContent = "Updating NGO status...";

        const { data, error } = await supabaseClient.rpc(
            "update_admin_ngo_status",
            {
                p_ngo_id: ngoId,
                p_new_status: newStatus
            }
        );

        if (error || data !== true) {
            console.error(error);
            message.textContent =
                error?.message || "Unable to update NGO status.";
            return;
        }

        message.textContent =
            `NGO successfully ${newStatus === "verified" ? "verified" : "rejected"}.`;

        await loadNGOs();
    }

    function renderNGOs() {
        updateStats();

        const search = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const filteredNGOs = ngos.filter(ngo => {
            const searchableText = [
                ngo.organization_name,
                ngo.registration_number,
                ngo.full_name,
                ngo.email,
                ngo.organization_type
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(search);
            const matchesStatus =
                selectedStatus === "all" ||
                ngo.verification_status === selectedStatus;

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
        .addEventListener("click", loadNGOs);

    document.getElementById("adminLogoutBtn")
        .addEventListener("click", async () => {
            await supabaseClient.auth.signOut();
            window.location.href = "admin-login.html";
        });

    if (await checkAdmin()) {
        await loadNGOs();
    }
});
