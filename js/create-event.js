
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("eventForm");
    const message = document.getElementById("eventMessage");
    const button = document.getElementById("publishButton");

    const dateInput = document.getElementById("eventDate");

    // Prevent past dates
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    dateInput.min = now.toISOString().slice(0, 16);

    function showMessage(text, success = false) {
        message.textContent = text;
        message.style.color = success ? "#237A50" : "#C0392B";
    }

    form.addEventListener("submit", async (event) => {

        event.preventDefault();
        button.disabled = true;

        let uploadedImagePath = null;

        try {

            const { data: authData, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError) throw authError;

            const user = authData.user;

            if (!user) {
                throw new Error("Please log in first.");
            }

            const { data: profile, error: profileError } =
                await supabaseClient
                    .from("profiles")
                    .select("role, verification_status")
                    .eq("id", user.id)
                    .single();

            if (profileError) throw profileError;

            if (
                profile.role !== "ngo" ||
                profile.verification_status !== "verified"
            ) {
                throw new Error("Only verified NGOs can publish opportunities.");
            }

            const title = document.getElementById("eventTitle").value.trim();
            const category = document.getElementById("eventCategory").value;
            const location = document.getElementById("eventLocation").value.trim();
            const dateValue = dateInput.value;
            const count = Number(document.getElementById("volunteerCount").value);
            const description = document.getElementById("eventDescription").value.trim();
            const imageFile = document.getElementById("eventImage").files[0];

            if (!dateValue || new Date(dateValue) <= new Date()) {
                throw new Error("Please select a future event date.");
            }

            if (!Number.isInteger(count) || count < 1) {
                throw new Error("Enter a valid volunteer count.");
            }

            // Upload optional image
            if (imageFile) {

                const allowedTypes = [
                    "image/jpeg",
                    "image/png",
                    "image/webp"
                ];

                if (!allowedTypes.includes(imageFile.type)) {
                    throw new Error("Only JPG, PNG and WEBP images are allowed.");
                }

                if (imageFile.size > 5 * 1024 * 1024) {
                    throw new Error("Image size must be below 5 MB.");
                }

                const extension = imageFile.name.split(".").pop().toLowerCase();

                uploadedImagePath =
                    user.id + "/" + crypto.randomUUID() + "." + extension;

                const { error: uploadError } =
                    await supabaseClient.storage
                        .from("event-images")
                        .upload(uploadedImagePath, imageFile, {
                            contentType: imageFile.type,
                            upsert: false
                        });

                if (uploadError) throw uploadError;
            }

            // Create event through Supabase RPC
            const { data, error } = await supabaseClient.rpc(
                "create_volunteer_event",
                {
                    p_event_title: title,
                    p_category: category,
                    p_location: location,
                    p_event_date: new Date(dateValue).toISOString(),
                    p_volunteer_count: count,
                    p_description: description,
                    p_image_path: uploadedImagePath
                }
            );

            if (error) throw error;

            showMessage("Opportunity published successfully!", true);
            form.reset();

            // Reset minimum date
            const updatedNow = new Date();
            updatedNow.setMinutes(
                updatedNow.getMinutes() - updatedNow.getTimezoneOffset()
            );
            dateInput.min = updatedNow.toISOString().slice(0, 16);

        } catch (error) {

            console.error("Event creation error:", error);

            // Remove uploaded image if event creation failed
            if (uploadedImagePath) {
                const { error: cleanupError } =
                    await supabaseClient.storage
                        .from("event-images")
                        .remove([uploadedImagePath]);

                if (cleanupError) {
                    console.error("Image cleanup failed:", cleanupError);
                }
            }

            showMessage(error.message || "Unable to publish opportunity.");

        } finally {

            button.disabled = false;

        }

    });

});
