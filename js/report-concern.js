document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("concernForm");
    const category = document.getElementById("concernCategory");
    const description = document.getElementById("concernDescription");
    const message = document.getElementById("reportMessage");
    const button = document.getElementById("reportButton");

    const params = new URLSearchParams(window.location.search);
    const donationId = params.get("donation_id");

    function showMessage(text, success = false) {
        message.textContent = text;
        message.style.color = success ? "#237A50" : "#C0392B";
    }

    if (!donationId) {
        showMessage("Food donation ID is missing.");
        button.disabled = true;
        return;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        button.disabled = true;
        showMessage("Submitting report...", true);

        try {
            const { data: userData, error: userError } =
                await supabaseClient.auth.getUser();

            if (userError) throw userError;
            if (!userData.user) {
                throw new Error("Please log in first.");
            }

            const { data, error } = await supabaseClient.rpc(
                "submit_food_concern",
                {
                    p_donation_id: donationId,
                    p_category: category.value,
                    p_description: description.value.trim()
                }
            );

            if (error) throw error;

            showMessage(
                "Your concern has been submitted successfully!",
                true
            );

            form.reset();

        } catch (error) {
            console.error(error);
            showMessage(error.message || "Unable to submit report.");
        } finally {
            button.disabled = false;
        }
    });

});