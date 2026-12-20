
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // ELEMENTS
    // =====================================

    const loadingMessage = document.getElementById("loadingMessage");
    const errorMessage = document.getElementById("errorMessage");
    const detailsContent = document.getElementById("foodDetailsContent");

    const requestButton = document.getElementById("requestFoodButton");
    const requestMessage = document.getElementById("requestMessage");

    const params = new URLSearchParams(window.location.search);
    const donationId = params.get("id");

    let currentUser = null;

    try {
        currentUser = JSON.parse(
            sessionStorage.getItem("kindlinkCurrentUser") || "null"
        );
    } catch (error) {
        console.error("Unable to read current user:", error);
    }


    // =====================================
    // LOCAL STORAGE FUNCTIONS
    // =====================================

    function getStoredArray(key) {

        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");

            return Array.isArray(data) ? data : [];

        } catch (error) {

            console.error(`Unable to read ${key}:`, error);

            return [];

        }

    }

    function getDonations() {
        return getStoredArray("kindlinkDonations");
    }

    function getRequests() {
        return getStoredArray("kindlinkFoodRequests");
    }


    // =====================================
    // ERROR MESSAGE
    // =====================================

    function showError(message) {

        loadingMessage.hidden = true;
        detailsContent.hidden = true;
        errorMessage.hidden = false;

        errorMessage.textContent = message;

        const link = document.createElement("a");

        link.href = "food-share.html";
        link.textContent = "Explore other donations";

        errorMessage.appendChild(link);

    }


    // =====================================
    // DATE FORMATTING
    // =====================================

    function formatDate(value) {

        if (!value) {
            return "Not provided";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });

    }


    // =====================================
    // DISPLAY FOOD DETAILS
    // =====================================

    function displayDetails(donation) {

        const foodImage = document.getElementById("foodImage");

        foodImage.src =
            donation.image || "../images/food-placeholder.png";

        foodImage.onerror = () => {

            foodImage.onerror = null;
            foodImage.removeAttribute("src");
            foodImage.alt = "Food image unavailable";

        };


        document.getElementById("foodName").textContent =
            donation.foodName || "Food donation";

        document.getElementById("foodDescription").textContent =
            donation.description || "No description provided.";

        document.getElementById("foodCategory").textContent =
            donation.category || "Not specified";

        document.getElementById("foodQuantity").textContent =
            donation.quantity || "Not specified";

        document.getElementById("preparedDate").textContent =
            formatDate(donation.preparedDate);

        document.getElementById("expiryTime").textContent =
            formatDate(donation.expiryTime);


        // Keep exact pickup address private

        document.getElementById("foodAddress").textContent =
            "Exact pickup address shared after donor approval.";


        document.getElementById("donorName").textContent =
            donation.donorName || "KindLink donor";


        const isNGO = donation.donorRole === "ngo";

        document.getElementById("donorType").textContent =
            isNGO ? "Organization / NGO" : "Individual Donor";


        // NGO INFORMATION

        const organizationDetails =
            document.getElementById("organizationDetails");

        if (isNGO && donation.organization) {

            organizationDetails.hidden = false;

            document.getElementById("organizationName").textContent =
                donation.organization.name || "Organization";

            document.getElementById("organizationDescription").textContent =
                donation.organization.description || "";

            document.getElementById("verificationStatus").textContent =
                "Verification: " +
                (donation.organization.verificationStatus || "Pending");

        } else {

            organizationDetails.hidden = true;

        }


        // DONATION STATUS

        const status = document.getElementById("foodStatus");

        status.textContent = donation.status || "Available";


        loadingMessage.hidden = true;
        detailsContent.hidden = false;

        configureRequestButton(donation);

    }


    // =====================================
    // HELPER FUNCTIONS
    // =====================================

    function isVerifiedNGO() {

        return (
            currentUser &&
            currentUser.role === "ngo" &&
            currentUser.organization?.verificationStatus === "verified"
        );

    }


    function isDonationExpired(donation) {

        if (!donation.expiryTime) {
            return false;
        }

        const expiry = new Date(donation.expiryTime).getTime();

        return !Number.isNaN(expiry) && expiry <= Date.now();

    }


    function getSelectedDonation() {

        return getDonations().find(item =>
            String(item.id) === String(donationId)
        );

    }


    // =====================================
    // REQUEST BUTTON RULES
    // =====================================

    function configureRequestButton(donation) {

        const requests = getRequests();

        requestButton.disabled = true;
        requestButton.textContent = "Request This Food →";

        // 1. LOGIN CHECK

        if (!currentUser) {

            requestMessage.textContent =
                "Please log in using your NGO account to request food.";

            requestButton.disabled = false;

            return;

        }


        // 2. ONLY NGO CAN REQUEST

        if (currentUser.role !== "ngo") {

            requestMessage.textContent =
                "Food requests are available only for registered NGO accounts.";

            return;

        }


        // 3. ONLY VERIFIED NGO CAN REQUEST

        if (!isVerifiedNGO()) {

            requestMessage.textContent =
                "Your NGO account must be verified before requesting food.";

            return;

        }


        // 4. CANNOT REQUEST OWN DONATION

        if (
            String(currentUser.id) === String(donation.donorId)
        ) {

            requestMessage.textContent =
                "You cannot request your own donation.";

            return;

        }


        // 5. DONATION MUST BE AVAILABLE

        if (
            donation.status !== "available" ||
            isDonationExpired(donation)
        ) {

            requestMessage.textContent =
                "This donation is no longer available.";

            return;

        }


        // 6. PREVENT DUPLICATE REQUESTS

        const alreadyRequested = requests.some(request =>

            String(request.donationId) === String(donation.id) &&
            String(request.requesterId) === String(currentUser.id)

        );

        if (alreadyRequested) {

            requestMessage.textContent =
                "You have already requested this food.";

            requestButton.textContent = "Request Already Sent";

            return;

        }


        // 7. NGO CAN REQUEST

        requestMessage.textContent =
            "Your verified NGO account can request this food donation.";

        requestButton.disabled = false;

    }


    // =====================================
    // REQUEST FOOD BUTTON
    // =====================================

    requestButton.addEventListener("click", () => {

        // 1. LOGIN CHECK

        if (!currentUser) {

            window.location.href = "login.html?mode=login";

            return;

        }


        // 2. ONLY VERIFIED NGO CAN REQUEST

        if (!isVerifiedNGO()) {

            requestMessage.textContent =
                currentUser.role !== "ngo"
                    ? "Only NGO accounts can request food."
                    : "Your NGO account must be verified before requesting food.";

            requestButton.disabled = true;

            return;

        }


        // 3. GET LATEST DONATION DATA

        const donation = getSelectedDonation();

        if (!donation) {

            showError("This food donation could not be found.");

            return;

        }


        // 4. OWN DONATION CHECK

        if (
            String(donation.donorId) === String(currentUser.id)
        ) {

            requestMessage.textContent =
                "You cannot request your own donation.";

            requestButton.disabled = true;

            return;

        }


        // 5. AVAILABILITY CHECK

        if (
            donation.status !== "available" ||
            isDonationExpired(donation)
        ) {

            requestMessage.textContent =
                "Sorry, this donation is no longer available.";

            requestButton.disabled = true;

            return;

        }


        // 6. DUPLICATE REQUEST CHECK

        const requests = getRequests();

        const alreadyRequested = requests.some(request =>

            String(request.donationId) === String(donation.id) &&
            String(request.requesterId) === String(currentUser.id)

        );

        if (alreadyRequested) {

            requestMessage.textContent =
                "You have already requested this food.";

            requestButton.textContent = "Request Already Sent";

            requestButton.disabled = true;

            return;

        }


        // 7. CREATE REQUEST

        const request = {

            id: Date.now().toString(),

            donationId: donation.id,

            foodName: donation.foodName || "Food donation",

            category: donation.category || "",

            quantity: donation.quantity || "",

            donorId: donation.donorId,

            donorName: donation.donorName || "KindLink donor",

            requesterId: currentUser.id,

            requesterName:
                currentUser.profile?.name || currentUser.name || "",

            requesterEmail:
                currentUser.profile?.email || currentUser.email || "",

            requesterPhone:
                currentUser.profile?.phone || currentUser.phone || "",

            requesterRole: currentUser.role,

            organizationName:
                currentUser.organization?.name || "",

            status: "pending",

            createdAt: new Date().toISOString()

        };


        // 8. SAVE REQUEST

        try {

            requests.push(request);

            localStorage.setItem(
                "kindlinkFoodRequests",
                JSON.stringify(requests)
            );

        } catch (error) {

            console.error("Unable to save food request:", error);

            requestMessage.textContent =
                "Unable to submit your request. Please try again.";

            return;

        }


        // 9. SUCCESS MESSAGE

        requestMessage.textContent =
            "Your food request has been submitted successfully! The donor can review your request.";

        requestButton.textContent = "Request Sent ✓";

        requestButton.disabled = true;

    });


    // =====================================
    // LOAD SELECTED DONATION
    // =====================================

    if (!donationId) {

        showError("No food donation was selected.");

        return;

    }


    const donation = getSelectedDonation();

    if (!donation) {

        showError("This food donation could not be found.");

        return;

    }


    if (isDonationExpired(donation)) {

        showError("The collection deadline for this donation has passed.");

        return;

    }


    // =====================================
    // DISPLAY DETAILS
    // =====================================

    displayDetails(donation);

});
