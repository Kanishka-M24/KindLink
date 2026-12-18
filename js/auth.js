
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. HTML ELEMENTS
    // =====================================

    const authCard = document.getElementById("authCard");

    const showRegister = document.getElementById("showRegister");
    const showLogin = document.getElementById("showLogin");

    const mobileShowRegister = document.getElementById("mobileShowRegister");
    const mobileShowLogin = document.getElementById("mobileShowLogin");

    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");

    const accountType = document.getElementById("accountType");
    const ngoFields = document.getElementById("ngoFields");


    // =====================================
    // 2. SWITCH BETWEEN LOGIN AND REGISTER
    // =====================================

    function clearMessages() {

        document.querySelectorAll(".form-message").forEach(message => {
            message.textContent = "";
            message.className = "form-message";
        });

    }

    function openRegister() {

        authCard.classList.add("active");
        clearMessages();

    }

    function openLogin() {

        authCard.classList.remove("active");
        clearMessages();

    }

    showRegister?.addEventListener("click", openRegister);
    showLogin?.addEventListener("click", openLogin);

    mobileShowRegister?.addEventListener("click", openRegister);
    mobileShowLogin?.addEventListener("click", openLogin);


    // Open register panel from register.html?mode=register

    const params = new URLSearchParams(window.location.search);

    if (params.get("mode") === "register") {
        openRegister();
    }


    // =====================================
    // 3. PASSWORD VISIBILITY
    // =====================================

    document.querySelectorAll(".toggle-password").forEach(button => {

        button.addEventListener("click", () => {

            const input = document.getElementById(button.dataset.target);

            if (!input) return;

            if (input.type === "password") {

                input.type = "text";
                button.textContent = "Hide";

            } else {

                input.type = "password";
                button.textContent = "Show";

            }

        });

    });


    // =====================================
    // 4. MESSAGE FUNCTION
    // =====================================

    function showMessage(element, message, type) {

        if (!element) return;

        element.textContent = message;
        element.className = "form-message " + type;

    }


    // =====================================
    // 5. LOCAL STORAGE
    // =====================================

    function getUsers() {

        try {

            const users = JSON.parse(
                localStorage.getItem("kindlinkUsers") || "[]"
            );

            return Array.isArray(users) ? users : [];

        } catch (error) {

            console.error("Unable to read saved users:", error);
            return [];

        }

    }

    function saveUsers(users) {

        localStorage.setItem(
            "kindlinkUsers",
            JSON.stringify(users)
        );

    }


    // =====================================
    // 6. HELPER FUNCTIONS
    // =====================================

    function getUserPhone(user) {

        return String(
            user.phone || user.profile?.phone || ""
        );

    }

    function getUserName(user) {

        return user.name || user.profile?.name || "";

    }

    function normalizePhone(phone) {

        return String(phone || "").replace(/\D/g, "");

    }


    // =====================================
    // 7. NGO FIELD TOGGLE
    // =====================================

    function updateNGOFields() {

        const isNGO = accountType.value === "ngo";

        // Show NGO fields only for NGO accounts
        ngoFields.hidden = !isNGO;

        // Enable or disable NGO fields
        const ngoInputs = ngoFields.querySelectorAll(
            "input, select, textarea"
        );

        ngoInputs.forEach(input => {

            input.disabled = !isNGO;

            if (
                input.id === "address" ||
                input.id === "organizationName" ||
                input.id === "registrationNumber" ||
                input.id === "organizationType" ||
                input.id === "verificationDocument"
            ) {

                input.required = isNGO;

            }

        });

    }

    accountType.addEventListener("change", updateNGOFields);

    // Initial state
    updateNGOFields();


    // =====================================
    // 8. REGISTRATION
    // =====================================

    registerForm.addEventListener("submit", event => {

        event.preventDefault();

        const message = document.getElementById("registerMessage");

        // Common details

        const selectedAccountType = accountType.value;

        const name = document.getElementById("fullName")
            .value.trim();

        const email = document.getElementById("registerEmail")
            .value.trim().toLowerCase();

        const phone = document.getElementById("phone")
            .value.trim();

        const normalizedPhone = normalizePhone(phone);

        const password = document.getElementById("registerPassword")
            .value;

        const confirmPassword = document.getElementById("confirmPassword")
            .value;

        const isNGO = selectedAccountType === "ngo";


        // NGO details

        const address = document.getElementById("address")
            .value.trim();

        const organizationName = document.getElementById("organizationName")
            .value.trim();

        const registrationNumber = document.getElementById("registrationNumber")
            .value.trim();

        const organizationType = document.getElementById("organizationType")
            .value;

        const organizationDescription =
            document.getElementById("organizationDescription")
                .value.trim();

        const verificationDocument =
            document.getElementById("verificationDocument").files[0];


        // ---------------------------------
        // VALIDATION
        // ---------------------------------

        if (!selectedAccountType) {

            showMessage(
                message,
                "Please select your account type.",
                "error"
            );

            return;

        }

        if (!name || !email || !phone || !password || !confirmPassword) {

            showMessage(
                message,
                "Please fill in all required fields.",
                "error"
            );

            return;

        }

        if (!/^[0-9]{10}$/.test(normalizedPhone)) {

            showMessage(
                message,
                "Please enter a valid 10-digit phone number.",
                "error"
            );

            return;

        }

        if (password.length < 8) {

            showMessage(
                message,
                "Password must contain at least 8 characters.",
                "error"
            );

            return;

        }

        if (password !== confirmPassword) {

            showMessage(
                message,
                "Passwords do not match.",
                "error"
            );

            return;

        }


        // ---------------------------------
        // NGO VALIDATION
        // ---------------------------------

        if (isNGO) {

            if (
                !address ||
                !organizationName ||
                !registrationNumber ||
                !organizationType
            ) {

                showMessage(
                    message,
                    "Please complete all required organization details.",
                    "error"
                );

                return;

            }

            if (!verificationDocument) {

                showMessage(
                    message,
                    "Please upload your organization's registration document.",
                    "error"
                );

                return;

            }

            const allowedTypes = [
                "application/pdf",
                "image/jpeg",
                "image/png"
            ];

            if (!allowedTypes.includes(verificationDocument.type)) {

                showMessage(
                    message,
                    "Please upload a PDF, JPG or PNG document.",
                    "error"
                );

                return;

            }

        }


        // ---------------------------------
        // CHECK EXISTING USERS
        // ---------------------------------

        const users = getUsers();

        const emailExists = users.some(user =>
            String(user.email || "").toLowerCase() === email
        );

        if (emailExists) {

            showMessage(
                message,
                "This email address is already registered.",
                "error"
            );

            return;

        }


        const phoneExists = users.some(user =>
            normalizePhone(getUserPhone(user)) === normalizedPhone
        );

        if (phoneExists) {

            showMessage(
                message,
                "This phone number is already registered.",
                "error"
            );

            return;

        }


        // ---------------------------------
        // CREATE USER
        // ---------------------------------

        const newUser = {

            id: Date.now(),

            name: name,

            email: email,

            phone: phone,

            password: password,

            role: selectedAccountType,

            profile: {

                name: name,

                email: email,

                phone: phone,

                // Individual accounts do not have an address
                address: isNGO ? address : ""

            },

            organization: isNGO ? {

                name: organizationName,

                registrationNumber: registrationNumber,

                type: organizationType,

                description: organizationDescription,

                documentFileName: verificationDocument.name,

                verificationStatus: "pending"

            } : null,

            createdAt: new Date().toISOString()

        };


        users.push(newUser);

        saveUsers(users);


        // ---------------------------------
        // SUCCESS MESSAGE
        // ---------------------------------

        showMessage(
            message,
            isNGO
                ? "NGO account created! Your organization verification is pending."
                : "Account created successfully! You can now sign in.",
            "success"
        );


        const registeredEmail = email;

        registerForm.reset();

        updateNGOFields();


        // Move to login panel

        setTimeout(() => {

            openLogin();

            document.getElementById("loginEmail").value = registeredEmail;

        }, 1800);

    });


    // =====================================
    // 9. LOGIN USING EMAIL OR PHONE
    // =====================================

    loginForm.addEventListener("submit", event => {

        event.preventDefault();

        const message = document.getElementById("loginMessage");

        const identifier = document.getElementById("loginEmail")
            .value.trim();

        const normalizedIdentifier = identifier.toLowerCase();

        const normalizedPhone = normalizePhone(identifier);

        const password = document.getElementById("loginPassword")
            .value;


        const users = getUsers();


        // Find matching account

        const user = users.find(item => {

            const emailMatch =
                String(item.email || "").toLowerCase() === normalizedIdentifier;

            const phoneMatch =
                normalizePhone(getUserPhone(item)) === normalizedPhone &&
                normalizedPhone.length === 10;

            return (emailMatch || phoneMatch) &&
                item.password === password;

        });


        if (!user) {

            showMessage(
                message,
                "Invalid email/phone number or password.",
                "error"
            );

            return;

        }


        // ---------------------------------
        // SAVE LOGIN SESSION
        // ---------------------------------

        const currentUser = {

            id: user.id,

            name: getUserName(user),

            email: user.email,

            phone: getUserPhone(user),

            role: user.role || "individual",

            profile: user.profile || {},

            organization: user.organization || null

        };


        sessionStorage.setItem(
            "kindlinkCurrentUser",
            JSON.stringify(currentUser)
        );


        showMessage(
            message,
            "Login successful! Welcome to KindLink.",
            "success"
        );


        // Redirect to homepage

        setTimeout(() => {

            window.location.href = "../index.html";

        }, 800);

    });

});
