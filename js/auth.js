
document.addEventListener("DOMContentLoaded", () => {

    const USERS_KEY = "kindlinkUsers";
    const CURRENT_USER_KEY = "kindlinkCurrentUser";

    // Get saved users
    function getUsers() {
        try {
            return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function showMessage(element, message, type) {
        if (!element) return;

        element.textContent = message;
        element.className = "form-message " + type;
    }

    function normalizePhone(phone) {
        return phone.replace(/\D/g, "");
    }

    // Password visibility
    document.querySelectorAll(".toggle-password").forEach(button => {
        button.addEventListener("click", () => {
            const target = document.getElementById(button.dataset.target);

            if (!target) return;

            const isPassword = target.type === "password";
            target.type = isPassword ? "text" : "password";
            button.textContent = isPassword ? "Hide" : "Show";
        });
    });

    // NGO fields
    const accountType = document.getElementById("accountType");
    const ngoFields = document.getElementById("ngoFields");

    if (accountType && ngoFields) {
        const organizationName = document.getElementById("organizationName");
        const registrationNumber = document.getElementById("registrationNumber");
        const organizationType = document.getElementById("organizationType");

        function updateNGOFields() {
            const isNGO = accountType.value === "ngo";

            ngoFields.hidden = !isNGO;

            organizationName.required = isNGO;
            registrationNumber.required = isNGO;
            organizationType.required = isNGO;
        }

        accountType.addEventListener("change", updateNGOFields);
        updateNGOFields();
    }

    // Registration
    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", event => {
            event.preventDefault();

            const message = document.getElementById("registerMessage");

            const accountTypeValue = accountType.value;
            const fullName = document.getElementById("fullName").value.trim();
            const email = document.getElementById("registerEmail").value.trim().toLowerCase();
            const phone = document.getElementById("phone").value.trim();
            const address = document.getElementById("address").value.trim();

            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            const agreeTerms = document.getElementById("agreeTerms").checked;

            if (!accountTypeValue) {
                showMessage(message, "Please select an account type.", "error");
                return;
            }

            if (fullName.length < 2) {
                showMessage(message, "Please enter your full name.", "error");
                return;
            }

            if (normalizePhone(phone).length < 10) {
                showMessage(message, "Please enter a valid phone number.", "error");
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

            const duplicate = users.some(user =>
                user.email === email ||
                normalizePhone(user.phone || "") === normalizePhone(phone)
            );

            if (duplicate) {
                showMessage(message, "An account with this email or phone already exists.", "error");
                return;
            }

            let organization = null;

            if (accountTypeValue === "ngo") {
                const name = document.getElementById("organizationName").value.trim();
                const registration = document.getElementById("registrationNumber").value.trim();
                const type = document.getElementById("organizationType").value;
                const description = document.getElementById("organizationDescription").value.trim();
                const documentInput = document.getElementById("verificationDocument");

                if (!name || !registration || !type) {
                    showMessage(message, "Please complete all required organization details.", "error");
                    return;
                }

                if (!documentInput.files.length) {
                    showMessage(message, "Please select an organization verification document.", "error");
                    return;
                }

                organization = {
                    name,
                    registrationNumber: registration,
                    type,
                    description,
                    verificationStatus: "pending",
                    documentSelected: true
                };
            }

            const newUser = {
                id: "KL" + Date.now(),
                accountType: accountTypeValue,
                fullName,
                email,
                phone,
                address,
                password,
                organization,
                createdAt: new Date().toISOString()
            };

            users.push(newUser);
            saveUsers(users);

            showMessage(
                message,
                accountTypeValue === "ngo"
                    ? "Account created! Your organization verification is pending. You can now sign in."
                    : "Account created successfully! You can now sign in.",
                "success"
            );

            registerForm.reset();

            if (accountType && ngoFields) {
                ngoFields.hidden = true;
            }

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1800);
        });
    }

    // Login
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", event => {
            event.preventDefault();

            const message = document.getElementById("loginMessage");

            const identifier = document.getElementById("loginEmail")
                .value.trim().toLowerCase();

            const password = document.getElementById("loginPassword").value;

            const users = getUsers();

            const user = users.find(savedUser =>
                savedUser.email === identifier ||
                normalizePhone(savedUser.phone || "") === normalizePhone(identifier)
            );

            if (!user || user.password !== password) {
                showMessage(message, "Invalid email/phone number or password.", "error");
                return;
            }

            // Do not store the password in the current-user session.
            const { password: savedPassword, ...safeUser } = user;

            sessionStorage.setItem(
                CURRENT_USER_KEY,
                JSON.stringify(safeUser)
            );

            if (document.getElementById("rememberMe")?.checked) {
                localStorage.setItem("kindlinkRememberedUser", identifier);
            } else {
                localStorage.removeItem("kindlinkRememberedUser");
            }

            showMessage(message, "Login successful! Redirecting...", "success");

            setTimeout(() => {
                window.location.href = "../index.html";
            }, 1000);
        });
    }

    // Remembered login identifier
    const rememberedUser = localStorage.getItem("kindlinkRememberedUser");
    const loginEmail = document.getElementById("loginEmail");

    if (rememberedUser && loginEmail) {
        loginEmail.value = rememberedUser;

        const rememberCheckbox = document.getElementById("rememberMe");
        if (rememberCheckbox) rememberCheckbox.checked = true;
    }

});
