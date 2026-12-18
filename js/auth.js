
document.addEventListener("DOMContentLoaded", () => {

    const USERS_KEY = "kindlinkUsers";
    const CURRENT_USER_KEY = "kindlinkCurrentUser";

    const authCard = document.getElementById("authCard");

    // --------------------------------
    // SLIDING LOGIN / REGISTER PANEL
    // --------------------------------

    function showRegisterPanel() {
        authCard.classList.add("active");
        history.replaceState(null, "", "#register");
    }

    function showLoginPanel() {
        authCard.classList.remove("active");
        history.replaceState(null, "", location.pathname);
    }

    document.getElementById("showRegister")
        ?.addEventListener("click", showRegisterPanel);

    document.getElementById("showLogin")
        ?.addEventListener("click", showLoginPanel);

    document.querySelector(".mobile-register")
        ?.addEventListener("click", showRegisterPanel);

    document.querySelector(".mobile-login")
        ?.addEventListener("click", showLoginPanel);

    // Directly opening register.html or login.html#register
    if (window.location.hash === "#register") {
        showRegisterPanel();
    }

    // --------------------------------
    // MESSAGE DISPLAY
    // --------------------------------

    function showMessage(element, message, type) {
        if (!element) return;

        element.textContent = message;
        element.className = "form-message " + type;
    }

    // --------------------------------
    // USER STORAGE
    // --------------------------------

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

    function normalizePhone(phone) {
        return phone.replace(/\D/g, "");
    }

    // --------------------------------
    // PASSWORD SHOW / HIDE
    // --------------------------------

    document.querySelectorAll(".toggle-password").forEach(button => {

        button.addEventListener("click", () => {

            const target = document.getElementById(button.dataset.target);

            if (!target) return;

            if (target.type === "password") {
                target.type = "text";
                button.textContent = "Hide";
            } else {
                target.type = "password";
                button.textContent = "Show";
            }

        });

    });

    // --------------------------------
    // NGO FIELD VISIBILITY
    // --------------------------------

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

    // --------------------------------
    // REGISTRATION
    // --------------------------------

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {

        registerForm.addEventListener("submit", event => {

            event.preventDefault();

            const message = document.getElementById("registerMessage");

            const type = accountType.value;
            const fullName = document.getElementById("fullName").value.trim();
            const email = document.getElementById("registerEmail").value.trim().toLowerCase();
            const phone = document.getElementById("phone").value.trim();
            const address = document.getElementById("address").value.trim();

            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            const agreeTerms = document.getElementById("agreeTerms").checked;

            if (!type) {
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

            // ORGANIZATION INFORMATION
            let organization = null;

            if (type === "ngo") {

                const name = document.getElementById("organizationName").value.trim();
                const registration = document.getElementById("registrationNumber").value.trim();
                const orgType = document.getElementById("organizationType").value;
                const description = document.getElementById("organizationDescription").value.trim();

                const documentInput = document.getElementById("verificationDocument");

                if (!name || !registration || !orgType) {
                    showMessage(message, "Complete all required organization details.", "error");
                    return;
                }

                if (!documentInput.files.length) {
                    showMessage(message, "Please select your verification document.", "error");
                    return;
                }

                const file = documentInput.files[0];
                const allowedTypes = [
                    "application/pdf",
                    "image/jpeg",
                    "image/png"
                ];

                if (!allowedTypes.includes(file.type)) {
                    showMessage(message, "Please select a PDF, JPG or PNG document.", "error");
                    return;
                }

                if (file.size > 5 * 1024 * 1024) {
                    showMessage(message, "Document must be smaller than 5 MB.", "error");
                    return;
                }

                organization = {
                    name: name,
                    registrationNumber: registration,
                    type: orgType,
                    description: description,
                    verificationStatus: "pending"
                };
            }

            // CREATE USER
            const newUser = {
                id: "KL" + Date.now(),
                accountType: type,
                fullName: fullName,
                email: email,
                phone: phone,
                address: address,
                password: password,
                organization: organization,
                createdAt: new Date().toISOString()
            };

            users.push(newUser);
            saveUsers(users);

            showMessage(
                message,
                type === "ngo"
                    ? "Account created! Organization verification is pending. Please sign in."
                    : "Account created successfully! Please sign in.",
                "success"
            );

            registerForm.reset();
            updateNGOAfterReset();

            setTimeout(() => {
                showLoginPanel();
                document.getElementById("loginEmail").value = email;
            }, 1800);

        });

    }

    function updateNGOAfterReset() {
        if (accountType && ngoFields) {
            ngoFields.hidden = true;
        }
    }

    // --------------------------------
    // LOGIN
    // --------------------------------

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

            // Do not place the password in the login session.
            const { password: savedPassword, ...safeUser } = user;

            sessionStorage.setItem(
                CURRENT_USER_KEY,
                JSON.stringify(safeUser)
            );

            const rememberMe = document.getElementById("rememberMe").checked;

            if (rememberMe) {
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

    // --------------------------------
    // REMEMBERED EMAIL / PHONE
    // --------------------------------

    const rememberedUser = localStorage.getItem("kindlinkRememberedUser");
    const loginEmail = document.getElementById("loginEmail");

    if (rememberedUser && loginEmail) {

        loginEmail.value = rememberedUser;

        const rememberMe = document.getElementById("rememberMe");

        if (rememberMe) {
            rememberMe.checked = true;
        }

    }

});
