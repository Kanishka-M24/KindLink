
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // ELEMENTS
    // =====================================

    const reportsGrid = document.getElementById("myReportsGrid");
    const emptyReports = document.getElementById("emptyReports");
    const reportsMessage = document.getElementById("reportsMessage");
    const reportSearch = document.getElementById("reportSearch");

    const totalReports = document.getElementById("totalReports");
    const pendingReports = document.getElementById("pendingReports");
    const reviewedReports = document.getElementById("reviewedReports");
    const resolvedReports = document.getElementById("resolvedReports");

    const filterButtons = document.querySelectorAll(".filter-btn");

    // =====================================
    // STORAGE
    // =====================================

    const currentUser = JSON.parse(
        sessionStorage.getItem("kindlinkCurrentUser") || "null"
    );

    const STORAGE_KEY = "kindlinkFoodConcerns";

    let activeFilter = "all";
    let searchTerm = "";

    // =====================================
    // LOGIN CHECK
    // =====================================

    if (!currentUser) {
        window.location.href =
            "login.html?next=my-reports.html";
        return;
    }

    // =====================================
    // LOAD REPORTS
    // =====================================

    function getReports() {
        try {
            const reports = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );

            return Array.isArray(reports) ? reports : [];

        } catch (error) {
            console.error("Unable to load reports:", error);
            return [];
        }
    }

    function getMyReports() {
        return getReports().filter(report =>
            String(report.reporterId) === String(currentUser.id)
        );
    }

    // =====================================
    // DATE FORMATTING
    // =====================================

    function formatDate(value) {
        if (!value) {
            return "Not provided";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not provided";
        }

        return date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    }

    // =====================================
    // STATUS FORMATTING
    // =====================================

    function getStatus(report) {
        const status = String(report.status || "pending").toLowerCase();

        if (["pending", "reviewed", "resolved"].includes(status)) {
            return status;
        }

        return "pending";
    }

    // =====================================
    // STATISTICS
    // =====================================

    function updateStatistics(reports) {
        totalReports.textContent = reports.length;

        pendingReports.textContent = reports.filter(
            report => getStatus(report) === "pending"
        ).length;

        reviewedReports.textContent = reports.filter(
            report => getStatus(report) === "reviewed"
        ).length;

        resolvedReports.textContent = reports.filter(
            report => getStatus(report) === "resolved"
        ).length;
    }

    // =====================================
    // CREATE REPORT CARD
    // =====================================

    function createReportCard(report) {
        const card = document.createElement("article");
        card.className = "report-card";

        const title = document.createElement("h3");
        title.textContent = report.foodName || "Food donation";

        const category = document.createElement("p");
        category.innerHTML = "<strong>Concern:</strong> ";

        const categoryText = document.createTextNode(
            report.category || "Not specified"
        );

        category.appendChild(categoryText);

        const description = document.createElement("p");
        description.innerHTML = "<strong>Description:</strong> ";

        description.appendChild(
            document.createTextNode(
                report.description || "No description provided."
            )
        );

        const date = document.createElement("p");
        date.innerHTML = "<strong>Reported on:</strong> ";

        date.appendChild(
            document.createTextNode(formatDate(report.createdAt))
        );

        const status = document.createElement("span");
        const reportStatus = getStatus(report);

        status.className = `report-status ${reportStatus}`;
        status.textContent = reportStatus;

        card.append(
            title,
            category,
            description,
            date,
            status
        );

        return card;
    }

    // =====================================
    // FILTER AND SEARCH
    // =====================================

    function getFilteredReports(reports) {
        return reports.filter(report => {

            const matchesFilter =
                activeFilter === "all" ||
                getStatus(report) === activeFilter;

            const searchableText = [
                report.foodName,
                report.category,
                report.description
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchTerm);

            return matchesFilter && matchesSearch;
        });
    }

    // =====================================
    // RENDER REPORTS
    // =====================================

    function renderReports() {
        const reports = getMyReports();

        updateStatistics(reports);

        const filteredReports = getFilteredReports(reports);

        reportsGrid.innerHTML = "";

        if (filteredReports.length === 0) {
            emptyReports.hidden = false;

            if (reports.length === 0) {
                reportsMessage.textContent = "";
            } else {
                reportsMessage.textContent =
                    "No reports match your current search or filter.";
            }

            return;
        }

        emptyReports.hidden = true;
        reportsMessage.textContent = "";

        filteredReports.forEach(report => {
            reportsGrid.appendChild(createReportCard(report));
        });
    }

    // =====================================
    // FILTER BUTTON EVENTS
    // =====================================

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

    // =====================================
    // SEARCH EVENT
    // =====================================

    reportSearch.addEventListener("input", () => {
        searchTerm = reportSearch.value.trim().toLowerCase();
        renderReports();
    });

    // =====================================
    // STORAGE UPDATES
    // =====================================

    window.addEventListener("storage", event => {
        if (event.key === STORAGE_KEY) {
            renderReports();
        }
    });

    // =====================================
    // INITIAL LOAD
    // =====================================

    renderReports();

});
