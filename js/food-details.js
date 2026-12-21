
document.addEventListener("DOMContentLoaded", async () => {

    // =====================================
    // 1. ELEMENTS
    // =====================================

    const loadingMessage = document.getElementById("loadingMessage");
    const errorMessage = document.getElementById("errorMessage");
    const detailsContent = document.getElementById("foodDetailsContent");

    const requestButton = document.getElementById("requestFoodButton");
    const requestMessage = document.getElementById("requestMessage");
    const reportConcernLink = document.getElementById("reportConcernLink");

    const params = new URLSearchParams(window.location.search);
    const donationId = params.get("id");

    let currentUser = null;
    let currentProfile = null;
    let selectedDonation = null;
    let requestSubmitted = false;


    // =====================================
    // 2. ERROR MESSAGE
    // =====================================

    function showError(message) {

        loadingMessage.hidden = true;
        detailsContent.hidden = true;
        errorMessage.hidden = false;

        errorMessage.textContent = message;

        const link = document.createElement("a");
        link.href = "food-share.html";
        link.textContent = "Explore other donations";

        errorMessage.appendChild(document.createElement("br"));
        errorMessage.appendChild(link);
    }


    // =====================================
    // 3. DATE FORMATTING
    // =====================================

    function formatDate(value) {

        if (!value) return "Not provided";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not provided";
        }

        return date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    }


    // =====================================
    // 4. REPORT CONCERN LINK
    // =====================================

    function configureReportLink(donation) {

        if (!reportConcernLink) return;

        reportConcernLink.href =
            `report-food-concern.html?id=${encodeURIComponent(donation.food_id)}`;
    }


    // =====================================
    // 5. LOAD FOOD IMAGE
    // =====================================

    async function getFoodImage(imagePath) {

        if (!imagePath) {
            return "../images/food-placeholder.png";
        }

        const { data, error } = await supabaseClient.storage
            .from("food-images")
            .createSignedUrl(imagePath, 3600);

        if (error || !data?.signedUrl) {
            console.error("Food image loading:", error);
            return "../images/food-placeholder.png";
        }

        return data.signedUrl;
    }


    // =====================================
    // 6. DISPLAY FOOD DETAILS
    // =====================================

    async function displayDetails(donation) {

        selectedDonation = donation;

        const foodImage = document.getElementById("foodImage");

        foodImage.src = await getFoodImage(donation.image_path);
        foodImage.alt = `${donation.food_name} photo`;

        foodImage.onerror = () => {
            foodImage.onerror = null;
            foodImage.src = "../images/food-placeholder.png";
        };


        document.getElementById("foodName").textContent =
            donation.food_name || "Food donation";

        document.getElementById("foodDescription").textContent =
            donation.description || "No description provided.";

        document.getElementById("foodCategory").textContent =
            donation.category || "Not specified";

        document.getElementById("foodQuantity").textContent =
            donation.quantity || "Not specified";

        document.getElementById("preparedDate").textContent =
            formatDate(donation.prepared_at);

        document.getElementById("expiryTime").textContent =
            formatDate(donation.expires_at);


        // Keep pickup address private

        document.getElementById("foodAddress").textContent =
            "Exact pickup address will be shared after donor approval.";


        // Donor information

        document.getElementById("donorName").textContent =
            donation.donor_name || "KindLink donor";

        const isNGO = donation.donor_role === "ngo";

        document.getElementById("donorType").textContent =
            isNGO ? "Organization / NGO" : "Individual Donor";


        // NGO information

        const organizationDetails =
            document.getElementById("organizationDetails");

        if (isNGO) {

            organizationDetails.hidden = false;

            document.getElementById("organizationName").textContent =
                donation.organization_name || "Organization";

            document.getElementById("organizationDescription").textContent =
                donation.organization_description || "";

            document.getElementById("verificationStatus").textContent =
                "Verification: " +
                (donation.verification_status || "Pending");

        } else {

            organizationDetails.hidden = true;

        }


        // Donation status

        document.getElementById("foodStatus").textContent =
            donation.status || "Available";

        loadingMessage.hidden = true;
        errorMessage.hidden = true;
        detailsContent.hidden = false;

        configureReportLink(donation);
        configureRequestButton(donation);
    }


    // =====================================
    // 7. CHECK NGO VERIFICATION
    // =====================================

    function isVerifiedNGO() {

        return (
            currentUser &&
            currentProfile &&
            currentProfile.role === "ngo" &&
            currentProfile.verification_status === "verified"
        );
    }


    // =====================================
    // 8. REQUEST BUTTON RULES
    // =====================================

    function configureRequestButton(donation) {

        requestButton.disabled = true;
        requestButton.textContent = "Request This Food →";

        if (!currentUser) {

            requestMessage.textContent =
                "Please log in using your NGO account to request food.";

            requestButton.disabled = false;
            return;
        }

        if (currentProfile?.role !== "ngo") {

            requestMessage.textContent =
                "Food requests are available only for NGO accounts.";

            return;
        }

        if (!isVerifiedNGO()) {

            requestMessage.textContent =
                "Your NGO account must be verified before requesting food.";

            return;
        }

        if (currentUser.id === donation.donor_id) {

            requestMessage.textContent =
                "You cannot request your own donation.";

            return;
        }

        if (donation.status !== "available") {

            requestMessage.textContent =
                "This donation is no longer available.";

            return;
        }

        if (new Date(donation.expires_at) <= new Date()) {

            requestMessage.textContent =
                "The collection deadline has passed.";

            return;
        }

        requestMessage.textContent =
            "Your verified NGO account is eligible to request this food.";

        requestButton.disabled = false;
    }


    // =====================================
    // 9. SUBMIT FOOD REQUEST
    // =====================================

    requestButton.addEventListener("click", async () => {

        if (!currentUser) {

            window.location.href = "login.html?mode=login";
            return;
        }

        if (!isVerifiedNGO()) {

            requestMessage.textContent =
                "Only verified NGO accounts can request food.";

            requestButton.disabled = true;
            return;
        }

        if (!selectedDonation || requestSubmitted) return;

        if (selectedDonation.donor_id === currentUser.id) {

            requestMessage.textContent =
                "You cannot request your own donation.";

            return;
        }

        if (
            selectedDonation.status !== "available" ||
            new Date(selectedDonation.expires_at) <= new Date()
        ) {

            requestMessage.textContent =
                "This donation is no longer available.";

            requestButton.disabled = true;
            return;
        }

        requestButton.disabled = true;
        requestMessage.textContent = "Submitting your request...";

        try {

            const { data, error } = await supabaseClient.rpc(
                "request_food",
                {
                    p_donation_id: selectedDonation.food_id
                }
            );

            if (error) throw error;

            requestSubmitted = true;

            requestButton.textContent = "Request Submitted ✓";

            requestMessage.textContent =
                "Your food request was submitted successfully! The donor can now review it.";

        } catch (error) {

            console.error("Food request error:", error);

            requestMessage.textContent =
                error.message || "Unable to submit your request.";

            requestButton.disabled = false;
        }

    });


    // =====================================
    // 10. LOAD SELECTED DONATION
    // =====================================

    async function loadFoodDetails() {

        if (!donationId) {

            showError("No food donation was selected.");
            return;
        }

        // Check login

        const { data: authData, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        currentUser = authData.user;


        // Load logged-in user's profile

        if (currentUser) {

            const { data: profile, error: profileError } =
                await supabaseClient
                    .from("profiles")
                    .select("full_name, role, verification_status")
                    .eq("id", currentUser.id)
                    .single();

            if (profileError) throw profileError;

            currentProfile = profile;
        }


        // Load donation through Supabase RPC

        const { data, error } = await supabaseClient
            .rpc("get_food_details", {
                p_donation_id: donationId
            });

        if (error) throw error;

        if (!data || data.length === 0) {

            showError(
                "This food donation is unavailable or its collection deadline has passed."
            );

            return;
        }

        await displayDetails(data[0]);
    }


    // =====================================
    // 11. INITIALIZE PAGE
    // =====================================

    try {

        await loadFoodDetails();

    } catch (error) {

        console.error("Food details error:", error);

        showError(
            "Unable to load food details. Please refresh and try again."
        );

    }

});
