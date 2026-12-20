
document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "/api/admin/food-reports";

    const reportsGrid = document.getElementById("adminReportsGrid");
    const emptyReports = document.getElementById("emptyReports");
    const reportsMessage = document.getElementById("reportsMessage");
    const reportSearch = document.getElementById("reportSearch");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const logoutButton = document.getElementById("adminLogoutBtn");

    const totalReports = document.getElementById("totalReports");
    const pendingReports = document.getElementById("pendingReports");
    const reviewedReports = document.getElementById("reviewedReports");
    const resolvedReports = document.getElementById("resolvedReports");

    let reports = [];
    let activeFilter = "all";

    // Create safe HTML elements using textContent.
    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;
    }

    // Load reports from the authenticated backend.
    async function loadReports() {
        reportsMessage.textContent = "Loading reports...";
        reportsGrid.replaceChildren();

        try {
            const response = await fetch(API_URL, {
                method: "GET",
                credentials: "include"
            });

            if (response.status === 401 || response.status === 403) {
                window.location.href = "admin-login.html";
                return;
            }

            if (!response.ok) {
                throw new Error("Unable to retrieve reports.");
            }

            const data = await response.json();

            reports = Array.isArray(data) ? data : data.reports;

            if (!Array.isArray(reports)) {
                throw new Error("Invalid report data received.");
            }

            reportsMessage.textContent = "";
            updateStatistics();
            renderReports();

        } catch (error) {
            console.error(error);
            reportsMessage.textContent =
                "Unable to load reports. Please check the backend connection.";
            emptyReports.hidden = true;
        }
    }

    // Update report statistics.
    function updateStatistics() {
        totalReports.textContent = reports.length;

        pendingReports.textContent =
            reports.filter(report => report.status === "pending").length;

        reviewedReports.textContent =
            reports.filter(report => report.status === "reviewed").length;

        resolvedReports.textContent =
            reports.filter(report => report.status === "resolved").length;
    }

    // Format report date.
    function formatDate(dateValue) {
        if (!dateValue) return "Not available";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    // Create a report card.
    function createReportCard(report) {
        const card = createElement("article", "admin-report-card");

        const top = createElement("div", "report-card-top");
        const heading = document.createElement("div");

        heading.appendChild(
            createElement("h3", "", report.foodName || "Unnamed Food")
        );

        heading.appendChild(
            createElement("span", "report-category",
                (report.category || "Other").replaceAll("-", " ")
            )
        );

        const status = createElement(
            "span",
            `report-status ${report.status}`,
            report.status
        );

        top.append(heading, status);

        const description = createElement(
            "p",
            "report-description",
            report.description || "No description provided."
        );

        const meta = createElement("div", "report-meta");

        const reporter = createElement("p");
        reporter.appendChild(createElement("strong", "", "Reported by: "));
        reporter.append(
            document.createTextNode(report.reporterName || "Unknown")
        );

        const email = createElement("p");
        email.appendChild(createElement("strong", "", "Email: "));
        email.append(
            document.createTextNode(report.reporterEmail || "Not available")
        );

        const date = createElement("p");
        date.appendChild(createElement("strong", "", "Submitted: "));
        date.append(
            document.createTextNode(formatDate(report.createdAt))
        );

        meta.append(reporter, email, date);

        const actions = createElement("div", "report-actions");

        if (report.status === "pending") {
            const reviewedButton = createElement(
                "button",
                "mark-reviewed",
                "Mark as Reviewed"
            );

            reviewedButton.type = "button";
            reviewedButton.addEventListener("click", () => {
                updateReportStatus(report.id, "reviewed");
            });

            actions.appendChild(reviewedButton);
        }

        if (report.status === "pending" || report.status === "reviewed") {
            const resolvedButton = createElement(
                "button",
                "mark-resolved",
                "Mark as Resolved"
            );

            resolvedButton.type = "button";
            resolvedButton.addEventListener("click", () => {
                updateReportStatus(report.id, "resolved");
            });

            actions.appendChild(resolvedButton);
        }

        card.append(top, description, meta, actions);

        return card;
    }

    // Display filtered reports.
    function renderReports() {
        const searchTerm = reportSearch.value.trim().toLowerCase();

        const filteredReports = reports.filter(report => {
            const matchesFilter =
                activeFilter === "all" || report.status === activeFilter;

            const searchableText = [
                report.foodName,
                report.reporterName,
                report.reporterEmail,
                report.category,
                report.description
            ].join(" ").toLowerCase();

            return matchesFilter && searchableText.includes(searchTerm);
        });

        reportsGrid.replaceChildren();

        filteredReports.forEach(report => {
            reportsGrid.appendChild(createReportCard(report));
        });

        emptyReports.hidden = filteredReports.length !== 0;
    }

    // Update status through the backend.
    async function updateReportStatus(reportId, newStatus) {
        if (!["reviewed", "resolved"].includes(newStatus)) {
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to mark this report as ${newStatus}?`
        );

        if (!confirmed) return;

        try {
            reportsMessage.textContent = "Updating report...";

            const response = await fetch(
                `${API_URL}/${encodeURIComponent(reportId)}`,
                {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ status: newStatus })
                }
            );

            if (response.status === 401 || response.status === 403) {
                window.location.href = "admin-login.html";
                return;
            }

            if (!response.ok) {
                throw new Error("Could not update report.");
            }

            reportsMessage.textContent =
                "Report status updated successfully.";

            await loadReports();

        } catch (error) {
            console.error(error);
            reportsMessage.textContent =
                "Unable to update report. Please try again.";
        }
    }

    // Filter buttons.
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

    // Search reports.
    reportSearch.addEventListener("input", renderReports);

    // Admin logout.
    logoutButton.addEventListener("click", async () => {
        logoutButton.disabled = true;

        try {
            await fetch("/api/admin/logout", {
                method: "POST",
                credentials: "include"
            });
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            sessionStorage.removeItem("kindlinkAdminAuthenticated");
            window.location.href = "admin-login.html";
        }
    });

    loadReports();
});
