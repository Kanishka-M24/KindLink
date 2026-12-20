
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

    const currentUser = JSON.parse(
        sessionStorage.getItem("kindlinkCurrentUser") || "null"
    );


    // =====================================
    // LOCAL STORAGE FUNCTIONS
    // =====================================

    function getDonations() {
        return JSON.parse(
            localStorage.getItem("kindlinkDonations") || "[]"
        );
    }

    function getRequests() {
        return JSON.parse(
            localStorage.getItem("kindlinkFoodRequests") || "[]"
        );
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

            return;
        }


        // 2. ONLY NGO CAN REQUEST

        if (currentUser.role !== "ngo") {

            requestMessage.textContent =
                "Food requests are available only for registered NGO accounts.";

            return;
        }


        // 3. ONLY VERIFIED NGO CAN REQUEST

        if (
            currentUser.organization?.verificationStatus !== "verified"
        ) {

            requestMessage.textContent =
                "Your NGO account must be verified before requesting food.";

            return;
        }


        // 4. CANNOT REQUEST OWN DONATION

        if (currentUser.id === donation.donorId) {

            requestMessage.textContent =
                "You cannot request your own donation.";

            return;
        }


        // 5. DONATION MUST BE AVAILABLE

        if (donation.status !== "available") {

            requestMessage.textContent =
                "This donation is no longer available.";

            return;
        }


        // 6. CHECK EXPIRY

        if (
            donation.expiryTime &&
            new Date(donation.expiryTime).getTime() <= Date.now()
        ) {

            requestMessage.textContent =
                "The collection deadline for this donation has passed.";

            return;
        }


        // 7. PREVENT DUPLICATE REQUESTS

        const alreadyRequested = requests.some(request =>
            request.donationId === donation.id &&
            request.requesterId === currentUser.id
        );

        if (alreadyRequested) {

            requestMessage.textContent =
                "You have already requested this food.";

            requestButton.textContent = "Request Already Sent";

            return;
        }


        // 8. NGO CAN REQUEST

        requestMessage.textContent =
            "Your verified NGO account can request this food donation.";

        requestButton.disabled = false;
    }


    // =====================================
    // REQUEST FOOD BUTTON
    // =====================================

    requestButton.addEventListener("click", () => {

        // LOGIN CHECK

        if (!currentUser) {

            window.location.href = "login.html?mode=login";

            return;
        }


        // ONLY NGO CAN REQUEST

        if (
            currentUser.role !== "ngo" ||
            currentUser.organization?.verificationStatus !== "verified"
        ) {

            requestMessage.textContent =
                "Only verified NGO accounts can request food.";

            requestButton.disabled = true;

            return;
        }


        // GET LATEST DONATION DATA

        const donations = getDonations();

        const donation = donations.find(item =>
            item.id === donationId
        );


        if (!donation) {

            showError("This food donation could not be found.");

            return;
        }


        // OWN DONATION CHECK

        if (donation.donorId === currentUser.id) {

            requestMessage.textContent =
                "You cannot request your own donation.";

            requestButton.disabled = true;

            return;
        }


        // AVAILABILITY CHECK

        if (
            donation.status !== "available" ||
            (
                donation.expiryTime &&
                new Date(donation.expiryTime).getTime() <= Date.now()
            )
        ) {

            requestMessage.textContent =
                "Sorry, this donation is no longer available.";

            requestButton.disabled = true;

            return;
        }


        // DUPLICATE REQUEST CHECK

        const requests = getRequests();

        const alreadyRequested = requests.some(request =>
            request.donationId === donation.id &&
            request.requesterId === currentUser.id
        );

        if (alreadyRequested) {

            requestMessage.textContent =
                "You have already requested this food.";

            requestButton.textContent = "Request Already Sent";

            requestButton.disabled = true;

            return;
        }


        // CREATE REQUEST

        const request = {

            id: Date.now().toString(),

            donationId: donation.id,

            requesterId: currentUser.id,

            requesterName:
                currentUser.profile?.name || currentUser.name,

            requesterEmail:
                currentUser.profile?.email || currentUser.email,

            requesterPhone:
                currentUser.profile?.phone || currentUser.phone,

            requesterRole: currentUser.role,

            organizationName:
                currentUser.organization?.name || "",

            status: "pending",

            createdAt: new Date().toISOString()

        };


        // SAVE REQUEST

        requests.push(request);

        localStorage.setItem(
            "kindlinkFoodRequests",
            JSON.stringify(requests)
        );


        // SUCCESS MESSAGE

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


    const donation = getDonations().find(item =>
        item.id === donationId
    );


    if (!donation) {

        showError("This food donation could not be found.");

        return;
    }


    if (
        donation.expiryTime &&
        new Date(donation.expiryTime).getTime() <= Date.now()
    ) {

        showError("The collection deadline for this donation has passed.");

        return;
    }


    // DISPLAY DETAILS

    displayDetails(donation);

});
