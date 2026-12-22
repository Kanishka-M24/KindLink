
document.addEventListener("DOMContentLoaded", async () => {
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

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;

        return element;
    }

    async function checkAdminAccess() {
        const { data: { user }, error } =
            await supabaseClient.auth.getUser();

        if (error || !user) {
            window.location.href = "admin-login.html";
            return false;
        }

        const { data, error: adminError } =
            await supabaseClient.rpc("is_admin");

        if (adminError || data !== true) {
            await supabaseClient.auth.signOut();
            window.location.href = "admin-login.html";
            return false;
        }

        return true;
    }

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

    function updateStatistics() {
        totalReports.textContent = reports.length;

        pendingReports.textContent =
            reports.filter(r => r.status === "pending").length;

        reviewedReports.textContent =
            reports.filter(r => r.status === "reviewed").length;

        resolvedReports.textContent =
            reports.filter(r => r.status === "resolved").length;
    }

    function createReportCard(report) {
        const card = createElement("article", "admin-report-card");

        const top = createElement("div", "report-card-top");
        const heading = document.createElement("div");

        heading.append(
            createElement("h3", "", report.food_name || "Unnamed Food"),
            createElement(
                "span",
                "report-category",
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
        reporter.append(
            createElement("strong", "", "Reported by: "),
            document.createTextNode(report.reporter_name || "Unknown")
        );

        const email = createElement("p");
        email.append(
            createElement("strong", "", "Email: "),
            document.createTextNode(report.reporter_email || "Not available")
        );

        const date = createElement("p");
        date.append(
            createElement("strong", "", "Submitted: "),
            document.createTextNode(formatDate(report.created_at))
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
            reviewedButton.addEventListener("click", () =>
                updateReportStatus(report.id, "reviewed")
            );

            actions.appendChild(reviewedButton);
        }

        if (["pending", "reviewed"].includes(report.status)) {
            const resolvedButton = createElement(
                "button",
                "mark-resolved",
                "Mark as Resolved"
            );

            resolvedButton.type = "button";
            resolvedButton.addEventListener("click", () =>
                updateReportStatus(report.id, "resolved")
            );

            actions.appendChild(resolvedButton);
        }

        card.append(top, description, meta, actions);

        return card;
    }

    function renderReports() {
        const searchTerm = reportSearch.value.trim().toLowerCase();

        const filtered = reports.filter(report => {
            const matchesFilter =
                activeFilter === "all" || report.status === activeFilter;

            const searchableText = [
                report.food_name,
                report.reporter_name,
                report.reporter_email,
                report.category,
                report.description
            ].join(" ").toLowerCase();

            return matchesFilter &&
                searchableText.includes(searchTerm);
        });

        reportsGrid.replaceChildren();

        filtered.forEach(report => {
            reportsGrid.appendChild(createReportCard(report));
        });

        emptyReports.hidden = filtered.length !== 0;
    }

    async function loadReports() {
        reportsMessage.textContent = "Loading reports...";
        reportsGrid.replaceChildren();

        const { data, error } =
            await supabaseClient.rpc("get_admin_food_reports");

        if (error) {
            console.error("Report loading error:", error);
            reportsMessage.textContent =
                "Unable to load reports. Please try again.";
            emptyReports.hidden = true;
            return;
        }

        reports = (data || []).map(report => ({
            ...report,
            status: report.status === "open"
                ? "pending"
                : report.status
        }));

        reportsMessage.textContent = "";
        updateStatistics();
        renderReports();
    }

    async function updateReportStatus(reportId, newStatus) {
        if (!["reviewed", "resolved"].includes(newStatus)) return;

        if (!confirm(`Mark this report as ${newStatus}?`)) return;

        reportsMessage.textContent = "Updating report...";

        const { error } = await supabaseClient.rpc(
            "update_admin_food_report",
            {
                p_report_id: reportId,
                p_new_status: newStatus
            }
        );

        if (error) {
            console.error("Update error:", error);
            reportsMessage.textContent =
                "Unable to update report: " + error.message;
            return;
        }

        reportsMessage.textContent =
            "Report status updated successfully.";

        await loadReports();
    }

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

    reportSearch.addEventListener("input", renderReports);

    logoutButton.addEventListener("click", async () => {
        logoutButton.disabled = true;

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            console.error(error);
            logoutButton.disabled = false;
            return;
        }

        window.location.href = "admin-login.html";
    });

    const allowed = await checkAdminAccess();
    if (allowed) await loadReports();
});
