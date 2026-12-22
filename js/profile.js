
document.addEventListener("DOMContentLoaded", async () => {

    // ==========================================
    // 1. SUPABASE CONNECTION CHECK
    // ==========================================

    if (typeof supabaseClient === "undefined") {
        console.error("Supabase is not connected.");
        alert("Unable to connect to Supabase. Please refresh.");
        return;
    }

    // ==========================================
    // 2. ELEMENT REFERENCES
    // ==========================================

    const elements = {
        avatar: document.getElementById("avatar"),
        sidebarName: document.getElementById("sidebarName"),
        sidebarEmail: document.getElementById("sidebarEmail"),
        accountBadge: document.getElementById("accountBadge"),
        memberSince: document.getElementById("memberSince"),
        sidebarRole: document.getElementById("sidebarRole"),

        fullName: document.getElementById("fullName"),
        email: document.getElementById("email"),
        phone: document.getElementById("phone"),
        accountType: document.getElementById("accountType"),

        ngoSection: document.getElementById("ngoSection"),
        organizationName: document.getElementById("organizationName"),
        registrationNumber: document.getElementById("registrationNumber"),
        organizationType: document.getElementById("organizationType"),
        address: document.getElementById("address"),
        organizationDescription: document.getElementById("organizationDescription"),

        verificationBadge: document.getElementById("verificationBadge"),
        documentName: document.getElementById("documentName"),

        logoutButton: document.getElementById("logoutBtn")
    };

    // ==========================================
    // 3. HELPER FUNCTIONS
    // ==========================================

    function setValue(element, value) {
        if (element) {
            element.value = value ?? "";
        }
    }

    function setText(element, value) {
        if (element) {
            element.textContent = value ?? "";
        }
    }

    // ==========================================
    // 4. CHECK EXISTING SUPABASE SESSION
    // ==========================================

    try {

        const {
            data: { user },
            error: authError
        } = await supabaseClient.auth.getUser();

        if (authError) throw authError;

        // Redirect only if there is no valid login session.
        if (!user) {
            window.location.replace("login.html?next=profile.html");
            return;
        }

        // ==========================================
        // 5. FETCH PROFILE FROM SUPABASE
        // ==========================================

        const {
            data: profile,
            error: profileError
        } = await supabaseClient
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

        if (profileError) throw profileError;

        if (!profile) {
            throw new Error("Your profile information was not found.");
        }

        // ==========================================
        // 6. PERSONAL INFORMATION
        // ==========================================

        const name = profile.full_name || "";
        const email = profile.email || user.email || "";
        const phone = profile.phone || "";

        const isNGO = profile.role === "ngo";

        const accountType = isNGO
            ? "NGO / Organization"
            : "Individual";

        // Sidebar
        setText(elements.sidebarName, name);
        setText(elements.sidebarEmail, email);

        setText(
            elements.avatar,
            name.charAt(0).toUpperCase() || "U"
        );

        setText(elements.accountBadge, accountType);
        setText(elements.sidebarRole, accountType);

        // Registration date
        if (user.created_at) {

            const date = new Date(user.created_at);

            setText(
                elements.memberSince,
                isNaN(date.getTime())
                    ? "-"
                    : date.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                    })
            );

        } else {
            setText(elements.memberSince, "-");
        }

        // Personal details
        setValue(elements.fullName, name);
        setValue(elements.email, email);
        setValue(elements.phone, phone);
        setValue(elements.accountType, accountType);

        // ==========================================
        // 7. NGO INFORMATION
        // ==========================================

        if (elements.ngoSection) {
            elements.ngoSection.hidden = !isNGO;
        }

        if (isNGO) {

            setValue(
                elements.organizationName,
                profile.organization_name
            );

            setValue(
                elements.registrationNumber,
                profile.registration_number
            );

            setValue(
                elements.organizationType,
                profile.organization_type
            );

            setValue(
                elements.address,
                profile.address
            );

            setValue(
                elements.organizationDescription,
                profile.organization_description
            );

            const status = profile.verification_status || "pending";

            const statusLabels = {
                verified: "Verified",
                rejected: "Verification Rejected",
                pending: "Pending Verification"
            };

            setText(
                elements.verificationBadge,
                statusLabels[status] || "Pending Verification"
            );

            setText(
                elements.documentName,
                profile.verification_document_path
                    ? "Registration document uploaded"
                    : "No document uploaded"
            );
        }

    } catch (error) {

        console.error("Profile loading error:", error);

        alert(
            "Unable to load your profile: " + error.message
        );

        return;
    }

    // ==========================================
    // 8. LOGOUT USING SUPABASE
    // ==========================================

    if (elements.logoutButton) {

        elements.logoutButton.addEventListener("click", async () => {

            const confirmLogout = confirm(
                "Are you sure you want to log out?"
            );

            if (!confirmLogout) return;

            elements.logoutButton.disabled = true;

            try {

                const { error } =
                    await supabaseClient.auth.signOut();

                if (error) throw error;

                window.location.replace("login.html");

            } catch (error) {

                console.error("Logout error:", error);

                alert("Logout failed: " + error.message);

                elements.logoutButton.disabled = false;
            }

        });

    }

});
