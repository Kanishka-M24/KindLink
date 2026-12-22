
document.addEventListener("DOMContentLoaded", async () => {
    const totalDonations = document.getElementById("totalDonations");
    const totalReports = document.getElementById("totalReports");
    const pendingReports = document.getElementById("pendingReports");
    const pendingNGOs = document.getElementById("pendingNGOs");
    const adminLogoutBtn = document.getElementById("adminLogoutBtn");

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

    async function loadDashboard() {
        const allowed = await checkAdminAccess();
        if (!allowed) return;

        const { data, error } =
            await supabaseClient.rpc("get_admin_dashboard_stats");

        if (error) {
            console.error("Statistics error:", error);
            totalDonations.textContent = "!";
            totalReports.textContent = "!";
            pendingReports.textContent = "!";
            pendingNGOs.textContent = "!";
            return;
        }

        const stats = data[0];

        totalDonations.textContent = stats.total_donations;
        totalReports.textContent = stats.total_reports;
        pendingReports.textContent = stats.pending_reports;
        pendingNGOs.textContent = stats.pending_ngos;
    }

    async function logoutAdmin() {
        adminLogoutBtn.disabled = true;

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            console.error("Logout error:", error);
            adminLogoutBtn.disabled = false;
            return;
        }

        window.location.href = "admin-login.html";
    }

    adminLogoutBtn.addEventListener("click", logoutAdmin);

    await loadDashboard();
});
