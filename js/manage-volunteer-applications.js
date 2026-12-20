
document.addEventListener("DOMContentLoaded", () => {

    const APPLICATIONS_KEY = "kindlinkVolunteerApplications";
    const EVENTS_KEY = "kindlinkVolunteeringEvents";

    const applicationsGrid = document.getElementById("manageApplicationsGrid");
    const noApplications = document.getElementById("noApplications");

    const totalApplicants = document.getElementById("totalApplicants");
    const pendingApplicants = document.getElementById("pendingApplicants");
    const approvedApplicants = document.getElementById("approvedApplicants");
    const rejectedApplicants = document.getElementById("rejectedApplicants");

    const eventFilter = document.getElementById("eventFilter");
    const applicantSearch = document.getElementById("applicantSearch");
    const manageMessage = document.getElementById("manageMessage");

    const filterButtons = document.querySelectorAll("[data-filter]");

    let activeFilter = "all";

    // =====================================
    // 1. CURRENT USER
    // =====================================

    function getCurrentUser() {
        try {
            return JSON.parse(
                sessionStorage.getItem("kindlinkCurrentUser") || "null"
            );
        } catch (error) {
            return null;
        }
    }

    const currentUser = getCurrentUser();

    function isVerifiedNGO(user) {
        return user &&
            user.role === "ngo" &&
            user.organization?.verificationStatus === "verified";
    }

    // =====================================
    // 2. STORAGE
    // =====================================

    function readStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    function saveApplications(applications) {
        try {
            localStorage.setItem(
                APPLICATIONS_KEY,
                JSON.stringify(applications)
            );
            return true;
        } catch (error) {
            return false;
        }
    }

    // =====================================
    // 3. MESSAGE
    // =====================================

    function showMessage(message, type) {
        manageMessage.textContent = message;
        manageMessage.className = "manage-message " + type;

        setTimeout(() => {
            manageMessage.textContent = "";
            manageMessage.className = "manage-message";
        }, 3500);
    }

    // =====================================
    // 4. ORGANIZATION EVENTS
    // =====================================

    function getMyEvents() {
        if (!currentUser) return [];

        return readStorage(EVENTS_KEY).filter(event =>
            String(event.organizationId) === String(currentUser.id)
        );
    }

    function populateEventFilter(events) {
        const previousValue = eventFilter.value;

        eventFilter.innerHTML = '<option value="all">All Events</option>';

        events.forEach(event => {
            const option = document.createElement("option");
            option.value = String(event.id);
            option.textContent = event.eventTitle;
            eventFilter.appendChild(option);
        });

        if (
            [...eventFilter.options].some(option =>
                option.value === previousValue
            )
        ) {
            eventFilter.value = previousValue;
        }
    }

    // =====================================
    // 5. APPLICATIONS
    // =====================================

    function getMyApplications() {
        const myEventIds = getMyEvents().map(event =>
            String(event.id)
        );

        return readStorage(APPLICATIONS_KEY).filter(application =>
            myEventIds.includes(String(application.eventId)) &&
            String(application.organizationId) === String(currentUser.id)
        );
    }

    // =====================================
    // 6. STATISTICS
    // =====================================

    function updateStatistics(applications) {
        totalApplicants.textContent = applications.length;

        pendingApplicants.textContent =
            applications.filter(app => app.status === "pending").length;

        approvedApplicants.textContent =
            applications.filter(app => app.status === "approved").length;

        rejectedApplicants.textContent =
            applications.filter(app => app.status === "rejected").length;
    }

    // =====================================
    // 7. DATE FORMAT
    // =====================================

    function formatDate(dateString) {
        if (!dateString) return "Not available";

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) return "Not available";

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    // =====================================
    // 8. APPLICATION CARD
    // =====================================

    function createApplicationCard(application) {
        const card = document.createElement("article");
        card.className = "manage-application-card";

        const role = document.createElement("span");
        role.className = "applicant-role";
        role.textContent =
            application.applicantRole === "ngo"
                ? "NGO Applicant"
                : "Individual Applicant";

        const title = document.createElement("h3");
        title.textContent =
            application.applicantName || "KindLink Volunteer";

        const eventTitle = document.createElement("p");
        eventTitle.textContent =
            "Event: " + (application.eventTitle || "Volunteering Event");

        const email = document.createElement("p");
        email.textContent =
            "Email: " + (application.applicantEmail || "Not provided");

        const phone = document.createElement("p");
        phone.textContent =
            "Phone: " + (application.applicantPhone || "Not provided");

        const appliedDate = document.createElement("p");
        appliedDate.textContent =
            "Applied on: " + formatDate(application.appliedAt);

        const status = document.createElement("span");
        status.className = "applicant-status " + application.status;
        status.textContent =
            application.status.charAt(0).toUpperCase() +
            application.status.slice(1);

        card.append(role, title, eventTitle, email, phone, appliedDate, status);

        if (application.status === "pending") {
            const actions = document.createElement("div");
            actions.className = "applicant-actions";

            const approveButton = document.createElement("button");
            approveButton.type = "button";
            approveButton.className = "approve-button";
            approveButton.textContent = "Approve";

            approveButton.addEventListener("click", () => {
                updateApplication(application.id, "approved");
            });

            const rejectButton = document.createElement("button");
            rejectButton.type = "button";
            rejectButton.className = "reject-button";
            rejectButton.textContent = "Reject";

            rejectButton.addEventListener("click", () => {
                updateApplication(application.id, "rejected");
            });

            actions.append(approveButton, rejectButton);
            card.appendChild(actions);
        }

        return card;
    }

    // =====================================
    // 9. APPROVE / REJECT
    // =====================================

    function updateApplication(applicationId, newStatus) {
        if (!isVerifiedNGO(currentUser)) {
            showMessage(
                "Only verified organizations can manage applications.",
                "error"
            );
            return;
        }

        const applications = readStorage(APPLICATIONS_KEY);

        const application = applications.find(item =>
            String(item.id) === String(applicationId)
        );

        if (!application) {
            showMessage("Application not found.", "error");
            return;
        }

        const myEvent = getMyEvents().some(event =>
            String(event.id) === String(application.eventId)
        );

        if (
            !myEvent ||
            String(application.organizationId) !== String(currentUser.id)
        ) {
            showMessage(
                "You are not authorized to manage this application.",
                "error"
            );
            return;
        }

        if (application.status !== "pending") {
            showMessage(
                "This application has already been reviewed.",
                "error"
            );
            return;
        }

        if (newStatus === "approved") {
            const event = getMyEvents().find(item =>
                String(item.id) === String(application.eventId)
            );

            const approvedCount = applications.filter(item =>
                String(item.eventId) === String(application.eventId) &&
                item.status === "approved"
            ).length;

            if (event && approvedCount >= Number(event.volunteerCount)) {
                showMessage(
                    "The required volunteer capacity has already been reached.",
                    "error"
                );
                return;
            }
        }

        const confirmed = confirm(
            newStatus === "approved"
                ? "Are you sure you want to approve this volunteer?"
                : "Are you sure you want to reject this application?"
        );

        if (!confirmed) return;

        application.status = newStatus;
        application.reviewedAt = new Date().toISOString();
        application.reviewedBy = currentUser.id;

        if (!saveApplications(applications)) {
            showMessage("Unable to save your decision.", "error");
            return;
        }

        showMessage(
            newStatus === "approved"
                ? "Volunteer application approved successfully!"
                : "Volunteer application rejected.",
            "success"
        );

        renderApplications();
    }

    // =====================================
    // 10. RENDER
    // =====================================

    function renderApplications() {
        const events = getMyEvents();
        const applications = getMyApplications();

        updateStatistics(applications);
        populateEventFilter(events);

        const selectedEvent = eventFilter.value;
        const searchText = applicantSearch.value.trim().toLowerCase();

        const filteredApplications = applications.filter(application => {
            const matchesStatus =
                activeFilter === "all" ||
                application.status === activeFilter;

            const matchesEvent =
                selectedEvent === "all" ||
                String(application.eventId) === selectedEvent;

            const matchesSearch =
                (application.applicantName || "").toLowerCase().includes(searchText) ||
                (application.applicantEmail || "").toLowerCase().includes(searchText) ||
                (application.eventTitle || "").toLowerCase().includes(searchText);

            return matchesStatus && matchesEvent && matchesSearch;
        });

        applicationsGrid.innerHTML = "";

        if (filteredApplications.length === 0) {
            noApplications.hidden = false;
            return;
        }

        noApplications.hidden = true;

        filteredApplications
            .slice()
            .reverse()
            .forEach(application => {
                applicationsGrid.appendChild(
                    createApplicationCard(application)
                );
            });
    }

    // =====================================
    // 11. FILTERS AND SEARCH
    // =====================================

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            activeFilter = button.dataset.filter;

            filterButtons.forEach(item =>
                item.classList.remove("active")
            );

            button.classList.add("active");
            renderApplications();
        });
    });

    eventFilter.addEventListener("change", renderApplications);
    applicantSearch.addEventListener("input", renderApplications);

    // =====================================
    // 12. LOGIN CHECK
    // =====================================

    if (!currentUser) {
        alert("Please sign in to manage volunteer applications.");
        window.location.href = "login.html";
        return;
    }

    if (!isVerifiedNGO(currentUser)) {
        alert("This page is available only to verified NGO accounts.");
        window.location.href = "volunteering.html";
        return;
    }

    renderApplications();

    window.addEventListener("storage", renderApplications);

});

