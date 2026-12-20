document.addEventListener("DOMContentLoaded", () => {
    const EVENTS_KEY = "kindlinkVolunteeringEvents";
    const APPLICATIONS_KEY = "kindlinkVolunteerApplications";

    const grid = document.getElementById("eventsGrid");
    const emptyState = document.getElementById("emptyEvents");
    const searchInput = document.getElementById("eventSearch");
    const statusFilter = document.getElementById("statusFilter");
    const message = document.getElementById("eventsMessage");

    // Temporary frontend protection only.
    // Real admin authentication must be enforced by the backend.
    if (sessionStorage.getItem("kindlinkAdminAuthenticated") !== "true") {
        window.location.href = "admin-login.html";
        return;
    }

    function readStorage(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch {
            return [];
        }
    }

    function formatDate(date) {
        if (!date) return "Not provided";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "Not provided";

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function updateStats(events, applications) {
        document.getElementById("totalEvents").textContent = events.length;

        document.getElementById("publishedEvents").textContent =
            events.filter(event => (event.status || "published") === "published").length;

        document.getElementById("closedEvents").textContent =
            events.filter(event => event.status === "closed").length;

        document.getElementById("totalApplications").textContent =
            applications.length;
    }

    function createTextElement(tag, text, parent) {
        const element = document.createElement(tag);
        element.textContent = text || "Not provided";
        parent.appendChild(element);
        return element;
    }

    function createEventCard(event, applications) {
        const card = document.createElement("article");
        card.className = "event-card";

        const imageSource = event.image || event.imageData || event.eventImage;

        if (imageSource) {
            const image = document.createElement("img");
            image.src = imageSource;
            image.alt = event.eventTitle || event.title || "Volunteering event";
            image.loading = "lazy";
            card.appendChild(image);
        }

        const content = document.createElement("div");
        content.className = "event-content";

        const title = event.eventTitle || event.title || "Untitled event";
        createTextElement("h3", title, content);

        const eventApplications = applications.filter(application =>
            String(application.eventId) === String(event.id)
        );

        const details = [
            ["Organization", event.organizationName],
            ["Category", event.eventCategory || event.category],
            ["Contact Person", event.contactName],
            ["Email", event.contactEmail],
            ["Phone", event.contactPhone],
            ["Location", event.eventLocation || event.location],
            ["Event Date", formatDate(event.eventDate || event.date)],
            ["Volunteer Requirement", event.volunteerCount],
            ["Applications", eventApplications.length]
        ];

        details.forEach(([label, value]) => {
            createTextElement("p", `${label}: ${value ?? "Not provided"}`, content);
        });

        if (event.eventDescription || event.description) {
            createTextElement(
                "p",
                `Description: ${event.eventDescription || event.description}`,
                content
            );
        }

        const status = event.status || "published";
        const badge = document.createElement("span");
        badge.className = `event-status status-${status}`;
        badge.textContent = status;
        content.appendChild(badge);

        card.appendChild(content);

        return card;
    }

    function renderEvents() {
        const events = readStorage(EVENTS_KEY);
        const applications = readStorage(APPLICATIONS_KEY);

        updateStats(events, applications);

        const search = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        const filteredEvents = events.filter(event => {
            const searchableText = [
                event.eventTitle,
                event.title,
                event.organizationName,
                event.eventCategory,
                event.category,
                event.eventLocation,
                event.location
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(search);

            const status = event.status || "published";

            const matchesStatus =
                selectedStatus === "all" || status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        grid.replaceChildren();

        filteredEvents.forEach(event => {
            grid.appendChild(createEventCard(event, applications));
        });

        emptyState.hidden = filteredEvents.length > 0;
        message.textContent = "";
    }

    searchInput.addEventListener("input", renderEvents);
    statusFilter.addEventListener("change", renderEvents);

    document.getElementById("refreshBtn")
        .addEventListener("click", renderEvents);

    document.getElementById("adminLogoutBtn")
        .addEventListener("click", () => {
            sessionStorage.removeItem("kindlinkAdminAuthenticated");
            window.location.href = "admin-login.html";
        });

    window.addEventListener("storage", event => {
        if (
            event.key === EVENTS_KEY ||
            event.key === APPLICATIONS_KEY
        ) {
            renderEvents();
        }
    });

    renderEvents();
});