
document.addEventListener("DOMContentLoaded", () => {
    const totalEventsEl = document.getElementById("totalEvents");
    const totalApplicantsEl = document.getElementById("totalApplicants");
    const approvedVolunteersEl = document.getElementById("approvedVolunteers");
    const eventsGrid = document.getElementById("myEventsGrid");
    const emptyEvents = document.getElementById("emptyEvents");
    const eventsMessage = document.getElementById("eventsMessage");

    let currentEvents = [];

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function formatDate(value) {
        if (!value) return "Date not available";

        return new Date(value).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    async function checkAccess() {
        const { data: { user }, error } =
            await supabaseClient.auth.getUser();

        if (error || !user) {
            window.location.href = "login.html";
            return false;
        }

        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("role, verification_status")
                .eq("id", user.id)
                .single();

        if (
            profileError ||
            profile.role !== "ngo" ||
            profile.verification_status !== "verified"
        ) {
            alert("This page is available only to verified NGO accounts.");
            window.location.href = "volunteering.html";
            return false;
        }

        return true;
    }

    function updateStatistics(events) {
        totalEventsEl.textContent = events.length;

        totalApplicantsEl.textContent = events.reduce(
            (sum, event) => sum + Number(event.application_count || 0), 0
        );

        approvedVolunteersEl.textContent = events.reduce(
            (sum, event) => sum + Number(event.approved_count || 0), 0
        );
    }

    async function renderEvents() {
        eventsMessage.textContent = "";
        eventsGrid.innerHTML = "";

        const { data, error } =
            await supabaseClient.rpc("get_my_ngo_events");

        if (error) {
            eventsMessage.textContent =
                "Unable to load your events: " + error.message;
            emptyEvents.hidden = true;
            return;
        }

        currentEvents = data || [];

        updateStatistics(currentEvents);

        if (currentEvents.length === 0) {
            emptyEvents.hidden = false;
            return;
        }

        emptyEvents.hidden = true;

        for (const event of currentEvents) {
            let imageURL = "";

            if (event.image_path) {
                const { data: imageData } =
                    await supabaseClient.storage
                        .from("event-images")
                        .createSignedUrl(event.image_path, 3600);

                imageURL = imageData?.signedUrl || "";
            }

            const isClosed = event.status === "closed";

            const card = document.createElement("article");
            card.className = "event-card";

            card.innerHTML = `
                ${imageURL ? `
                    <img src="${escapeHTML(imageURL)}"
                         alt="${escapeHTML(event.event_title)}">
                ` : ""}

                <div class="event-card-content">
                    <span class="event-category">
                        ${escapeHTML(event.category || "Volunteering")}
                    </span>

                    <span class="event-status ${isClosed ? "closed" : "open"}">
                        ${isClosed ? "Closed" : "Open"}
                    </span>

                    <h3>${escapeHTML(event.event_title)}</h3>

                    <p>${escapeHTML(event.description)}</p>

                    <p>📍 ${escapeHTML(event.location)}</p>

                    <p>📅 ${formatDate(event.event_date)}</p>

                    <p class="event-count">
                        Applicants: ${Number(event.application_count || 0)}
                    </p>

                    <p>Pending: ${Number(event.pending_count || 0)}</p>

                    <p>Approved: ${Number(event.approved_count || 0)}</p>

                    <div class="event-card-actions">
                        <a class="manage-btn"
                           href="manage-volunteer-applications.html">
                            Manage Applications
                        </a>

                        <button
                            class="toggle-event-btn"
                            type="button"
                            data-toggle-event="${escapeHTML(event.id)}">
                            ${isClosed ? "Reopen Event" : "Close Event"}
                        </button>
                    </div>
                </div>
            `;

            eventsGrid.appendChild(card);
        }
    }

    eventsGrid.addEventListener("click", async event => {
        const button = event.target.closest("[data-toggle-event]");

        if (!button) return;

        const eventId = button.dataset.toggleEvent;

        const selectedEvent = currentEvents.find(
            item => String(item.id) === String(eventId)
        );

        if (!selectedEvent) return;

        const isClosed = selectedEvent.status === "closed";

        const confirmed = confirm(
            isClosed
                ? "Do you want to reopen this event?"
                : "Do you want to close this event? Volunteers will no longer be able to apply."
        );

        if (!confirmed) return;

        button.disabled = true;

        const newStatus = isClosed ? "published" : "closed";

        const { error } = await supabaseClient.rpc(
            "update_my_event_status",
            {
                p_event_id: eventId,
                p_new_status: newStatus
            }
        );

        button.disabled = false;

        if (error) {
            eventsMessage.textContent =
                "Unable to update event: " + error.message;
            return;
        }

        eventsMessage.textContent = isClosed
            ? "Event reopened successfully."
            : "Event closed successfully.";

        await renderEvents();
    });

    async function initializePage() {
        const hasAccess = await checkAccess();

        if (!hasAccess) return;

        await renderEvents();
    }

    initializePage();
});
