
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // LOGIN FUNCTIONALITY
    // =====================================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        const password = document.getElementById("password");
        const togglePassword = document.getElementById("togglePassword");

        // Show / Hide Password
        if (togglePassword && password) {

            togglePassword.addEventListener("click", function () {

                if (password.type === "password") {
                    password.type = "text";
                    togglePassword.textContent = "Hide";
                } else {
                    password.type = "password";
                    togglePassword.textContent = "Show";
                }

            });

        }

        // Login Form Validation
        loginForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const role = document.getElementById("userRole").value;
            const email = document.getElementById("email").value.trim();
            const loginPassword = password.value;

            if (!role || !email || !loginPassword) {
                alert("Please fill in all the required fields.");
                return;
            }

            alert(
                "Login form validated successfully!\n\n" +
                "Backend authentication will be connected later."
            );

        });

    }


    // =====================================
    // REGISTRATION FUNCTIONALITY
    // =====================================

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {

        const roleSelect = document.getElementById("registerRole");

        const individualFields =
            document.getElementById("individualFields");

        const organizationFields =
            document.getElementById("organizationFields");

        const volunteerFields =
            document.getElementById("volunteerFields");

        const fullName = document.getElementById("fullName");
        const phone = document.getElementById("phone");
        const address = document.getElementById("address");

        const organizationName =
            document.getElementById("organizationName");

        const organizationPhone =
            document.getElementById("organizationPhone");

        const organizationAddress =
            document.getElementById("organizationAddress");

        const registrationNumber =
            document.getElementById("registrationNumber");

        const organizationDescription =
            document.getElementById("organizationDescription");

        const volunteerSkills =
            document.getElementById("volunteerSkills");

        const volunteerInterests =
            document.getElementById("volunteerInterests");

        const registerPassword =
            document.getElementById("registerPassword");

        const confirmPassword =
            document.getElementById("confirmPassword");


        // =====================================
        // ROLE-BASED FIELD DISPLAY
        // =====================================

        function updateRegistrationFields() {

            const selectedRole = roleSelect.value;

            const isIndividual =
                selectedRole === "donor" ||
                selectedRole === "volunteer";

            const isOrganization =
                selectedRole === "ngo" ||
                selectedRole === "organization";

            const isVolunteer =
                selectedRole === "volunteer";

            // Display relevant sections
            individualFields.hidden = !isIndividual;

            organizationFields.hidden = !isOrganization;

            volunteerFields.hidden = !isVolunteer;


            // Reset required fields
            fullName.required = false;
            phone.required = false;
            address.required = false;

            organizationName.required = false;
            organizationPhone.required = false;
            organizationAddress.required = false;
            registrationNumber.required = false;

            volunteerSkills.required = false;
            volunteerInterests.required = false;


            // Food Donor and Volunteer
            if (isIndividual) {

                fullName.required = true;
                phone.required = true;
                address.required = true;

            }


            // NGO and Organization
            if (isOrganization) {

                organizationName.required = true;
                organizationPhone.required = true;
                organizationAddress.required = true;
                registrationNumber.required = true;
                organizationDescription.required = true;

            }


            // Volunteer
            if (isVolunteer) {

                volunteerSkills.required = true;
                volunteerInterests.required = true;

            }

        }


        // Listen for role selection
        roleSelect.addEventListener(
            "change",
            updateRegistrationFields
        );


        // Initial state
        updateRegistrationFields();


        // =====================================
        // REGISTRATION FORM SUBMISSION
        // =====================================

        registerForm.addEventListener("submit", function (event) {

            event.preventDefault();

            // Validate all required fields
            if (!registerForm.checkValidity()) {

                registerForm.reportValidity();

                return;

            }


            // Check password length
            if (registerPassword.value.length < 8) {

                alert("Password must contain at least 8 characters.");

                registerPassword.focus();

                return;

            }


            // Check password matching
            if (registerPassword.value !== confirmPassword.value) {

                alert("Passwords do not match. Please try again.");

                confirmPassword.focus();

                return;

            }


            // Check selected role
            const selectedRole = roleSelect.value;

            if (!selectedRole) {

                alert("Please select your role.");

                roleSelect.focus();

                return;

            }


            // Registration validation successful
            alert(
                "Registration details validated successfully!\n\n" +
                "Your selected role: " +
                selectedRole.toUpperCase() +
                "\n\nBackend registration and database connection " +
                "will be implemented later."
            );

        });

    }

});
