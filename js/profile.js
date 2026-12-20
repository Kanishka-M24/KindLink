
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. STORAGE KEYS
    // ==========================================

    const USERS_KEY = "kindlinkUsers";
    const CURRENT_USER_KEY = "kindlinkCurrentUser";

    // ==========================================
    // 2. GET CURRENT USER
    // ==========================================

    function getCurrentUser() {
        try {
            return JSON.parse(
                sessionStorage.getItem(CURRENT_USER_KEY) || "null"
            );
        } catch (error) {
            console.error("Unable to read current user:", error);
            return null;
        }
    }

    let currentUser = getCurrentUser();

    // Login required
    if (!currentUser) {
        window.location.replace("login.html?next=profile.html");
        return;
    }

    // ==========================================
    // 3. GET REGISTERED USERS
    // ==========================================

    function getUsers() {
        try {
            const users = JSON.parse(
                localStorage.getItem(USERS_KEY) || "[]"
            );

            return Array.isArray(users) ? users : [];

        } catch (error) {
            console.error("Unable to read users:", error);
            return [];
        }
    }

    function saveUsers(users) {
        try {
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            return true;
        } catch (error) {
            console.error("Unable to save users:", error);
            return false;
        }
    }

    // ==========================================
    // 4. ELEMENT REFERENCES
    // ==========================================

    const elements = {

        name: document.getElementById("profileName"),
        email: document.getElementById("profileEmail"),
        phone: document.getElementById("profilePhone"),
        address: document.getElementById("profileAddress"),

        accountType: document.getElementById("accountType"),
        organizationSection: document.getElementById("organizationSection"),

        organizationName: document.getElementById("organizationName"),
        registrationNumber: document.getElementById("registrationNumber"),
        organizationType: document.getElementById("organizationType"),
        organizationDescription: document.getElementById("organizationDescription"),

        verificationStatus: document.getElementById("verificationStatus"),

        avatar: document.getElementById("profileAvatar"),

        editButton: document.getElementById("editProfileBtn"),
        saveButton: document.getElementById("saveProfileBtn"),
        cancelButton: document.getElementById("cancelEditBtn"),

        message: document.getElementById("profileMessage"),
        logoutButton: document.getElementById("logoutBtn")

    };

    // ==========================================
    // 5. HELPER FUNCTIONS
    // ==========================================

    function setValue(element, value) {
        if (element) {
            element.value = value || "";
        }
    }

    function getValue(element) {
        return element ? element.value.trim() : "";
    }

    function setText(element, value) {
        if (element) {
            element.textContent = value || "";
        }
    }

    function showMessage(message, success = true) {

        if (!elements.message) return;

        elements.message.textContent = message;

        elements.message.style.color = success
            ? "#237A50"
            : "#C0392B";

        elements.message.style.display = "block";

        setTimeout(() => {
            elements.message.style.display = "none";
        }, 3500);
    }

    // ==========================================
    // 6. LOAD PROFILE DETAILS
    // ==========================================

    function loadProfile() {

        const profile = currentUser.profile || {};
        const organization = currentUser.organization || {};

        const name =
            currentUser.name ||
            profile.name ||
            "";

        const email =
            currentUser.email ||
            profile.email ||
            "";

        const phone =
            currentUser.phone ||
            profile.phone ||
            "";

        const address = profile.address || "";

        setValue(elements.name, name);
        setValue(elements.email, email);
        setValue(elements.phone, phone);
        setValue(elements.address, address);

        // Account type
        setText(
            elements.accountType,
            currentUser.role === "ngo"
                ? "NGO / Organization"
                : "Individual"
        );

        // Avatar initial
        if (elements.avatar) {
            elements.avatar.textContent =
                name.charAt(0).toUpperCase() || "K";
        }

        // NGO information
        const isNGO = currentUser.role === "ngo";

        if (elements.organizationSection) {
            elements.organizationSection.hidden = !isNGO;
        }

        if (isNGO) {

            setValue(
                elements.organizationName,
                organization.name
            );

            setValue(
                elements.registrationNumber,
                organization.registrationNumber
            );

            setValue(
                elements.organizationType,
                organization.type
            );

            setValue(
                elements.organizationDescription,
                organization.description
            );

            setText(
                elements.verificationStatus,
                organization.verificationStatus || "pending"
            );

        }

        setEditing(false);
    }

    // ==========================================
    // 7. EDIT MODE
    // ==========================================

    let originalValues = {};

    function getEditableFields() {

        const fields = [
            elements.name,
            elements.phone,
            elements.address,
            elements.organizationName,
            elements.registrationNumber,
            elements.organizationType,
            elements.organizationDescription
        ];

        return fields.filter(Boolean);
    }

    function setEditing(editing) {

        getEditableFields().forEach(field => {
            field.disabled = !editing;
        });

        if (elements.editButton) {
            elements.editButton.hidden = editing;
        }

        if (elements.saveButton) {
            elements.saveButton.hidden = !editing;
        }

        if (elements.cancelButton) {
            elements.cancelButton.hidden = !editing;
        }
    }

    function captureOriginalValues() {

        originalValues = {};

        getEditableFields().forEach(field => {
            originalValues[field.id] = field.value;
        });

    }

    function restoreOriginalValues() {

        getEditableFields().forEach(field => {

            if (Object.prototype.hasOwnProperty.call(
                originalValues,
                field.id
            )) {
                field.value = originalValues[field.id];
            }

        });

    }

    // ==========================================
    // 8. EDIT BUTTON
    // ==========================================

    elements.editButton?.addEventListener("click", () => {

        captureOriginalValues();

        setEditing(true);

        showMessage("You can now edit your profile.", true);

    });

    // ==========================================
    // 9. CANCEL BUTTON
    // ==========================================

    elements.cancelButton?.addEventListener("click", () => {

        restoreOriginalValues();

        setEditing(false);

        showMessage("Changes cancelled.", false);

    });

    // ==========================================
    // 10. SAVE PROFILE
    // ==========================================

    elements.saveButton?.addEventListener("click", () => {

        const name = getValue(elements.name);
        const phone = getValue(elements.phone);
        const address = getValue(elements.address);

        if (!name || !phone) {
            showMessage(
                "Name and phone number are required.",
                false
            );
            return;
        }

        const users = getUsers();

        const userIndex = users.findIndex(user =>
            String(user.id) === String(currentUser.id)
        );

        if (userIndex === -1) {
            showMessage(
                "Your account could not be found. Please sign in again.",
                false
            );
            return;
        }

        const user = users[userIndex];

        // Update personal information
        user.name = name;
        user.phone = phone;

        user.profile = {
            ...(user.profile || {}),
            name,
            email: user.email,
            phone,
            address
        };

        // Update NGO information
        if (user.role === "ngo") {

            user.organization = {
                ...(user.organization || {}),

                name: getValue(elements.organizationName),

                registrationNumber:
                    getValue(elements.registrationNumber),

                type: getValue(elements.organizationType),

                description:
                    getValue(elements.organizationDescription)

            };

        }

        // Save all users
        if (!saveUsers(users)) {
            showMessage(
                "Unable to save changes. Please try again.",
                false
            );
            return;
        }

        // Update current session
        currentUser = {
            ...currentUser,
            name: user.name,
            phone: user.phone,
            profile: user.profile,
            organization: user.organization || null
        };

        sessionStorage.setItem(
            CURRENT_USER_KEY,
            JSON.stringify(currentUser)
        );

        // Refresh display
        loadProfile();

        showMessage("Your profile has been updated successfully!");

    });

    // ==========================================
    // 11. LOGOUT
    // ==========================================

    elements.logoutButton?.addEventListener("click", () => {

        const confirmLogout = confirm(
            "Are you sure you want to log out?"
        );

        if (!confirmLogout) return;

        sessionStorage.removeItem(CURRENT_USER_KEY);

        window.location.replace("login.html");

    });

    // ==========================================
    // 12. INITIALIZE PROFILE
    // ==========================================

    loadProfile();

});
