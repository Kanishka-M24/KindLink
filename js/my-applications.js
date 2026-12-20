
document.addEventListener("DOMContentLoaded", () => {

    const APPLICATIONS_KEY = "kindlinkVolunteerApplications";
    const EVENTS_KEY = "kindlinkVolunteeringEvents";

    const applicationsGrid = document.getElementById("applicationsGrid");
    const emptyApplications = document.getElementById("emptyApplications");

    const totalApplications = document.getElementById("totalApplications");
    const pendingApplications = document.getElementById("pendingApplications");
    const approvedApplications = document.getElementById("approvedApplications");
    const rejectedApplications = document.getElementById("rejectedApplications");

    const filterButtons = document.querySelectorAll("[data-filter]");

    let activeFilter = "all";

    function getCurrentUser() {
        try {
            return JSON.parse(
                sessionStorage.getItem("kindlinkCurrentUser") || "null"
            );
        } catch (error) {
            return null;
        }
    }

    function readStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    function getMyApplications() {
        const user = getCurrentUser();

        if (!user) return [];

        return readStorage(APPLICATIONS_KEY).filter(application =>
            String(application.userId) === String(user.id)
        );
    }

    function formatDate(dateString) {
        if (!dateString) return "Date unavailable";

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) return "Date unavailable";

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function updateStatistics(applications) {
        totalApplications.textContent = applications.length;

        pendingApplications.textContent =
            applications.filter(app => app.status === "pending").length;

        approvedApplications.textContent =
            applications.filter(app => app.status === "approved").length;

        rejectedApplications.textContent =
            applications.filter(app => app.status === "rejected").length;
    }

    function createApplicationCard(application, events) {
        const card = document.createElement("article");
        card.className = "application-card";

        const event = events.find(item =>
            String(item.id) === String(application.eventId)
        );

        const category = document.createElement("span");
        category.className = "application-category";
        category.textContent = event?.eventCategory || "Volunteering";

        const title = document.createElement("h3");
        title.textContent = application.eventTitle || "Volunteering Event";

        const organization = document.createElement("p");
        organization.textContent =
            "Organization: " +
            (application.organizationName || "Not available");

        const appliedDate = document.createElement("p");
        appliedDate.textContent =
            "Applied on: " + formatDate(application.appliedAt);

        const eventDate = document.createElement("p");
        eventDate.textContent =
            "Event date: " + formatDate(event?.eventDate);

        const status = document.createElement("span");
        status.className =
            "application-status " +
            (["pending", "approved", "rejected"].includes(application.status)
                ? application.status
                : "pending");

        status.textContent =
            application.status === "approved"
                ? "Approved ✓"
                : application.status === "rejected"
                    ? "Rejected"
                    : "Pending Review";

        card.append(category, title, organization, appliedDate, eventDate, status);

        return card;
    }

    function renderApplications() {
        const applications = getMyApplications();
        const events = readStorage(EVENTS_KEY);

        updateStatistics(applications);

        const filteredApplications = applications.filter(application =>
            activeFilter === "all" || application.status === activeFilter
        );

        applicationsGrid.innerHTML = "";

        if (filteredApplications.length === 0) {
            emptyApplications.hidden = false;

            const heading = emptyApplications.querySelector("h3");
            const description = emptyApplications.querySelector("p");

            if (applications.length === 0) {
                heading.textContent = "No Applications Yet";
                description.textContent =
                    "You haven't applied for any volunteering opportunities.";
            } else {
                heading.textContent = "No Matching Applications";
                description.textContent =
                    "There are no applications in this category.";
            }

            return;
        }

        emptyApplications.hidden = true;

        filteredApplications
            .slice()
            .reverse()
            .forEach(application => {
                applicationsGrid.appendChild(
                    createApplicationCard(application, events)
                );
            });
    }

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

    const currentUser = getCurrentUser();

    if (!currentUser) {
        alert("Please sign in to view your applications.");
        window.location.href = "login.html";
        return;
    }

    renderApplications();

    window.addEventListener("storage", renderApplications);

});
