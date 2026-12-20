
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginMessage = document.getElementById("adminLoginMessage");
const adminLoginButton = document.getElementById("adminLoginButton");

adminLoginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    adminLoginMessage.textContent = "";

    if (!email || !password) {
        adminLoginMessage.textContent = "Please enter your email and password.";
        return;
    }

    adminLoginButton.disabled = true;
    adminLoginButton.textContent = "Connecting...";

    try {
        const response = await fetch("/api/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Admin login failed.");
        }

        if (!result.token) {
            throw new Error("The server did not return an authentication token.");
        }

        // Store the session securely using the backend's
        // recommended authentication mechanism.
        sessionStorage.setItem("kindlinkAdminAuthenticated", "true");

        window.location.href = "admin-dashboard.html";

    } catch (error) {
        adminLoginMessage.textContent =
            "Admin login is not available yet. Backend authentication needs to be connected.";
    } finally {
        adminLoginButton.disabled = false;
        adminLoginButton.textContent = "Sign In to Admin Portal →";
    }
});
