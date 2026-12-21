
document.addEventListener("DOMContentLoaded", async () => {

    const list = document.getElementById("requestsList");
    const loading = document.getElementById("requestLoading");
    const errorBox = document.getElementById("requestError");

    async function loadRequests() {

        loading.hidden = false;
        errorBox.textContent = "";
        list.innerHTML = "";

        try {
            const { data: authData, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError) throw authError;
            if (!authData.user) throw new Error("Please log in first.");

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
                ngo.textContent = "NGO: " +
                    (request.organization_name || request.requester_name);

                const status = document.createElement("p");
                status.textContent = "Request status: " + request.request_status;

                const collectionStatus = document.createElement("p");
                collectionStatus.textContent =
                    "Collection status: " + request.collection_status;

                card.append(title, ngo, status, collectionStatus);

                // ACCEPT / REJECT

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

                    accept.addEventListener("click", () =>
                        respond(request.request_id, "accepted", message)
                    );

                    reject.addEventListener("click", () =>
                        respond(request.request_id, "rejected", message)
                    );

                    actions.append(accept, reject);
                    card.append(actions, message);
                }

                // SHARE COLLECTION DETAILS

                if (
                    request.request_status === "accepted" &&
                    request.collection_status !== "completed"
                ) {

                    if (request.collection_status === "details_shared") {

                        const shared = document.createElement("p");
                        shared.textContent =
                            "Collection details have already been shared.";
                        card.appendChild(shared);

                    } else {

                        const heading = document.createElement("h3");
                        heading.textContent = "Share Collection Details";

                        const textarea = document.createElement("textarea");
                        textarea.placeholder =
                            "Enter pickup address, date, time and collection instructions...";
                        textarea.rows = 4;
                        textarea.maxLength = 2000;
                        textarea.style.width = "100%";

                        const shareButton = document.createElement("button");
                        shareButton.textContent = "Share Details";

                        const message = document.createElement("p");

                        shareButton.addEventListener("click", async () => {

                            const details = textarea.value.trim();

                            if (details.length < 5) {
                                message.textContent =
                                    "Please enter valid collection details.";
                                return;
                            }

                            shareButton.disabled = true;
                            message.textContent = "Sharing details...";

                            try {

                                const { error } = await supabaseClient.rpc(
                                    "share_collection_details",
                                    {
                                        p_request_id: request.request_id,
                                        p_details: details
                                    }
                                );

                                if (error) throw error;

                                message.textContent =
                                    "Collection details shared successfully!";

                                await loadRequests();

                            } catch (error) {

                                message.textContent = error.message;
                                shareButton.disabled = false;
                            }
                        });

                        card.append(
                            heading,
                            textarea,
                            shareButton,
                            message
                        );
                    }
                }

                if (request.collection_status === "completed") {
                    const completed = document.createElement("p");
                    completed.textContent = "Food collection completed.";
                    card.appendChild(completed);
                }

                list.appendChild(card);
            });

        } catch (error) {

            console.error(error);
            loading.hidden = true;
            errorBox.textContent = error.message;
        }
    }

    // ACCEPT OR REJECT

    async function respond(requestId, decision, message) {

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

            await loadRequests();

        } catch (error) {

            message.textContent = error.message;
        }
    }

    await loadRequests();

});
