
document.addEventListener("DOMContentLoaded", () => {

    const authCard = document.querySelector(".auth-card");

    const showRegister = document.getElementById("showRegister");
    const showLogin = document.getElementById("showLogin");

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    const registerRole = document.getElementById("registerRole");

    const individualFields = document.getElementById("individualFields");
    const organizationFields = document.getElementById("organizationFields");
    const volunteerFields = document.getElementById("volunteerFields");

    // ------------------------------------------
    // SLIDING PANEL
    // ------------------------------------------

    function openRegister() {
        authCard.classList.add("show-register");
        history.replaceState(null, "", "login.html?mode=register");
    }

    function openLogin() {
        authCard.classList.remove("show-register");
        history.replaceState(null, "", "login.html");
    }

    showRegister.addEventListener("click", openRegister);
    showLogin.addEventListener("click", openLogin);

    // Open registration directly when URL has ?mode=register
    const params = new URLSearchParams(window.location.search);

    if (params.get("mode") === "register") {
        authCard.classList.add("show-register");
    }

    // ------------------------------------------
    // ROLE-BASED REGISTRATION FIELDS
    // ------------------------------------------

    function updateRoleFields() {

        const role = registerRole.value;

        individualFields.hidden = true;
        organizationFields.hidden = true;
        volunteerFields.hidden = true;

        if (role === "donor" || role === "ngo") {
            individualFields.hidden = false;
        }

        if (role === "volunteer") {
            individualFields.hidden = false;
            volunteerFields.hidden = false;
        }

        if (role === "organization") {
            organizationFields.hidden = false;
        }

        // Only visible fields participate in required validation.
        const roleSections = [
            individualFields,
            organizationFields,
            volunteerFields
        ];

        roleSections.forEach(section => {
            section.querySelectorAll("input, select, textarea").forEach(field => {
                field.required = false;
            });
        });

        if (role === "donor" || role === "ngo" || role === "volunteer") {
            document.getElementById("fullName").required = true;
            document.getElementById("phone").required = true;
            document.getElementById("address").required = true;
        }

        if (role === "organization") {
            document.getElementById("organizationName").required = true;
            document.getElementById("organizationPhone").required = true;
            document.getElementById("organizationAddress").required = true;
            document.getElementById("registrationNumber").required = true;
        }

        if (role === "volunteer") {
            document.getElementById("volunteerInterests").required = true;
        }
    }

    registerRole.addEventListener("change", updateRoleFields);

    // ------------------------------------------
    // PASSWORD VISIBILITY
    // ------------------------------------------

    document.querySelectorAll(".password-toggle").forEach(button => {

        button.addEventListener("click", () => {

            const target = document.getElementById(button.dataset.target);

            if (!target) return;

            const isPassword = target.type === "password";

            target.type = isPassword ? "text" : "password";
            button.textContent = isPassword ? "Hide" : "Show";

        });

    });

    // ------------------------------------------
    // LOGIN FORM
    // ------------------------------------------

    loginForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!loginForm.reportValidity()) return;

        alert(
            "Login form validated successfully!\n\n" +
            "Backend authentication is not connected yet."
        );

    });

    // ------------------------------------------
    // REGISTRATION FORM
    // ------------------------------------------

    registerForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!registerForm.reportValidity()) return;

        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match. Please check again.");
            return;
        }

        alert(
            "Registration form validated successfully!\n\n" +
            "Backend registration is not connected yet."
        );

    });

    // ------------------------------------------
    // FORGOT PASSWORD
    // ------------------------------------------

    const forgotPassword = document.getElementById("forgotPassword");

    forgotPassword.addEventListener("click", event => {
        event.preventDefault();
        alert("Password recovery will be available after backend integration.");
    });

    // Initialize role fields
    updateRoleFields();

});
