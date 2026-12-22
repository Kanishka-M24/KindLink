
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

        const { data: isAdmin, error: adminError } =
            await supabaseClient.rpc("is_admin");

        if (adminError || isAdmin !== true) {
            await supabaseClient.auth.signOut();
            window.location.href = "admin-login.html";
            return false;
        }

        return true;
    }

    async function loadDashboard() {
        const allowed = await checkAdminAccess();
        if (!allowed) return;

        // Statistics will be connected to Supabase next.
        totalDonations.textContent = "—";
        totalReports.textContent = "—";
        pendingReports.textContent = "—";
        pendingNGOs.textContent = "—";
    }

    async function logoutAdmin() {
        adminLogoutBtn.disabled = true;
        adminLogoutBtn.textContent = "Logging out...";

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            console.error("Logout error:", error);
            adminLogoutBtn.disabled = false;
            adminLogoutBtn.textContent = "Logout";
            return;
        }

        window.location.href = "admin-login.html";
    }

    adminLogoutBtn.addEventListener("click", logoutAdmin);

    await loadDashboard();
});
