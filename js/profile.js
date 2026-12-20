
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

    if (!currentUser) {
        window.location.replace("login.html?next=profile.html");
        return;
    }

    // ==========================================
    // 3. GET LATEST REGISTERED USER DETAILS
    // ==========================================

    function getRegisteredUser() {
        try {
            const users = JSON.parse(
                localStorage.getItem(USERS_KEY) || "[]"
            );

            if (!Array.isArray(users)) return null;

            return users.find(user =>
                String(user.id) === String(currentUser.id)
            ) || null;

        } catch (error) {
            console.error("Unable to read registered users:", error);
            return null;
        }
    }

    const registeredUser = getRegisteredUser();

    if (!registeredUser) {
        alert("Account details could not be found. Please log in again.");
        sessionStorage.removeItem(CURRENT_USER_KEY);
        window.location.replace("login.html");
        return;
    }

    // ==========================================
    // 4. ELEMENT REFERENCES
    // ==========================================

    const elements = {

        avatar: document.getElementById("avatar"),

        sidebarName: document.getElementById("sidebarName"),
        sidebarEmail: document.getElementById("sidebarEmail"),
        accountBadge: document.getElementById("accountBadge"),
        memberSince: document.getElementById("memberSince"),
        sidebarRole: document.getElementById("sidebarRole"),

        fullName: document.getElementById("fullName"),
        email: document.getElementById("email"),
        phone: document.getElementById("phone"),
        accountType: document.getElementById("accountType"),

        ngoSection: document.getElementById("ngoSection"),

        organizationName: document.getElementById("organizationName"),
        registrationNumber: document.getElementById("registrationNumber"),
        organizationType: document.getElementById("organizationType"),
        address: document.getElementById("address"),
        organizationDescription: document.getElementById("organizationDescription"),

        verificationBadge: document.getElementById("verificationBadge"),
        documentName: document.getElementById("documentName"),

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

    function setText(element, value) {
        if (element) {
            element.textContent = value || "";
        }
    }

    // ==========================================
    // 6. DISPLAY PERSONAL INFORMATION
    // ==========================================

    function loadProfile() {

        const profile = registeredUser.profile || {};
        const organization = registeredUser.organization || {};

        const name =
            registeredUser.name ||
            profile.name ||
            "";

        const email =
            registeredUser.email ||
            profile.email ||
            "";

        const phone =
            registeredUser.phone ||
            profile.phone ||
            "";

        const isNGO = registeredUser.role === "ngo";

        const accountType = isNGO
            ? "NGO / Organization"
            : "Individual";

        // Sidebar
        setText(elements.sidebarName, name);
        setText(elements.sidebarEmail, email);

        setText(
            elements.avatar,
            name.charAt(0).toUpperCase() || "U"
        );

        setText(elements.accountBadge, accountType);
        setText(elements.sidebarRole, accountType);

        // Registration date
        if (registeredUser.createdAt) {
            const date = new Date(registeredUser.createdAt);

            setText(
                elements.memberSince,
                isNaN(date.getTime())
                    ? "-"
                    : date.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                    })
            );
        } else {
            setText(elements.memberSince, "-");
        }

        // Personal details
        setValue(elements.fullName, name);
        setValue(elements.email, email);
        setValue(elements.phone, phone);
        setValue(elements.accountType, accountType);

        // ======================================
        // 7. NGO INFORMATION
        // ======================================

        if (elements.ngoSection) {
            elements.ngoSection.hidden = !isNGO;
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
                elements.address,
                profile.address
            );

            setValue(
                elements.organizationDescription,
                organization.description
            );

            const status =
                organization.verificationStatus || "pending";

            const formattedStatus =
                status.charAt(0).toUpperCase() + status.slice(1);

            setText(
                elements.verificationBadge,
                formattedStatus === "Verified"
                    ? "Verified"
                    : formattedStatus === "Rejected"
                    ? "Verification Rejected"
                    : "Pending Verification"
            );

            setText(
                elements.documentName,
                organization.documentFileName ||
                "No document information available"
            );
        }
    }

    // ==========================================
    // 8. LOGOUT
    // ==========================================

    if (elements.logoutButton) {

        elements.logoutButton.addEventListener("click", () => {

            const confirmLogout = confirm(
                "Are you sure you want to log out?"
            );

            if (!confirmLogout) return;

            sessionStorage.removeItem(CURRENT_USER_KEY);

            window.location.replace("login.html");

        });

    }

    // ==========================================
    // 9. INITIALIZE PROFILE
    // ==========================================

    loadProfile();

});
