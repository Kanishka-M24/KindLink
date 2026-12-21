
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // SUPABASE CHECK
    // ==========================================

    if (!window.supabase || typeof supabaseClient === "undefined") {
        console.error("Supabase is not connected.");
        alert("Unable to connect to Supabase. Please refresh the page.");
        return;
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
    // SLIDING LOGIN / REGISTER UI
    // ==========================================

    function openRegister() {
        authCard?.classList.add("active");
    }

    function openLogin() {
        authCard?.classList.remove("active");
    }

    showRegister?.addEventListener("click", openRegister);
    showLogin?.addEventListener("click", openLogin);

    mobileShowRegister?.addEventListener("click", openRegister);
    mobileShowLogin?.addEventListener("click", openLogin);

    const pageParams = new URLSearchParams(window.location.search);

    if (pageParams.get("mode") === "register") {
        openRegister();
    }

    // ==========================================
    // NGO FIELD CONTROL
    // ==========================================

    function updateNGOFields() {

        if (!accountType || !ngoFields) return;

        const isNGO = accountType.value === "ngo";

        ngoFields.hidden = !isNGO;

        ngoFields.querySelectorAll("input, select, textarea")
            .forEach(field => {
                field.disabled = !isNGO;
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
    // VALUE HELPER
    // ==========================================

    function getValue(id) {
        return document.getElementById(id)?.value.trim() || "";
    }

    // ==========================================
    // REGISTER WITH SUPABASE
    // ==========================================

    registerForm?.addEventListener("submit", async event => {

        event.preventDefault();

        const submitButton = registerForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) submitButton.disabled = true;

        try {

            const name = getValue("fullName");
            const email = getValue("registerEmail").toLowerCase();
            const phone = getValue("phone");

            const password =
                document.getElementById("registerPassword")?.value || "";

            const confirmPassword =
                document.getElementById("confirmPassword")?.value || "";

            const selectedAccountType = accountType?.value;

            const isNGO = selectedAccountType === "ngo";

            if (!name || !email || !phone || !password) {
                showMessage("registerMessage", "Please fill in all required fields.");
                return;
            }

            if (!["individual", "ngo"].includes(selectedAccountType)) {
                showMessage("registerMessage", "Please select a valid account type.");
                return;
            }

            if (!/^[0-9]{10}$/.test(phone)) {
                showMessage("registerMessage", "Enter a valid 10-digit phone number.");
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

            // ======================================
            // NGO VALIDATION
            // ======================================

            let organizationData = {};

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

                if (
                    verificationDocument.type !== "application/pdf" ||
                    !verificationDocument.name.toLowerCase().endsWith(".pdf")
                ) {
                    showMessage("registerMessage", "Please upload a PDF document only.");
                    return;
                }

                if (verificationDocument.size > 5 * 1024 * 1024) {
                    showMessage("registerMessage", "The PDF must be smaller than 5 MB.");
                    return;
                }

                organizationData = {
                    address,
                    organization_name: organizationName,
                    registration_number: registrationNumber,
                    organization_type: organizationType,
                    organization_description: organizationDescription
                };
            }

            // ======================================
            // SUPABASE SIGNUP
            // ======================================

            const { data, error } = await supabaseClient.auth.signUp({

                email,
                password,

                options: {

                    emailRedirectTo:
                        "http://127.0.0.1:5500/html/login.html",

                    data: {

                        role: selectedAccountType,
                        full_name: name,
                        phone,

                        address: organizationData.address || null,

                        organization_name:
                            organizationData.organization_name || null,

                        registration_number:
                            organizationData.registration_number || null,

                        organization_type:
                            organizationData.organization_type || null,

                        organization_description:
                            organizationData.organization_description || null

                    }

                }

            });

            if (error) throw error;

            if (data.user && !data.session) {

                showMessage(
                    "registerMessage",
                    "Registration successful! Please check your email and confirm your account.",
                    true
                );

            } else {

                showMessage(
                    "registerMessage",
                    "Account created successfully!",
                    true
                );

            }

            registerForm.reset();
            updateNGOFields();

        } catch (error) {

            console.error("Registration error:", error);

            showMessage(
                "registerMessage",
                error.message || "Registration failed. Please try again."
            );

        } finally {

            if (submitButton) submitButton.disabled = false;

        }

    });


    // ==========================================
    // LOGIN WITH SUPABASE
    // ==========================================

    loginForm?.addEventListener("submit", async event => {

        event.preventDefault();

        const submitButton = loginForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) submitButton.disabled = true;

        try {

            const email = getValue("loginEmail").toLowerCase();

            const password =
                document.getElementById("loginPassword")?.value || "";

            if (!email || !password) {
                showMessage("loginMessage", "Please enter your email and password.");
                return;
            }

            if (!email.includes("@")) {
                showMessage(
                    "loginMessage",
                    "Please sign in using your registered email address."
                );
                return;
            }

            // SUPABASE LOGIN

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            // ======================================
            // FETCH USER PROFILE
            // ======================================

            const { data: profile, error: profileError } =
                await supabaseClient
                    .from("profiles")
                    .select("role, verification_status, verification_document_path")
                    .eq("id", data.user.id)
                    .single();

            if (profileError) throw profileError;

            // ======================================
            // NGO DOCUMENT VERIFICATION REDIRECT
            // ======================================

            if (
                profile.role === "ngo" &&
                profile.verification_status === "pending" &&
                !profile.verification_document_path
            ) {

                window.location.href = "ngo-document.html";
                return;

            }

            // ======================================
            // LOGIN SUCCESS
            // ======================================

            showMessage(
                "loginMessage",
                "Login successful! Redirecting...",
                true
            );

            setTimeout(() => {

                const params = new URLSearchParams(window.location.search);
                const nextPage = params.get("next");

                if (nextPage === "profile.html") {
                    window.location.href = "profile.html";
                } else {
                    window.location.href = "../index.html";
                }

            }, 800);

        } catch (error) {

            console.error("Login error:", error);

            showMessage(
                "loginMessage",
                error.message || "Login failed. Please try again."
            );

        } finally {

            if (submitButton) submitButton.disabled = false;

        }

    });

});
