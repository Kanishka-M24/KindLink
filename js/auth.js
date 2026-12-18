
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS

    const authCard = document.getElementById("authCard");

    const showRegister = document.getElementById("showRegister");
    const showLogin = document.getElementById("showLogin");

    const mobileShowRegister = document.getElementById("mobileShowRegister");
    const mobileShowLogin = document.getElementById("mobileShowLogin");

    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");


    // SWITCH BETWEEN LOGIN AND REGISTER

    function openRegister() {
        authCard.classList.add("active");
        clearMessages();
    }

    function openLogin() {
        authCard.classList.remove("active");
        clearMessages();
    }

    showRegister.addEventListener("click", openRegister);
    showLogin.addEventListener("click", openLogin);

    mobileShowRegister.addEventListener("click", openRegister);
    mobileShowLogin.addEventListener("click", openLogin);


    // OPEN REGISTER DIRECTLY USING URL PARAMETER

    const params = new URLSearchParams(window.location.search);

    if (params.get("mode") === "register") {
        openRegister();
    }


    // PASSWORD VISIBILITY

    document.querySelectorAll(".toggle-password").forEach(button => {

        button.addEventListener("click", () => {

            const input = document.getElementById(button.dataset.target);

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

        element.textContent = message;
        element.className = "form-message " + type;

    }

    function clearMessages() {

        document.querySelectorAll(".form-message").forEach(message => {

            message.textContent = "";
            message.className = "form-message";

        });

    }


    // STORAGE

    function getUsers() {

        return JSON.parse(
            localStorage.getItem("kindlinkUsers") || "[]"
        );

    }

    function saveUsers(users) {

        localStorage.setItem(
            "kindlinkUsers",
            JSON.stringify(users)
        );

    }


    // NORMALIZE PHONE NUMBER

    function normalizePhone(phone) {

        return phone.replace(/\D/g, "");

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
                "Please fill in all the required fields.",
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


        // CHECK EXISTING USERS

        const users = getUsers();

        const emailExists = users.some(user =>
            user.email === email
        );

        const phoneExists = users.some(user =>
            normalizePhone(user.phone) === normalizedPhone
        );


        if (emailExists) {

            showMessage(
                message,
                "This email address is already registered.",
                "error"
            );

            return;

        }

        if (phoneExists) {

            showMessage(
                message,
                "This phone number is already registered.",
                "error"
            );

            return;

        }


        // CREATE ACCOUNT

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


        // SUCCESS MESSAGE

        showMessage(
            message,
            "Account created successfully! You can now sign in.",
            "success"
        );


        // RESET FORM

        registerForm.reset();


        // MOVE TO LOGIN

        setTimeout(() => {

            openLogin();

            document.getElementById("loginEmail").value = email;

        }, 1200);

    });


    // LOGIN USING EMAIL OR PHONE NUMBER

    loginForm.addEventListener("submit", event => {

        event.preventDefault();

        const message = document.getElementById("loginMessage");

        const identifier = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword").value;


        const users = getUsers();


        // FIND USER BY EMAIL OR PHONE

        const user = users.find(item => {

            const emailMatch = item.email === identifier;

            const phoneMatch =
                normalizePhone(item.phone) === normalizePhone(identifier);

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

        sessionStorage.setItem(

            "kindlinkCurrentUser",

            JSON.stringify({

                id: user.id,

                name: user.name,

                email: user.email,

                phone: user.phone

            })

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
