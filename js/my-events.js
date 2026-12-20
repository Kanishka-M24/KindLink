
document.addEventListener("DOMContentLoaded", () => {

    // Storage keys
    const EVENTS_KEY = "kindlinkVolunteeringEvents";
    const APPLICATIONS_KEY = "kindlinkVolunteerApplications";
    const SESSION_KEY = "kindlinkCurrentUser";

    // HTML elements
    const totalEventsEl = document.getElementById("totalEvents");
    const totalApplicantsEl = document.getElementById("totalApplicants");
    const approvedVolunteersEl = document.getElementById("approvedVolunteers");
    const eventsGrid = document.getElementById("myEventsGrid");
    const emptyEvents = document.getElementById("emptyEvents");
    const eventsMessage = document.getElementById("eventsMessage");

    // Read localStorage safely
    function readStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    // Compare IDs safely
    function sameId(a, b) {
        return String(a) === String(b);
    }

    // Prevent HTML injection when displaying stored values
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    // Check login
    let currentUser;

    try {
        currentUser = JSON.parse(
            sessionStorage.getItem(SESSION_KEY) || "null"
        );
    } catch {
        currentUser = null;
    }

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    // Only verified NGOs can access this page
    const isVerifiedNGO =
        currentUser.role === "ngo" &&
        currentUser.organization?.verificationStatus === "verified";

    if (!isVerifiedNGO) {
        alert("This page is available only to verified NGO accounts.");
        window.location.href = "volunteering.html";
        return;
    }

    // Get events created by the logged-in NGO
    function getMyEvents() {
        return readStorage(EVENTS_KEY).filter(event =>
            sameId(event.organizationId, currentUser.id)
        );
    }

    // Get applications belonging to the logged-in NGO
    function getMyApplications() {
        return readStorage(APPLICATIONS_KEY).filter(application =>
            sameId(application.organizationId, currentUser.id)
        );
    }

    // Update statistics
    function updateStatistics(events, applications) {
        totalEventsEl.textContent = events.length;

        totalApplicantsEl.textContent = applications.length;

        approvedVolunteersEl.textContent = applications.filter(
            application => application.status === "approved"
        ).length;
    }

    // Render event cards
    function renderEvents() {
        const events = getMyEvents();
        const applications = getMyApplications();

        updateStatistics(events, applications);

        eventsGrid.innerHTML = "";

        if (events.length === 0) {
            emptyEvents.hidden = false;
            return;
        }

        emptyEvents.hidden = true;

        events.forEach(event => {

            // Applications belonging to this event
            const eventApplications = applications.filter(application =>
                sameId(application.eventId, event.id)
            );

            const pending = eventApplications.filter(
                application => application.status === "pending"
            ).length;

            const approved = eventApplications.filter(
                application => application.status === "approved"
            ).length;

            // Event image
            const image =
                event.image ||
                event.imageData ||
                event.eventImage ||
                "";

            // Event status
            const isClosed = event.status === "closed";

            const statusText = isClosed ? "Closed" : "Open";

            const statusClass = isClosed ? "closed" : "open";

            const card = document.createElement("article");

            card.className = "event-card";

            card.innerHTML = `

                ${image ? `
                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(event.eventTitle)}"
                    >
                ` : ""}

                <div class="event-card-content">

                    <span class="event-category">
                        ${escapeHTML(event.eventCategory || "Volunteering")}
                    </span>

                    <span class="event-status ${statusClass}">
                        ${statusText}
                    </span>

                    <h3>${escapeHTML(event.eventTitle)}</h3>

                    <p>
                        ${escapeHTML(event.eventDescription)}
                    </p>

                    <p>
                        📍 ${escapeHTML(event.eventLocation)}
                    </p>

                    <p>
                        📅 ${escapeHTML(event.eventDate)}
                    </p>

                    <p class="event-count">
                        Applicants: ${eventApplications.length}
                    </p>

                    <p>
                        Pending: ${pending}
                    </p>

                    <p>
                        Approved: ${approved}
                    </p>

                    <div class="event-card-actions">

                        <a
                            class="manage-btn"
                            href="manage-volunteer-applications.html"
                        >
                            Manage Applications
                        </a>

                        <button
                            class="toggle-event-btn"
                            type="button"
                            data-toggle-event="${escapeHTML(event.id)}"
                        >
                            ${isClosed ? "Reopen Event" : "Close Event"}
                        </button>

                    </div>

                </div>
            `;

            eventsGrid.appendChild(card);
        });
    }

    // Close or reopen an event
    eventsGrid.addEventListener("click", event => {

        const toggleButton = event.target.closest("[data-toggle-event]");

        if (!toggleButton) return;

        const eventId = toggleButton.dataset.toggleEvent;

        const events = readStorage(EVENTS_KEY);

        // Find the event and verify ownership
        const selectedEvent = events.find(item =>
            sameId(item.id, eventId) &&
            sameId(item.organizationId, currentUser.id)
        );

        if (!selectedEvent) {
            eventsMessage.textContent =
                "Event not found or access denied.";
            return;
        }

        const isClosed = selectedEvent.status === "closed";

        const newStatus = isClosed ? "published" : "closed";

        const confirmed = confirm(
            isClosed
                ? "Do you want to reopen this event?"
                : "Do you want to close this event? Volunteers will no longer be able to apply."
        );

        if (!confirmed) return;

        // Update event status
        selectedEvent.status = newStatus;

        localStorage.setItem(
            EVENTS_KEY,
            JSON.stringify(events)
        );

        eventsMessage.textContent = isClosed
            ? "Event reopened successfully."
            : "Event closed successfully.";

        renderEvents();
    });

    // Refresh when storage changes in another tab
    window.addEventListener("storage", event => {

        if (
            event.key === EVENTS_KEY ||
            event.key === APPLICATIONS_KEY
        ) {
            renderEvents();
        }
    });

    // Initial page load
    renderEvents();

});
