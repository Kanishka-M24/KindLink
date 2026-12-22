
document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.getElementById("eventsGrid");
    const emptyState = document.getElementById("emptyEvents");
    const searchInput = document.getElementById("eventSearch");
    const statusFilter = document.getElementById("statusFilter");
    const message = document.getElementById("eventsMessage");

    let events = [];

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

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function updateStats() {
        document.getElementById("totalEvents").textContent = events.length;

        document.getElementById("publishedEvents").textContent =
            events.filter(event => event.status === "published").length;

        document.getElementById("closedEvents").textContent =
            events.filter(event => event.status === "closed").length;

        document.getElementById("totalApplications").textContent =
            events.reduce(
                (total, event) => total + Number(event.application_count || 0),
                0
            );
    }

    async function createEventCard(event) {
        const card = document.createElement("article");
        card.className = "event-card";

        if (event.image_path) {
            const { data, error } = await supabaseClient.storage
                .from("event-images")
                .createSignedUrl(event.image_path, 60);

            if (!error && data?.signedUrl) {
                const image = document.createElement("img");
                image.src = data.signedUrl;
                image.alt = event.event_title || "Volunteering event";
                image.loading = "lazy";
                card.appendChild(image);
            }
        }

        const content = document.createElement("div");
        content.className = "event-content";

        const title = document.createElement("h3");
        title.textContent = event.event_title || "Untitled event";
        content.appendChild(title);

        const details = [
            ["Organization", event.organization_name],
            ["Category", event.category],
            ["Location", event.location],
            ["Event Date", formatDate(event.event_date)],
            ["Volunteer Requirement", event.volunteer_count],
            ["Applications", event.application_count]
        ];

        details.forEach(([label, value]) => {
            const paragraph = document.createElement("p");
            paragraph.textContent =
                `${label}: ${value ?? "Not provided"}`;
            content.appendChild(paragraph);
        });

        if (event.description) {
            const description = document.createElement("p");
            description.textContent = `Description: ${event.description}`;
            content.appendChild(description);
        }

        const badge = document.createElement("span");
        badge.className = `event-status status-${event.status}`;
        badge.textContent = event.status || "Unknown";
        content.appendChild(badge);

        card.appendChild(content);
        return card;
    }

    async function renderEvents() {
        updateStats();

        const search = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const filteredEvents = events.filter(event => {
            const searchableText = [
                event.event_title,
                event.organization_name,
                event.category,
                event.location
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(search);
            const matchesStatus =
                selectedStatus === "all" ||
                event.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        grid.replaceChildren();
        emptyState.hidden = filteredEvents.length > 0;

        for (const event of filteredEvents) {
            const card = await createEventCard(event);
            grid.appendChild(card);
        }
    }

    async function loadEvents() {
        message.textContent = "Loading volunteering events...";

        const { data, error } = await supabaseClient.rpc(
            "get_admin_volunteering"
        );

        if (error) {
            console.error("Volunteering loading error:", error);
            message.textContent = "Unable to load volunteering events.";
            return;
        }

        events = data || [];
        await renderEvents();
        message.textContent = "";
    }

    searchInput.addEventListener("input", renderEvents);
    statusFilter.addEventListener("change", renderEvents);

    document.getElementById("refreshBtn")
        .addEventListener("click", loadEvents);

    document.getElementById("adminLogoutBtn")
        .addEventListener("click", async () => {
            await supabaseClient.auth.signOut();
            window.location.href = "admin-login.html";
        });

    if (await checkAdmin()) {
        await loadEvents();
    }
});
