
document.addEventListener("DOMContentLoaded", async () => {

    const list = document.getElementById("myRequestsList");
    const loading = document.getElementById("requestsLoading");
    const errorBox = document.getElementById("requestsError");

    function addText(parent, tag, text, className = "") {
        const element = document.createElement(tag);
        element.textContent = text;
        if (className) element.className = className;
        parent.appendChild(element);
        return element;
    }

    async function loadRequests() {

        loading.hidden = false;
        errorBox.textContent = "";
        list.innerHTML = "";

        try {

            const { data: authData, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError) throw authError;

            if (!authData.user) {
                throw new Error("Please log in first.");
            }

            const { data: profile, error: profileError } =
                await supabaseClient
                    .from("profiles")
                    .select("role")
                    .eq("id", authData.user.id)
                    .single();

            if (profileError) throw profileError;

            if (profile.role !== "ngo") {
                throw new Error("This page is available only to NGO accounts.");
            }

            const { data: requests, error } =
                await supabaseClient.rpc("get_my_food_requests");

            if (error) throw error;

            loading.hidden = true;

            if (!requests || requests.length === 0) {
                addText(list, "p", "You haven't requested any food yet.");
                return;
            }

            requests.forEach(request => {

                const card = document.createElement("article");
                card.className = "my-request-card";

                addText(card, "h2", request.food_name || "Food donation");

                addText(card, "p", "Quantity: " + (request.quantity || "Not specified"));

                addText(
                    card,
                    "p",
                    "Request status: " + request.request_status,
                    "request-status"
                );

                addText(
                    card,
                    "p",
                    "Collection status: " + (request.collection_status || "Pending")
                );

                addText(
                    card,
                    "p",
                    "Requested: " +
                    (request.requested_at
                        ? new Date(request.requested_at).toLocaleString("en-IN")
                        : "Not available")
                );

                if (request.request_status === "accepted") {

                    const info = document.createElement("div");
                    info.className = "collection-info";

                    addText(info, "h3", "Collection Information");

                    if (request.collection_status === "details_shared" ||
                        request.collection_status === "completed") {

                        addText(
                            info,
                            "p",
                            "Collection instructions: " +
                            (request.collection_details || "Not provided")
                        );

                        addText(
                            info,
                            "p",
                            "Pickup address: " +
                            (request.pickup_address || "Not available")
                        );

                    } else {

                        addText(
                            info,
                            "p",
                            "The donor has accepted your request. Waiting for collection details."
                        );
                    }

                    card.appendChild(info);
                }

                if (
                    request.request_status === "accepted" &&
                    request.collection_status === "details_shared"
                ) {

                    const confirmButton = document.createElement("button");
                    confirmButton.className = "confirm-collection";
                    confirmButton.textContent = "Confirm Food Collection";

                    confirmButton.addEventListener("click", async () => {

                        confirmButton.disabled = true;
                        confirmButton.textContent = "Confirming...";

                        try {

                            const { error: confirmError } =
                                await supabaseClient.rpc(
                                    "confirm_food_collection",
                                    {
                                        p_request_id: request.request_id
                                    }
                                );

                            if (confirmError) throw confirmError;

                            await loadRequests();

                        } catch (error) {

                            console.error(error);
                            addText(card, "p", error.message);
                            confirmButton.disabled = false;
                            confirmButton.textContent = "Confirm Food Collection";
                        }
                    });

                    card.appendChild(confirmButton);
                }

                if (request.collection_status === "completed") {
                    addText(card, "p", "Food collection completed successfully!");
                }

                list.appendChild(card);
            });

        } catch (error) {

            console.error("My food requests:", error);
            loading.hidden = true;
            errorBox.textContent = error.message || "Unable to load requests.";
        }
    }

    await loadRequests();

});
