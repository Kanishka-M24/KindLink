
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

    // SWITCH FORMS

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


    // ROLE-BASED FIELDS

    function updateRoleFields() {

        const role = registerRole.value;

        individualFields.hidden = role === "organization" || !role;
        organizationFields.hidden = role !== "organization";
        volunteerFields.hidden = role !== "volunteer";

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
        return JSON.parse(localStorage.getItem("kindlinkUsers") || "[]");
    }

    function saveUsers(users) {
        localStorage.setItem("kindlinkUsers", JSON.stringify(users));
    }


    // REGISTER

    const registerForm = document.getElementById("registerForm");

    registerForm.addEventListener("submit", event => {

        event.preventDefault();

        const message = document.getElementById("registerMessage");

        updateRoleFields();

        const role = registerRole.value;
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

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

        const newUser = {
            id: Date.now(),
            role,
            email,
            password,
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

        const user = users.find(item =>
            item.email === email && item.password === password
        );

        if (!user) {
            showMessage(
                message,
                "Invalid email or password. Please try again.",
                "error"
            );
            return;
        }

        // SAVE CURRENT LOGIN SESSION

        sessionStorage.setItem(
            "kindlinkCurrentUser",
            JSON.stringify({
                id: user.id,
                email: user.email,
                role: user.role,
                profile: user.profile
            })
        );

        showMessage(
            message,
            "Login successful! Welcome to KindLink.",
            "success"
        );

        // GO TO HOME PAGE

        setTimeout(() => {
            window.location.href = "../index.html";
        }, 800);

    });

    updateRoleFields();

});
