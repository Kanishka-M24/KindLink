
document.addEventListener("DOMContentLoaded", async () => {

    // 1. HTML ELEMENTS
    const applicationsGrid = document.getElementById("applicationsGrid");
    const emptyApplications = document.getElementById("emptyApplications");

    const totalApplications = document.getElementById("totalApplications");
    const pendingApplications = document.getElementById("pendingApplications");
    const approvedApplications = document.getElementById("approvedApplications");
    const rejectedApplications = document.getElementById("rejectedApplications");

    const filterButtons = document.querySelectorAll("[data-filter]");

    let activeFilter = "all";
    let myApplications = [];

    // 2. CHECK LOGIN
    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.href = "login.html";
        return;
    }

    // 3. FORMAT DATE
    function formatDate(dateString) {
        if (!dateString) return "Date unavailable";

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    // 4. UPDATE STATISTICS
    function updateStatistics(applications) {
        totalApplications.textContent = applications.length;

        pendingApplications.textContent =
            applications.filter(app => app.application_status === "pending").length;

        approvedApplications.textContent =
            applications.filter(app => app.application_status === "approved").length;

        rejectedApplications.textContent =
            applications.filter(app => app.application_status === "rejected").length;
    }

    // 5. CREATE APPLICATION CARD
    function createApplicationCard(application) {
        const card = document.createElement("article");
        card.className = "application-card";

        const category = document.createElement("span");
        category.className = "application-category";
        category.textContent = application.category || "Volunteering";

        const title = document.createElement("h3");
        title.textContent = application.event_title || "Volunteering Event";

        const organization = document.createElement("p");
        organization.textContent =
            "Organization: " +
            (application.organization_name || "Not available");

        const location = document.createElement("p");
        location.textContent =
            "Location: " + (application.location || "Not available");

        const appliedDate = document.createElement("p");
        appliedDate.textContent =
            "Applied on: " + formatDate(application.applied_at);

        const eventDate = document.createElement("p");
        eventDate.textContent =
            "Event date: " + formatDate(application.event_date);

        const status = document.createElement("span");
        const applicationStatus = application.application_status || "pending";

        status.className =
            "application-status " +
            (["pending", "approved", "rejected"].includes(applicationStatus)
                ? applicationStatus
                : "pending");

        status.textContent =
            applicationStatus === "approved"
                ? "Approved ✓"
                : applicationStatus === "rejected"
                    ? "Rejected"
                    : "Pending Review";

        card.append(
            category,
            title,
            organization,
            location,
            appliedDate,
            eventDate,
            status
        );

        return card;
    }

    // 6. RENDER APPLICATIONS
    function renderApplications() {
        updateStatistics(myApplications);

        const filteredApplications = myApplications.filter(application =>
            activeFilter === "all" ||
            application.application_status === activeFilter
        );

        applicationsGrid.innerHTML = "";

        if (filteredApplications.length === 0) {
            emptyApplications.hidden = false;

            const heading = emptyApplications.querySelector("h3");
            const description = emptyApplications.querySelector("p");

            if (myApplications.length === 0) {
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

        filteredApplications.forEach(application => {
            applicationsGrid.appendChild(
                createApplicationCard(application)
            );
        });
    }

    // 7. LOAD APPLICATIONS FROM SUPABASE
    async function loadApplications() {
        const { data, error } = await supabaseClient.rpc(
            "get_my_volunteer_applications_v2"
        );

        if (error) {
            console.error("Applications loading error:", error);
            alert("Unable to load your applications. Please refresh the page.");
            return;
        }

        myApplications = data || [];
        renderApplications();
    }

    // 8. FILTER BUTTONS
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

    // 9. INITIAL LOAD
    await loadApplications();

});
