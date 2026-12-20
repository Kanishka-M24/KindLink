
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // STORAGE
    // ==========================================

    const USERS_KEY = "kindlinkUsers";
    const CURRENT_USER_KEY = "kindlinkCurrentUser";

    function getUsers() {
        try {
            return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        } catch (error) {
            console.error("Unable to read users:", error);
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    // ==========================================
    // ELEMENTS
    // ==========================================

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    const authCard = document.getElementById("authCard");

    const showRegister = document.getElementById("showRegister");
    const showLogin = document.getElementById("showLogin");

    const mobileShowRegister = document.getElementById("mobileShowRegister");
    const mobileShowLogin = document.getElementById("mobileShowLogin");

    const accountType = document.getElementById("accountType");
    const ngoFields = document.getElementById("ngoFields");

    // ==========================================
    // LOGIN / REGISTER SLIDING UI
    // ==========================================

    function openRegister() {
        if (authCard) authCard.classList.add("active");
    }

    function openLogin() {
        if (authCard) authCard.classList.remove("active");
    }

    showRegister?.addEventListener("click", openRegister);
    showLogin?.addEventListener("click", openLogin);

    mobileShowRegister?.addEventListener("click", openRegister);
    mobileShowLogin?.addEventListener("click", openLogin);

    // Open registration panel when URL contains ?mode=register
    const pageParams = new URLSearchParams(window.location.search);

    if (pageParams.get("mode") === "register") {
        openRegister();
    }

    // ==========================================
    // ACCOUNT TYPE
    // ==========================================

    function updateNGOFields() {
        if (!accountType || !ngoFields) return;

        const isNGO = accountType.value === "ngo";

        ngoFields.hidden = !isNGO;

        ngoFields.querySelectorAll("input, select, textarea")
            .forEach(field => {
                field.required = isNGO;
            });
    }

    accountType?.addEventListener("change", updateNGOFields);

    updateNGOFields();

    // ==========================================
    // PASSWORD VISIBILITY
    // ==========================================

    document.querySelectorAll(".toggle-password").forEach(button => {

        button.addEventListener("click", () => {

            const targetId = button.dataset.target;
            const passwordInput = document.getElementById(targetId);

            if (!passwordInput) return;

            const isPassword = passwordInput.type === "password";

            passwordInput.type = isPassword ? "text" : "password";
            button.textContent = isPassword ? "Hide" : "Show";

        });

    });

    // ==========================================
    // MESSAGE HELPER
    // ==========================================

    function showMessage(elementId, message, success = false) {

        const element = document.getElementById(elementId);

        if (!element) return;

        element.textContent = message;
        element.style.color = success ? "#237A50" : "#C0392B";

    }

    // ==========================================
    // GET REGISTRATION VALUES
    // ==========================================

    function getValue(id) {
        return document.getElementById(id)?.value.trim() || "";
    }

    // ==========================================
    // REGISTER
    // ==========================================

    registerForm?.addEventListener("submit", event => {

        event.preventDefault();

        const name = getValue("fullName");
        const email = getValue("registerEmail").toLowerCase();
        const phone = getValue("phone");

        const password = document.getElementById("registerPassword")?.value || "";
        const confirmPassword = document.getElementById("confirmPassword")?.value || "";

        const selectedAccountType = accountType?.value || "individual";
        const isNGO = selectedAccountType === "ngo";

        const users = getUsers();

        if (!name || !email || !phone || !password) {
            showMessage("registerMessage", "Please fill in all required fields.");
            return;
        }

        if (password.length < 8) {
            showMessage("registerMessage", "Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("registerMessage", "Passwords do not match.");
            return;
        }

        if (users.some(user => user.email?.toLowerCase() === email)) {
            showMessage("registerMessage", "This email is already registered.");
            return;
        }

        if (users.some(user => user.phone === phone)) {
            showMessage("registerMessage", "This phone number is already registered.");
            return;
        }

        let organization = null;

        if (isNGO) {

            const organizationName = getValue("organizationName");
            const registrationNumber = getValue("registrationNumber");
            const organizationType = getValue("organizationType");
            const organizationDescription = getValue("organizationDescription");

            const address = getValue("address");

            const verificationDocument =
                document.getElementById("verificationDocument")?.files[0];

            if (
                !organizationName ||
                !registrationNumber ||
                !organizationType ||
                !organizationDescription ||
                !address ||
                !verificationDocument
            ) {
                showMessage("registerMessage", "Please complete all NGO details.");
                return;
            }

            organization = {
                name: organizationName,
                registrationNumber,
                type: organizationType,
                description: organizationDescription,
                documentFileName: verificationDocument.name,
                verificationStatus: "pending"
            };

        }

        const newUser = {

            id: Date.now(),

            name,
            email,
            phone,
            password,

            role: selectedAccountType,

            profile: {
                name,
                email,
                phone,
                address: isNGO ? getValue("address") : ""
            },

            organization,

            createdAt: new Date().toISOString()

        };

        users.push(newUser);
        saveUsers(users);

        showMessage(
            "registerMessage",
            "Account created successfully! Please sign in.",
            true
        );

        registerForm.reset();
        updateNGOFields();

        setTimeout(openLogin, 1000);

    });

    // ==========================================
    // LOGIN
    // ==========================================

    loginForm?.addEventListener("submit", event => {

        event.preventDefault();

        const loginValue = getValue("loginEmail").toLowerCase();

        const password = document.getElementById("loginPassword")?.value || "";

        const users = getUsers();

        const user = users.find(account => {

            const emailMatches =
                account.email?.toLowerCase() === loginValue;

            const phoneMatches =
                account.phone === loginValue;

            return (emailMatches || phoneMatches) &&
                account.password === password;

        });

        if (!user) {
            showMessage(
                "loginMessage",
                "Invalid email/phone number or password."
            );
            return;
        }

        // Save logged-in user
        const currentUser = {

            id: user.id,
            name: user.name || user.profile?.name || "",
            email: user.email,
            phone: user.phone || user.profile?.phone || "",
            role: user.role || "individual",

            profile: user.profile || {},

            organization: user.organization || null

        };

        sessionStorage.setItem(
            CURRENT_USER_KEY,
            JSON.stringify(currentUser)
        );

        showMessage("loginMessage", "Login successful! Redirecting...", true);

        // ==========================================
        // REDIRECT TO REQUESTED PAGE
        // ==========================================

        setTimeout(() => {

            const params = new URLSearchParams(window.location.search);
            const nextPage = params.get("next");

            // Only allow this known internal destination
            if (nextPage === "profile.html") {
                window.location.href = "profile.html";
            } else {
                window.location.href = "../index.html";
            }

        }, 800);

    });

});
