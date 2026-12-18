
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS

    const authCard = document.getElementById("authCard");

    const showRegister = document.getElementById("showRegister");
    const showLogin = document.getElementById("showLogin");

    const mobileShowRegister = document.getElementById("mobileShowRegister");
    const mobileShowLogin = document.getElementById("mobileShowLogin");

    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");


    // SWITCH FORMS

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


    // OPEN REGISTER FROM register.html?mode=register

    const params = new URLSearchParams(window.location.search);

    if (params.get("mode") === "register") {
        openRegister();
    }


    // PASSWORD VISIBILITY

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


    // MESSAGES

    function showMessage(element, message, type) {

        if (!element) return;

        element.textContent = message;
        element.className = "form-message " + type;

    }


    // STORAGE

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


    // SUPPORT OLD AND NEW USER DATA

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


    // REGISTER

    registerForm.addEventListener("submit", event => {

        event.preventDefault();

        const message = document.getElementById("registerMessage");

        const name = document.getElementById("fullName").value.trim();

        const email = document.getElementById("registerEmail")
            .value.trim().toLowerCase();

        const phone = document.getElementById("phone").value.trim();

        const normalizedPhone = normalizePhone(phone);

        const password = document.getElementById("registerPassword").value;

        const confirmPassword = document.getElementById("confirmPassword").value;


        // VALIDATION

        if (!name || !email || !phone || !password || !confirmPassword) {

            showMessage(
                message,
                "Please fill in all required fields.",
                "error"
            );

            return;

        }

        if (normalizedPhone.length < 10 || normalizedPhone.length > 15) {

            showMessage(
                message,
                "Please enter a valid phone number.",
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


        const users = getUsers();


        // CHECK DUPLICATE EMAIL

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


        // CHECK DUPLICATE PHONE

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


        // CREATE NEW USER

        const newUser = {

            id: Date.now(),

            name: name,

            email: email,

            phone: phone,

            password: password,

            createdAt: new Date().toISOString()

        };


        users.push(newUser);

        saveUsers(users);


        showMessage(
            message,
            "Account created successfully! You can now sign in.",
            "success"
        );


        registerForm.reset();


        // MOVE TO LOGIN

        setTimeout(() => {

            openLogin();

            document.getElementById("loginEmail").value = email;

        }, 1200);

    });


    // LOGIN USING EMAIL OR PHONE

    loginForm.addEventListener("submit", event => {

        event.preventDefault();

        const message = document.getElementById("loginMessage");

        const identifier = document.getElementById("loginEmail")
            .value.trim();

        const normalizedIdentifier = identifier.toLowerCase();

        const normalizedPhone = normalizePhone(identifier);

        const password = document.getElementById("loginPassword").value;


        const users = getUsers();


        // FIND MATCHING USER

        const user = users.find(item => {

            const emailMatch =
                String(item.email || "").toLowerCase() === normalizedIdentifier;

            const phoneMatch =
                normalizePhone(getUserPhone(item)) === normalizedPhone &&
                normalizedPhone.length >= 10;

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


        // SAVE LOGIN SESSION

        const currentUser = {

            id: user.id,

            name: getUserName(user),

            email: user.email,

            phone: getUserPhone(user),

            role: user.role || null,

            profile: user.profile || {}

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


        // REDIRECT TO HOME PAGE

        setTimeout(() => {

            window.location.href = "../index.html";

        }, 800);

    });

});

// ACCOUNT TYPE FIELD TOGGLE

const accountType = document.getElementById("accountType");
const ngoFields = document.getElementById("ngoFields");

const organizationName = document.getElementById("organizationName");
const registrationNumber = document.getElementById("registrationNumber");
const organizationType = document.getElementById("organizationType");
const verificationDocument = document.getElementById("verificationDocument");

accountType.addEventListener("change", function () {

    const isNGO = this.value === "ngo";

    ngoFields.hidden = !isNGO;

    organizationName.required = isNGO;
    registrationNumber.required = isNGO;
    organizationType.required = isNGO;
    verificationDocument.required = isNGO;

});
