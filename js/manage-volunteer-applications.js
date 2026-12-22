
document.addEventListener("DOMContentLoaded", async () => {

    // 1. HTML ELEMENTS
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
    let applications = [];

    // 2. CHECK LOGIN
    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.href = "login.html";
        return;
    }

    // 3. MESSAGE
    function showMessage(message, type = "") {
        manageMessage.textContent = message;
        manageMessage.className = "manage-message " + type;
    }

    // 4. FORMAT DATE
    function formatDate(value) {
        if (!value) return "Not available";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    // 5. UPDATE STATISTICS
    function updateStatistics() {
        totalApplicants.textContent = applications.length;

        pendingApplicants.textContent =
            applications.filter(a => a.application_status === "pending").length;

        approvedApplicants.textContent =
            applications.filter(a => a.application_status === "approved").length;

        rejectedApplicants.textContent =
            applications.filter(a => a.application_status === "rejected").length;
    }

    // 6. POPULATE EVENT FILTER
    function populateEventFilter() {
        const previousValue = eventFilter.value;

        const events = [
            ...new Map(
                applications.map(app => [
                    app.event_id,
                    {
                        id: app.event_id,
                        title: app.event_title
                    }
                ])
            ).values()
        ];

        eventFilter.innerHTML = "";

        const allOption = document.createElement("option");
        allOption.value = "all";
        allOption.textContent = "All Events";
        eventFilter.appendChild(allOption);

        events.forEach(event => {
            const option = document.createElement("option");
            option.value = event.id;
            option.textContent = event.title;
            eventFilter.appendChild(option);
        });

        if ([...eventFilter.options].some(option =>
            option.value === previousValue
        )) {
            eventFilter.value = previousValue;
        }
    }

    // 7. CREATE APPLICATION CARD
    function createApplicationCard(application) {
        const card = document.createElement("article");
        card.className = "manage-application-card";

        const role = document.createElement("span");
        role.className = "applicant-role";
        role.textContent =
            application.volunteer_role === "ngo"
                ? "NGO Applicant"
                : "Individual Applicant";

        const title = document.createElement("h3");
        title.textContent =
            application.volunteer_name || "KindLink Volunteer";

        const eventTitle = document.createElement("p");
        eventTitle.textContent =
            "Event: " + (application.event_title || "Volunteering Event");

        const email = document.createElement("p");
        email.textContent =
            "Email: " + (application.volunteer_email || "Not provided");

        const phone = document.createElement("p");
        phone.textContent =
            "Phone: " + (application.volunteer_phone || "Not provided");

        const appliedDate = document.createElement("p");
        appliedDate.textContent =
            "Applied on: " + formatDate(application.applied_at);

        const status = document.createElement("span");
        const currentStatus = application.application_status || "pending";

        status.className =
            "applicant-status " + currentStatus;

        status.textContent =
            currentStatus.charAt(0).toUpperCase() +
            currentStatus.slice(1);

        card.append(
            role,
            title,
            eventTitle,
            email,
            phone,
            appliedDate,
            status
        );

        if (currentStatus === "pending") {
            const actions = document.createElement("div");
            actions.className = "applicant-actions";

            const approveButton = document.createElement("button");
            approveButton.type = "button";
            approveButton.className = "approve-button";
            approveButton.textContent = "Approve";

            approveButton.addEventListener("click", () => {
                updateApplication(application, "approved");
            });

            const rejectButton = document.createElement("button");
            rejectButton.type = "button";
            rejectButton.className = "reject-button";
            rejectButton.textContent = "Reject";

            rejectButton.addEventListener("click", () => {
                updateApplication(application, "rejected");
            });

            actions.append(approveButton, rejectButton);
            card.appendChild(actions);
        }

        return card;
    }

    // 8. APPROVE / REJECT APPLICATION
    async function updateApplication(application, newStatus) {
        const confirmed = confirm(
            newStatus === "approved"
                ? "Are you sure you want to approve this volunteer?"
                : "Are you sure you want to reject this application?"
        );

        if (!confirmed) return;

        showMessage("Updating application...");

        const { data, error } = await supabaseClient.rpc(
            "respond_to_volunteer_application",
            {
                p_application_id: application.application_id,
                p_decision: newStatus
            }
        );

        if (error) {
            console.error("Application update error:", error);
            showMessage(
                error.message || "Unable to update application.",
                "error"
            );
            return;
        }

        if (data !== true) {
            showMessage("Application could not be updated.", "error");
            return;
        }

        showMessage(
            newStatus === "approved"
                ? "Volunteer application approved successfully!"
                : "Volunteer application rejected successfully!",
            "success"
        );

        await loadApplications();
    }

    // 9. RENDER APPLICATIONS
    function renderApplications() {
        updateStatistics();
        populateEventFilter();

        const selectedEvent = eventFilter.value;
        const searchText = applicantSearch.value.trim().toLowerCase();

        const filteredApplications = applications.filter(application => {
            const matchesStatus =
                activeFilter === "all" ||
                application.application_status === activeFilter;

            const matchesEvent =
                selectedEvent === "all" ||
                application.event_id === selectedEvent;

            const searchableText = [
                application.volunteer_name,
                application.volunteer_email,
                application.volunteer_phone,
                application.event_title
            ].join(" ").toLowerCase();

            return matchesStatus &&
                matchesEvent &&
                searchableText.includes(searchText);
        });

        applicationsGrid.innerHTML = "";

        if (filteredApplications.length === 0) {
            noApplications.hidden = false;
            return;
        }

        noApplications.hidden = true;

        filteredApplications.forEach(application => {
            applicationsGrid.appendChild(
                createApplicationCard(application)
            );
        });
    }

    // 10. LOAD APPLICATIONS FROM SUPABASE
    async function loadApplications() {
        showMessage("Loading volunteer applications...");

        const { data, error } = await supabaseClient.rpc(
            "get_ngo_volunteer_applications_v2"
        );

        if (error) {
            console.error("Applications loading error:", error);
            showMessage(
                "Unable to load applications. Please refresh the page.",
                "error"
            );
            return;
        }

        applications = data || [];

        showMessage("");
        renderApplications();
    }

    // 11. STATUS FILTERS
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

    // 12. EVENT FILTER AND SEARCH
    eventFilter.addEventListener("change", renderApplications);
    applicantSearch.addEventListener("input", renderApplications);

    // 13. INITIAL LOAD
    await loadApplications();

});
