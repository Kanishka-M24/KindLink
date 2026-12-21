
document.addEventListener("DOMContentLoaded", async () => {

    const grid = document.getElementById("applicationsGrid");
    const loading = document.getElementById("applicationsLoading");
    const message = document.getElementById("applicationsMessage");

    function showMessage(text, success = false) {
        message.textContent = text;
        message.style.color = success ? "#237A50" : "#C0392B";
    }

    async function loadApplications() {

        grid.replaceChildren();
        loading.hidden = false;

        try {

            const { data: authData, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError) throw authError;
            if (!authData.user) throw new Error("Please log in first.");

            const { data: profile, error: profileError } =
                await supabaseClient
                    .from("profiles")
                    .select("role, verification_status")
                    .eq("id", authData.user.id)
                    .single();

            if (profileError) throw profileError;

            if (
                profile.role !== "ngo" ||
                profile.verification_status !== "verified"
            ) {
                throw new Error("Only verified NGOs can manage applications.");
            }

            const { data, error } = await supabaseClient.rpc(
                "get_ngo_volunteer_applications"
            );

            if (error) throw error;

            if (!data || data.length === 0) {
                grid.textContent = "No volunteer applications received yet.";
                return;
            }

            data.forEach(application => {

                const card = document.createElement("article");
                card.className = "event-card";

                const title = document.createElement("h2");
                title.textContent = application.event_title;

                const name = document.createElement("p");
                name.textContent = "Volunteer: " + application.volunteer_name;

                const email = document.createElement("p");
                email.textContent = "Email: " + application.volunteer_email;

                const status = document.createElement("p");
                status.textContent = "Status: " + application.application_status;

                const applied = document.createElement("p");
                applied.textContent = "Applied: " +
                    new Date(application.applied_at).toLocaleString("en-IN");

                card.append(title, name, email, status, applied);

                if (application.application_status === "pending") {

                    const actions = document.createElement("div");

                    const approve = document.createElement("button");
                    approve.textContent = "Approve";

                    const reject = document.createElement("button");
                    reject.textContent = "Reject";

                    reject.style.marginLeft = "10px";
                    reject.style.background = "#A33B3B";

                    approve.addEventListener("click", () =>
                        updateApplication(application.application_id, "approved")
                    );

                    reject.addEventListener("click", () =>
                        updateApplication(application.application_id, "rejected")
                    );

                    actions.append(approve, reject);
                    card.append(actions);
                }

                grid.append(card);
            });

        } catch (error) {

            showMessage(error.message || "Unable to load applications.");

        } finally {

            loading.hidden = true;

        }
    }

    async function updateApplication(applicationId, decision) {

        if (!confirm(`Are you sure you want to ${decision} this application?`)) {
            return;
        }

        try {

            const { error } = await supabaseClient.rpc(
                "respond_to_volunteer_application",
                {
                    p_application_id: applicationId,
                    p_decision: decision
                }
            );

            if (error) throw error;

            showMessage(`Application ${decision} successfully!`, true);

            await loadApplications();

        } catch (error) {

            showMessage(error.message || "Unable to update application.");

        }
    }

    await loadApplications();

});
