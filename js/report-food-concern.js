
const concernForm = document.getElementById("concernForm");
const reportMessage = document.getElementById("reportMessage");
const foodNameInput = document.getElementById("foodName");

const params = new URLSearchParams(window.location.search);
const donationId = params.get("id");

const donations = JSON.parse(
    localStorage.getItem("kindlinkDonations") || "[]"
);

const currentUser = JSON.parse(
    sessionStorage.getItem("kindlinkCurrentUser") || "null"
);

const selectedDonation = donations.find(
    donation => String(donation.id) === String(donationId)
);

// Pre-fill the food name from the selected donation.
if (selectedDonation) {
    foodNameInput.value = selectedDonation.foodName || "";
}

// Require login before submitting a report.
if (!currentUser) {
    concernForm.addEventListener("submit", function (event) {
        event.preventDefault();
        window.location.href =
            `login.html?next=${encodeURIComponent(
                "report-food-concern.html?id=" + donationId
            )}`;
    });
} else {
    concernForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!selectedDonation) {
            reportMessage.textContent =
                "Food listing not found. Please return to Food Share.";
            return;
        }

        const category =
            document.getElementById("concernCategory").value;

        const description =
            document.getElementById("concernDescription").value.trim();

        if (!category || !description) {
            reportMessage.textContent =
                "Please complete all required fields.";
            return;
        }

        const reports = JSON.parse(
            localStorage.getItem("kindlinkFoodConcerns") || "[]"
        );

        const newReport = {
            id: Date.now().toString(),
            donationId: selectedDonation.id,
            foodName: selectedDonation.foodName,
            reporterId: currentUser.id,
            reporterName: currentUser.name,
            reporterEmail: currentUser.email,
            category: category,
            description: description,
            status: "pending",
            createdAt: new Date().toISOString()
        };

        reports.unshift(newReport);

        localStorage.setItem(
            "kindlinkFoodConcerns",
            JSON.stringify(reports)
        );

        reportMessage.textContent =
            "Your concern has been submitted successfully.";

        concernForm.reset();
        foodNameInput.value = selectedDonation.foodName || "";
    });
}
