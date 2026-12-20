
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. GET LOGGED-IN USER
    // =====================================

    const currentUser = JSON.parse(
        sessionStorage.getItem("kindlinkCurrentUser") || "null"
    );

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    let users = [];

    try {
        users = JSON.parse(
            localStorage.getItem("kindlinkUsers") || "[]"
        );

        if (!Array.isArray(users)) users = [];

    } catch (error) {
        users = [];
    }

    let user = users.find(item =>
        String(item.id) === String(currentUser.id)
    );

    if (!user) {
        alert("Your account could not be found. Please sign in again.");
        sessionStorage.removeItem("kindlinkCurrentUser");
        window.location.href = "login.html";
        return;
    }


    // =====================================
    // 2. HTML ELEMENTS
    // =====================================

    const profileForm = document.getElementById("profileForm");

    const editBtn = document.getElementById("editBtn");
    const cancelBtn = document.getElementById("cancelBtn");
    const actionButtons = document.getElementById("actionButtons");
    const logoutBtn = document.getElementById("logoutBtn");

    const message = document.getElementById("profileMessage");

    const ngoSection = document.getElementById("ngoSection");

    const fields = {

        fullName: document.getElementById("fullName"),
        email: document.getElementById("email"),
        phone: document.getElementById("phone"),
        accountType: document.getElementById("accountType"),

        organizationName: document.getElementById("organizationName"),
        registrationNumber: document.getElementById("registrationNumber"),
        organizationType: document.getElementById("organizationType"),
        address: document.getElementById("address"),
        organizationDescription: document.getElementById("organizationDescription")

    };


    // =====================================
    // 3. PROFILE DATA
    // =====================================

    function getProfile() {
        return user.profile || {};
    }

    function getOrganization() {
        return user.organization || {};
    }

    function isNGO() {
        return user.role === "ngo";
    }

    function showMessage(text, type) {
        message.textContent = text;
        message.className = "message " + type;
    }


    // =====================================
    // 4. DISPLAY PROFILE
    // =====================================

    function displayProfile() {

        const profile = getProfile();
        const organization = getOrganization();

        const name = user.name || profile.name || "User";

        fields.fullName.value = name;
        fields.email.value = user.email || profile.email || "";
        fields.phone.value = user.phone || profile.phone || "";
        fields.accountType.value = isNGO()
            ? "NGO / Organization"
            : "Individual";

        document.getElementById("sidebarName").textContent = name;

        document.getElementById("sidebarEmail").textContent =
            fields.email.value;

        document.getElementById("avatar").textContent =
            name.charAt(0).toUpperCase();

        document.getElementById("sidebarRole").textContent =
            fields.accountType.value;

        document.getElementById("accountBadge").textContent =
            fields.accountType.value;

        const createdDate = user.createdAt
            ? new Date(user.createdAt)
            : null;

        document.getElementById("memberSince").textContent =
            createdDate && !isNaN(createdDate)
                ? createdDate.toLocaleDateString("en-IN", {
                    month: "short",
                    year: "numeric"
                })
                : "Not available";


        // NGO DETAILS

        ngoSection.hidden = !isNGO();

        if (isNGO()) {

            fields.organizationName.value =
                organization.name || "";

            fields.registrationNumber.value =
                organization.registrationNumber || "";

            fields.organizationType.value =
                organization.type || "";

            fields.address.value =
                profile.address || "";

            fields.organizationDescription.value =
                organization.description || "";

            const status = organization.verificationStatus || "pending";

            const badge = document.getElementById("verificationBadge");

            const statusLabels = {
                pending: "Pending Verification",
                verified: "Verified Organization",
                rejected: "Verification Rejected"
            };

            badge.textContent =
                statusLabels[status] || "Pending Verification";

            badge.className = "verification-badge " + status;

            document.getElementById("documentName").textContent =
                organization.documentFileName ||
                "No document information available";

        }

    }


    // =====================================
    // 5. ENABLE / DISABLE EDITING
    // =====================================

    function setEditing(enabled) {

        Object.values(fields).forEach(field => {

            if (
                field.id === "email" ||
                field.id === "accountType"
            ) {
                field.disabled = true;
                return;
            }

            field.disabled = !enabled;

        });

        editBtn.hidden = enabled;
        actionButtons.hidden = !enabled;

    }


    // =====================================
    // 6. SAVE ORIGINAL VALUES
    // =====================================

    function getFormSnapshot() {

        return {
            fullName: fields.fullName.value,
            phone: fields.phone.value,
            organizationName: fields.organizationName.value,
            registrationNumber: fields.registrationNumber.value,
            organizationType: fields.organizationType.value,
            address: fields.address.value,
            organizationDescription: fields.organizationDescription.value
        };

    }

    let originalValues = {};


    // =====================================
    // 7. EDIT PROFILE
    // =====================================

    editBtn.addEventListener("click", () => {

        originalValues = getFormSnapshot();

        setEditing(true);

        message.textContent = "";

    });


    // =====================================
    // 8. CANCEL EDITING
    // =====================================

    cancelBtn.addEventListener("click", () => {

        fields.fullName.value = originalValues.fullName;
        fields.phone.value = originalValues.phone;

        if (isNGO()) {

            fields.organizationName.value = originalValues.organizationName;
            fields.registrationNumber.value = originalValues.registrationNumber;
            fields.organizationType.value = originalValues.organizationType;
            fields.address.value = originalValues.address;
            fields.organizationDescription.value =
                originalValues.organizationDescription;

        }

        setEditing(false);

        showMessage("Changes cancelled.", "success");

    });


    // =====================================
    // 9. SAVE PROFILE CHANGES
    // =====================================

    profileForm.addEventListener("submit", event => {

        event.preventDefault();

        const name = fields.fullName.value.trim();
        const phone = fields.phone.value.trim();

        if (!name) {
            showMessage("Please enter your name.", "error");
            return;
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            showMessage("Enter a valid 10-digit phone number.", "error");
            return;
        }

        if (isNGO()) {

            if (
                !fields.organizationName.value.trim() ||
                !fields.registrationNumber.value.trim() ||
                !fields.organizationType.value
            ) {
                showMessage(
                    "Please complete all required organization details.",
                    "error"
                );
                return;
            }

        }


        // Update user details

        user.name = name;
        user.phone = phone;

        user.profile = {
            ...user.profile,
            name: name,
            email: user.email,
            phone: phone
        };

        if (isNGO()) {

            user.organization = {
                ...user.organization,
                name: fields.organizationName.value.trim(),
                registrationNumber:
                    fields.registrationNumber.value.trim(),
                type: fields.organizationType.value,
                description:
                    fields.organizationDescription.value.trim()
            };

            user.profile.address = fields.address.value.trim();

        }


        // Save to localStorage

        const index = users.findIndex(item =>
            String(item.id) === String(user.id)
        );

        if (index === -1) {
            showMessage("Unable to update your account.", "error");
            return;
        }

        users[index] = user;

        localStorage.setItem(
            "kindlinkUsers",
            JSON.stringify(users)
        );


        // Update current login session

        const updatedSession = {
            ...currentUser,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            profile: user.profile,
            organization: user.organization
        };

        sessionStorage.setItem(
            "kindlinkCurrentUser",
            JSON.stringify(updatedSession)
        );

        displayProfile();
        setEditing(false);

        showMessage("Your profile has been updated successfully!", "success");

    });


    // =====================================
    // 10. LOGOUT
    // =====================================

    logoutBtn.addEventListener("click", () => {

        const confirmed = confirm("Are you sure you want to logout?");

        if (!confirmed) return;

        sessionStorage.removeItem("kindlinkCurrentUser");

        window.location.href = "login.html";

    });


    // =====================================
    // 11. INITIALIZE
    // =====================================

    displayProfile();
    setEditing(false);

});
