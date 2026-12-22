
document.addEventListener("DOMContentLoaded", async () => {
    const form = document.getElementById("adminLoginForm");
    const message = document.getElementById("adminLoginMessage");
    const button = document.getElementById("adminLoginButton");

    function showMessage(text, type = "error") {
        message.textContent = text;
        message.className = `login-message ${type}`;
    }

    // Check existing session
    const { data: { session } } =
        await supabaseClient.auth.getSession();

    if (session) {
        const { data, error } = await supabaseClient
            .rpc("is_admin");

        if (!error && data === true) {
            window.location.href = "admin-dashboard.html";
            return;
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("adminEmail").value.trim();
        const password = document.getElementById("adminPassword").value;

        button.disabled = true;
        button.textContent = "Signing in...";
        showMessage("");

        try {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            const { data: isAdmin, error: adminError } =
                await supabaseClient.rpc("is_admin");

            if (adminError || isAdmin !== true) {
                await supabaseClient.auth.signOut();
                throw new Error("Access denied. Admin permission required.");
            }

            showMessage("Login successful! Redirecting...", "success");

            window.location.href = "admin-dashboard.html";

        } catch (error) {
            showMessage(error.message || "Unable to sign in.");
        } finally {
            button.disabled = false;
            button.textContent = "Sign In to Admin Portal →";
        }
    });
});
