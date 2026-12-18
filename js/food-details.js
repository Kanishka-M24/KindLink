
document.addEventListener("DOMContentLoaded", () => {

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

    function formatDate(value) {
        if (!value) return "Not provided";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return value;

        return date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    }

    function displayDetails(donation) {

        document.getElementById("foodImage").src =
            donation.image || "../images/food-placeholder.png";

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

        document.getElementById("foodAddress").textContent =
            "Exact pickup address shared after approval";

        document.getElementById("donorName").textContent =
            donation.donorName || "KindLink donor";

        const isNGO = donation.donorRole === "ngo";

        document.getElementById("donorType").textContent =
            isNGO ? "Organization / NGO" : "Individual Donor";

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

        const status = document.getElementById("foodStatus");
        status.textContent = donation.status || "Available";

        loadingMessage.hidden = true;
        detailsContent.hidden = false;

        configureRequestButton(donation);
    }

    function configureRequestButton(donation) {

        const requests = getRequests();

        if (!currentUser) {
            requestMessage.textContent =
                "Please log in to request this food.";
            return;
        }

        if (currentUser.id === donation.donorId) {
            requestMessage.textContent =
                "You cannot request your own donation.";
            requestButton.disabled = true;
            return;
        }

        if (currentUser.role === "ngo") {
            const verification =
                currentUser.organization?.verificationStatus;

            if (verification !== "verified") {
                requestMessage.textContent =
                    "Only verified NGO accounts can request food.";
                requestButton.disabled = true;
                return;
            }
        }

        if (donation.status !== "available") {
            requestMessage.textContent =
                "This donation is no longer available.";
            requestButton.disabled = true;
            return;
        }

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

        requestButton.disabled = false;
    }

    requestButton.addEventListener("click", () => {

        if (!currentUser) {
            window.location.href = "login.html?mode=login";
            return;
        }

        const donations = getDonations();

        const donation = donations.find(item =>
            item.id === donationId
        );

        if (!donation || donation.status !== "available") {
            showError("Sorry, this donation is no longer available.");
            return;
        }

        if (donation.donorId === currentUser.id) {
            requestMessage.textContent =
                "You cannot request your own donation.";
            return;
        }

        const requests = getRequests();

        const alreadyRequested = requests.some(request =>
            request.donationId === donation.id &&
            request.requesterId === currentUser.id
        );

        if (alreadyRequested) {
            requestMessage.textContent =
                "You have already requested this food.";
            requestButton.disabled = true;
            return;
        }

        const request = {
            id: Date.now().toString(),
            donationId: donation.id,
            requesterId: currentUser.id,
            requesterName: currentUser.profile?.name || currentUser.name,
            requesterEmail: currentUser.profile?.email || currentUser.email,
            requesterPhone: currentUser.profile?.phone || currentUser.phone,
            requesterRole: currentUser.role,
            status: "pending",
            createdAt: new Date().toISOString()
        };

        requests.push(request);

        localStorage.setItem(
            "kindlinkFoodRequests",
            JSON.stringify(requests)
        );

        requestMessage.textContent =
            "Your request has been submitted successfully!";

        requestButton.textContent = "Request Sent ✓";
        requestButton.disabled = true;

    });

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

    displayDetails(donation);

});
