
document.addEventListener("DOMContentLoaded", loadMyApplications);

async function loadMyApplications() {
    const loading = document.getElementById("applicationsLoading");
    const error = document.getElementById("applicationsError");
    const grid = document.getElementById("myApplicationsGrid");

    try {
        const { data: { user }, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError || !user) {
            window.location.href = "login.html?mode=login";
            return;
        }

        const { data, error: queryError } =
            await supabaseClient.rpc("get_my_volunteer_applications");

        if (queryError) throw queryError;

        loading.style.display = "none";

        if (!data || data.length === 0) {
            grid.innerHTML = "<p>You haven't applied for any opportunities yet.</p>";
            return;
        }

        grid.innerHTML = data.map(app => {
            const status = app.application_status || "pending";

            return `
                <article class="volunteer-card">
                    <h2>${escapeHTML(app.event_title)}</h2>
                    <p><strong>Location:</strong> ${escapeHTML(app.location)}</p>
                    <p><strong>Event date:</strong>
                        ${new Date(app.event_date).toLocaleString()}
                    </p>
                    <p><strong>Applied on:</strong>
                        ${new Date(app.applied_at).toLocaleDateString()}
                    </p>
                    <p><strong>Status:</strong>
                        <span class="application-status">
                            ${escapeHTML(status.toUpperCase())}
                        </span>
                    </p>
                </article>
            `;
        }).join("");

    } catch (err) {
        loading.style.display = "none";
        error.textContent = err.message || "Unable to load applications.";
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
