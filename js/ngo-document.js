
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("ngoDocumentForm");
    const fileInput = document.getElementById("ngoDocument");
    const message = document.getElementById("uploadMessage");

    function showMessage(text, success = false) {
        message.textContent = text;
        message.style.color = success ? "#237A50" : "#C0392B";
    }

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;

        try {

            const { data: sessionData, error: sessionError } =
                await supabaseClient.auth.getUser();

            if (sessionError) throw sessionError;

            const user = sessionData.user;

            if (!user) {
                throw new Error("Please log in first.");
            }

            const file = fileInput.files[0];

            if (!file) {
                throw new Error("Please select your PDF.");
            }

            if (file.type !== "application/pdf" ||
                !file.name.toLowerCase().endsWith(".pdf")) {
                throw new Error("Only PDF documents are allowed.");
            }

            if (file.size > 5 * 1024 * 1024) {
                throw new Error("Maximum file size is 5 MB.");
            }

            // Check NGO account
            const { data: profile, error: profileError } =
                await supabaseClient
                    .from("profiles")
                    .select("role, verification_status")
                    .eq("id", user.id)
                    .single();

            if (profileError) throw profileError;

            if (
                profile.role !== "ngo" ||
                profile.verification_status !== "pending"
            ) {
                throw new Error("This upload is only for pending NGO accounts.");
            }

            // Unique file path inside the user's folder
            const documentPath =
                user.id + "/" + crypto.randomUUID() + ".pdf";

            // Upload to private Storage bucket
            const { error: uploadError } =
                await supabaseClient.storage
                    .from("ngo-documents")
                    .upload(documentPath, file, {
                        contentType: "application/pdf",
                        upsert: false
                    });

            if (uploadError) throw uploadError;

            // Save document path through secure database function
            const { error: saveError } =
                await supabaseClient.rpc("submit_ngo_document", {
                    document_path: documentPath
                });

            if (saveError) {
                // Remove uploaded file if saving its path fails
                await supabaseClient.storage
                    .from("ngo-documents")
                    .remove([documentPath]);

                throw saveError;
            }

            showMessage(
                "Document uploaded successfully! Your NGO verification is pending.",
                true
            );

            form.reset();

        } catch (error) {

            console.error("NGO document upload:", error);
            showMessage(error.message || "Upload failed.");

        } finally {

            button.disabled = false;

        }

    });

});
