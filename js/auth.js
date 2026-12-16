
document.addEventListener("DOMContentLoaded", () => {

    const authCard = document.getElementById("authCard");

    const showRegister = document.getElementById("showRegister");
    const showLogin = document.getElementById("showLogin");

    const mobileShowRegister = document.getElementById("mobileShowRegister");
    const mobileShowLogin = document.getElementById("mobileShowLogin");

    const registerRole = document.getElementById("registerRole");

    const individualFields = document.getElementById("individualFields");
    const organizationFields = document.getElementById("organizationFields");
    const volunteerFields = document.getElementById("volunteerFields");

    // SWITCH TO REGISTER

    function openRegister() {
        authCard.classList.add("active");
        clearMessages();
    }

    // SWITCH TO LOGIN

    function openLogin() {
        authCard.classList.remove("active");
        clearMessages();
    }

    showRegister.addEventListener("click", openRegister);
    showLogin.addEventListener("click", openLogin);

    mobileShowRegister.addEventListener("click", openRegister);
    mobileShowLogin.addEventListener("click", openLogin);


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


    // ROLE-BASED REGISTRATION FIELDS

    function updateRoleFields() {

        const role = registerRole.value;

        individualFields.hidden = role === "organization" || !role;
        organizationFields.hidden = role !== "organization";
        volunteerFields.hidden = role !== "volunteer";

        // Clear old required rules
        document.querySelectorAll(
            "#individualFields input, #organizationFields input, #organizationFields textarea, #volunteerFields input"
        ).forEach(field => {
            field.required = false;
        });

        if (role === "donor" || role === "ngo") {
            document.getElementById("fullName").required = true;
            document.getElementById("phone").required = true;
            document.getElementById("address").required = true;
        }

        if (role === "volunteer") {
            document.getElementById("fullName").required = true;
            document.getElementById("phone").required = true;
            document.getElementById("volunteerSkills").required = true;
        }

        if (role === "organization") {
            document.getElementById("organizationName").required = true;
            document.getElementById("organizationPhone").required = true;
            document.getElementById("organizationAddress").required = true;
        }
    }

    registerRole.addEventListener("change", updateRoleFields);


    // SHOW MESSAGES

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


    // DEMO STORAGE

    function getUsers() {
        return JSON.parse(localStorage.getItem("kindlinkUsers") || "[]");
    }

    function saveUsers(users) {
        localStorage.setItem("kindlinkUsers", JSON.stringify(users));
    }


    // REGISTRATION

    const registerForm = document.getElementById("registerForm");

    registerForm.addEventListener("submit", event => {

        event.preventDefault();

        const message = document.getElementById("registerMessage");

        updateRoleFields();

        const role = registerRole.value;
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const agreeTerms = document.getElementById("agreeTerms").checked;

        if (!role) {
            showMessage(message, "Please select your role.", "error");
            return;
        }

        if (password.length < 8) {
            showMessage(message, "Password must contain at least 8 characters.", "error");
            return;
        }

        if (password !== confirmPassword) {
            showMessage(message, "Passwords do not match.", "error");
            return;
        }

        if (!agreeTerms) {
            showMessage(message, "Please accept the terms and conditions.", "error");
            return;
        }

        const users = getUsers();

        if (users.some(user => user.email === email)) {
            showMessage(message, "This email is already registered.", "error");
            return;
        }

        let profile = {};

        if (role === "donor" || role === "ngo" || role === "volunteer") {
            profile.name = document.getElementById("fullName").value.trim();
            profile.phone = document.getElementById("phone").value.trim();
            profile.address = document.getElementById("address").value.trim();
        }

        if (role === "organization") {
            profile.name = document.getElementById("organizationName").value.trim();
            profile.phone = document.getElementById("organizationPhone").value.trim();
            profile.address = document.getElementById("organizationAddress").value.trim();
            profile.registrationNumber = document.getElementById("registrationNumber").value.trim();
            profile.description = document.getElementById("organizationDescription").value.trim();
        }

        if (role === "volunteer") {
            profile.skills = document.getElementById("volunteerSkills").value.trim();
            profile.interests = document.getElementById("volunteerInterests").value.trim();
        }

        // DEMO ONLY: Do not store real passwords in localStorage.
        // Use a secure backend with password hashing for a real application.

        const newUser = {
            id: Date.now(),
            role,
            email,
            profile
        };

        users.push(newUser);
        saveUsers(users);

        showMessage(
            message,
            "Account created successfully! You can now sign in.",
            "success"
        );

        registerForm.reset();
        updateRoleFields();

        setTimeout(() => {
            openLogin();
            document.getElementById("loginEmail").value = email;
        }, 1200);

    });


    // LOGIN

    const loginForm = document.getElementById("loginForm");

    loginForm.addEventListener("submit", event => {

        event.preventDefault();

        const message = document.getElementById("loginMessage");

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        const users = getUsers();

        const user = users.find(item => item.email === email);

        if (!user) {
            showMessage(message, "Account not found. Please register first.", "error");
            return;
        }

        // Demo mode: this frontend-only example does not authenticate passwords.
        showMessage(
            message,
            "This demo has no secure login backend yet. Connect your backend to verify credentials.",
            "error"
        );

    });

    updateRoleFields();

});
