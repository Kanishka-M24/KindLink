
document.addEventListener("DOMContentLoaded", () => {
    const EVENTS_KEY = "kindlinkVolunteeringEvents";
    const APPLICATIONS_KEY = "kindlinkVolunteerApplications";
    const SESSION_KEY = "kindlinkCurrentUser";

    const totalEventsEl = document.getElementById("totalEvents");
    const totalApplicantsEl = document.getElementById("totalApplicants");
    const approvedVolunteersEl = document.getElementById("approvedVolunteers");
    const eventsGrid = document.getElementById("myEventsGrid");
    const emptyEvents = document.getElementById("emptyEvents");
    const eventsMessage = document.getElementById("eventsMessage");

    function readStorage(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch {
            return [];
        }
    }

    function sameId(a, b) {
        return String(a) === String(b);
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    const currentUser = JSON.parse(
        sessionStorage.getItem(SESSION_KEY) || "null"
    );

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    const isVerifiedNGO =
        currentUser.role === "ngo" &&
        currentUser.organization?.verificationStatus === "verified";

    if (!isVerifiedNGO) {
        alert("This page is available only to verified NGO accounts.");
        window.location.href = "volunteering.html";
        return;
    }

    function getMyEvents() {
        return readStorage(EVENTS_KEY).filter(event =>
            sameId(event.organizationId, currentUser.id)
        );
    }

    function getMyApplications() {
        return readStorage(APPLICATIONS_KEY).filter(application =>
            sameId(application.organizationId, currentUser.id)
        );
    }

    function updateStatistics(events, applications) {
        totalEventsEl.textContent = events.length;
        totalApplicantsEl.textContent = applications.length;

        approvedVolunteersEl.textContent = applications.filter(
            application => application.status === "approved"
        ).length;
    }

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
            const eventApplications = applications.filter(application =>
                sameId(application.eventId, event.id)
            );

            const pending = eventApplications.filter(
                application => application.status === "pending"
            ).length;

            const approved = eventApplications.filter(
                application => application.status === "approved"
            ).length;

            const image = event.image || event.imageData || event.eventImage;

            const card = document.createElement("article");
            card.className = "event-card";

            card.innerHTML = `
                ${image ? `
                    <img src="${image}" alt="${escapeHTML(event.eventTitle)}">
                ` : ""}

                <div class="event-card-content">
                    <span class="event-category">
                        ${escapeHTML(event.eventCategory || "Volunteering")}
                    </span>

                    <h3>${escapeHTML(event.eventTitle)}</h3>

                    <p>${escapeHTML(event.eventDescription)}</p>

                    <p>📍 ${escapeHTML(event.eventLocation)}</p>

                    <p>📅 ${escapeHTML(event.eventDate)}</p>

                    <p class="event-count">
                        Applicants: ${eventApplications.length}
                    </p>

                    <p>Pending: ${pending}</p>
                    <p>Approved: ${approved}</p>

                    <div class="event-card-actions">
                        <a class="manage-btn"
                           href="manage-volunteer-applications.html">
                            Manage Applications
                        </a>

                        <button class="delete-btn"
                                type="button"
                                data-delete-event="${escapeHTML(event.id)}">
                            Delete Event
                        </button>
                    </div>
                </div>
            `;

            eventsGrid.appendChild(card);
        });
    }

    eventsGrid.addEventListener("click", event => {
        const deleteButton = event.target.closest("[data-delete-event]");

        if (!deleteButton) return;

        const eventId = deleteButton.dataset.deleteEvent;

        const confirmed = confirm(
            "Are you sure you want to delete this event? Its applications will also be deleted."
        );

        if (!confirmed) return;

        const events = readStorage(EVENTS_KEY);
        const applications = readStorage(APPLICATIONS_KEY);

        const eventToDelete = events.find(item =>
            sameId(item.id, eventId) &&
            sameId(item.organizationId, currentUser.id)
        );

        if (!eventToDelete) {
            eventsMessage.textContent = "Event not found or access denied.";
            return;
        }

        const updatedEvents = events.filter(item =>
            !(
                sameId(item.id, eventId) &&
                sameId(item.organizationId, currentUser.id)
            )
        );

        const updatedApplications = applications.filter(application =>
            !(
                sameId(application.eventId, eventId) &&
                sameId(application.organizationId, currentUser.id)
            )
        );

        localStorage.setItem(EVENTS_KEY, JSON.stringify(updatedEvents));
        localStorage.setItem(
            APPLICATIONS_KEY,
            JSON.stringify(updatedApplications)
        );

        eventsMessage.textContent = "Event deleted successfully.";
        renderEvents();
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
