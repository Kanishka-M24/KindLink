
document.addEventListener("DOMContentLoaded", async () => {

    // 1. HTML ELEMENTS
    const reportsGrid = document.getElementById("myReportsGrid");
    const emptyReports = document.getElementById("emptyReports");
    const reportsMessage = document.getElementById("reportsMessage");
    const reportSearch = document.getElementById("reportSearch");

    const totalReports = document.getElementById("totalReports");
    const pendingReports = document.getElementById("pendingReports");
    const reviewedReports = document.getElementById("reviewedReports");
    const resolvedReports = document.getElementById("resolvedReports");

    const filterButtons = document.querySelectorAll(".filter-btn");

    let activeFilter = "all";
    let searchTerm = "";
    let myReports = [];

    // 2. CHECK LOGIN
    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.href = "login.html?next=my-reports.html";
        return;
    }

    // 3. FORMAT DATE
    function formatDate(value) {
        if (!value) return "Not provided";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not provided";
        }

        return date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    }

    // 4. GET STATUS
    function getStatus(report) {
        const status = String(report.status || "pending").toLowerCase();

        return ["pending", "reviewed", "resolved"].includes(status)
            ? status
            : "pending";
    }

    // 5. UPDATE STATISTICS
    function updateStatistics(reports) {
        totalReports.textContent = reports.length;

        pendingReports.textContent =
            reports.filter(r => getStatus(r) === "pending").length;

        reviewedReports.textContent =
            reports.filter(r => getStatus(r) === "reviewed").length;

        resolvedReports.textContent =
            reports.filter(r => getStatus(r) === "resolved").length;
    }

    // 6. CREATE REPORT CARD
    function createReportCard(report) {
        const card = document.createElement("article");
        card.className = "report-card";

        const title = document.createElement("h3");
        title.textContent = report.food_name || "Food donation";

        const category = document.createElement("p");
        const categoryLabel = document.createElement("strong");
        categoryLabel.textContent = "Concern: ";
        category.append(
            categoryLabel,
            document.createTextNode(report.category || "Not specified")
        );

        const description = document.createElement("p");
        const descriptionLabel = document.createElement("strong");
        descriptionLabel.textContent = "Description: ";
        description.append(
            descriptionLabel,
            document.createTextNode(
                report.description || "No description provided."
            )
        );

        const date = document.createElement("p");
        const dateLabel = document.createElement("strong");
        dateLabel.textContent = "Reported on: ";
        date.append(
            dateLabel,
            document.createTextNode(formatDate(report.created_at))
        );

        const status = document.createElement("span");
        const reportStatus = getStatus(report);
        status.className = `report-status ${reportStatus}`;
        status.textContent = reportStatus;

        card.append(title, category, description, date, status);

        return card;
    }

    // 7. FILTER AND SEARCH
    function getFilteredReports() {
        return myReports.filter(report => {
            const matchesFilter =
                activeFilter === "all" ||
                getStatus(report) === activeFilter;

            const searchableText = [
                report.food_name,
                report.category,
                report.description
            ].join(" ").toLowerCase();

            return matchesFilter &&
                searchableText.includes(searchTerm);
        });
    }

    // 8. RENDER REPORTS
    function renderReports() {
        updateStatistics(myReports);

        const filteredReports = getFilteredReports();
        reportsGrid.innerHTML = "";

        if (filteredReports.length === 0) {
            emptyReports.hidden = false;

            reportsMessage.textContent = myReports.length === 0
                ? ""
                : "No reports match your current search or filter.";

            return;
        }

        emptyReports.hidden = true;
        reportsMessage.textContent = "";

        filteredReports.forEach(report => {
            reportsGrid.appendChild(createReportCard(report));
        });
    }

    // 9. LOAD REPORTS FROM SUPABASE
    async function loadMyReports() {
        reportsMessage.textContent = "Loading your reports...";

        const { data, error } = await supabaseClient.rpc(
            "get_my_food_concern_reports"
        );

        if (error) {
            console.error("My reports loading error:", error);
            reportsMessage.textContent =
                "Unable to load reports. Please refresh the page.";
            return;
        }

        myReports = data || [];
        reportsMessage.textContent = "";

        renderReports();
    }

    // 10. FILTER BUTTONS
    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(item =>
                item.classList.remove("active")
            );

            button.classList.add("active");
            activeFilter = button.dataset.filter;

            renderReports();
        });
    });

    // 11. SEARCH
    reportSearch.addEventListener("input", () => {
        searchTerm = reportSearch.value.trim().toLowerCase();
        renderReports();
    });

    // 12. INITIAL LOAD
    await loadMyReports();

});
