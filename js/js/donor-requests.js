
document.addEventListener("DOMContentLoaded", async () => {

    const list = document.getElementById("requestsList");
    const loading = document.getElementById("requestLoading");
    const errorBox = document.getElementById("requestError");

    async function loadRequests() {

        loading.hidden = false;
        list.innerHTML = "";

        try {
            const { data: authData, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError) throw authError;
            if (!authData.user) {
                throw new Error("Please log in first.");
            }

            const { data: requests, error } =
                await supabaseClient.rpc("get_donor_food_requests");

            if (error) throw error;

            loading.hidden = true;

            if (!requests || requests.length === 0) {
                list.textContent = "No food requests received yet.";
                return;
            }

            requests.forEach(request => {

                const card = document.createElement("article");
                card.className = "request-card";

                const title = document.createElement("h2");
                title.textContent = request.food_name;

                const ngo = document.createElement("p");
                ngo.textContent =
                    "Organization: " +
                    (request.organization_name || request.requester_name);

                const status = document.createElement("p");
                status.textContent = "Status: " + request.request_status;

                const date = document.createElement("p");
                date.textContent =
                    "Requested: " +
                    new Date(request.requested_at).toLocaleString("en-IN");

                card.append(title, ngo, status, date);

                if (request.request_status === "pending") {

                    const actions = document.createElement("div");
                    actions.className = "request-actions";

                    const accept = document.createElement("button");
                    accept.textContent = "Accept";
                    accept.className = "accept-btn";

                    const reject = document.createElement("button");
                    reject.textContent = "Reject";
                    reject.className = "reject-btn";

                    const message = document.createElement("p");
                    message.className = "request-message";

                    accept.addEventListener("click", () =>
                        respond(request.id, "accepted", message, accept, reject)
                    );

                    reject.addEventListener("click", () =>
                        respond(request.id, "rejected", message, accept, reject)
                    );

                    actions.append(accept, reject);
                    card.append(actions, message);
                }

                list.appendChild(card);
            });

        } catch (error) {
            console.error(error);
            loading.hidden = true;
            errorBox.textContent = error.message;
        }
    }

    async function respond(requestId, decision, message, accept, reject) {

        accept.disabled = true;
        reject.disabled = true;
        message.textContent = "Processing...";

        try {
            const { error } = await supabaseClient.rpc(
                "respond_to_food_request",
                {
                    p_request_id: requestId,
                    p_decision: decision
                }
            );

            if (error) throw error;

            message.textContent =
                decision === "accepted"
                    ? "Request accepted successfully!"
                    : "Request rejected successfully!";

            await loadRequests();

        } catch (error) {
            console.error(error);
            message.textContent = error.message;
            accept.disabled = false;
            reject.disabled = false;
        }
    }

    await loadRequests();

});