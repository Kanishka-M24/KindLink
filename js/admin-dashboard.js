
document.addEventListener("DOMContentLoaded", () => {
    const totalDonations = document.getElementById("totalDonations");
    const totalReports = document.getElementById("totalReports");
    const pendingReports = document.getElementById("pendingReports");
    const pendingNGOs = document.getElementById("pendingNGOs");
    const adminLogoutBtn = document.getElementById("adminLogoutBtn");

    async function loadDashboard() {
        try {
            const response = await fetch("/api/admin/dashboard", {
                method: "GET",
                credentials: "include"
            });

            if (response.status === 401 || response.status === 403) {
                window.location.href = "admin-login.html";
                return;
            }

            if (!response.ok) {
                throw new Error("Unable to load dashboard.");
            }

            const data = await response.json();

            totalDonations.textContent = data.totalDonations ?? 0;
            totalReports.textContent = data.totalReports ?? 0;
            pendingReports.textContent = data.pendingReports ?? 0;
            pendingNGOs.textContent = data.pendingNGOs ?? 0;

        } catch (error) {
            console.error("Dashboard error:", error);

            totalDonations.textContent = "—";
            totalReports.textContent = "—";
            pendingReports.textContent = "—";
            pendingNGOs.textContent = "—";
        }
    }

    async function logoutAdmin() {
        adminLogoutBtn.disabled = true;
        adminLogoutBtn.textContent = "Logging out...";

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
    }

    adminLogoutBtn.addEventListener("click", logoutAdmin);

    loadDashboard();
});
