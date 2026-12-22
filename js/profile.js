
document.addEventListener("DOMContentLoaded", async () => {

    // 1. CHECK SUPABASE
    if (typeof supabaseClient === "undefined") {
        console.error("Supabase is not connected.");
        alert("Unable to connect to Supabase. Please refresh.");
        return;
    }

    // 2. ELEMENT REFERENCES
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

    function setValue(element, value) {
        if (element) element.value = value || "";
    }

    function setText(element, value) {
        if (element) element.textContent = value || "";
    }

    // 3. CHECK SUPABASE SESSION
    try {
        const { data: { user }, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        if (!user) {
            window.location.replace("login.html?next=profile.html");
            return;
        }

        // 4. FETCH PROFILE FROM DATABASE
        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

        if (profileError) throw profileError;

        // 5. DISPLAY PERSONAL INFORMATION
        const name = profile.full_name || "";
        const userEmail = profile.email || user.email || "";
        const phone = profile.phone || "";
        const isNGO = profile.role === "ngo";

        const accountType = isNGO
            ? "NGO / Organization"
            : "Individual";

        setText(elements.sidebarName, name);
        setText(elements.sidebarEmail, userEmail);
        setText(elements.avatar, name.charAt(0).toUpperCase() || "U");
        setText(elements.accountBadge, accountType);
        setText(elements.sidebarRole, accountType);

        setValue(elements.fullName, name);
        setValue(elements.email, userEmail);
        setValue(elements.phone, phone);
        setValue(elements.accountType, accountType);

        if (user.created_at) {
            setText(
                elements.memberSince,
                new Date(user.created_at).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                })
            );
        }

        // 6. NGO INFORMATION
        if (elements.ngoSection) {
            elements.ngoSection.hidden = !isNGO;
        }

        if (isNGO) {
            setValue(elements.organizationName, profile.organization_name);
            setValue(elements.registrationNumber, profile.registration_number);
            setValue(elements.organizationType, profile.organization_type);
            setValue(elements.address, profile.address);
            setValue(elements.organizationDescription, profile.organization_description);

            const status = profile.verification_status || "pending";

            setText(
                elements.verificationBadge,
                status === "verified"
                    ? "Verified"
                    : status === "rejected"
                    ? "Verification Rejected"
                    : "Pending Verification"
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
        alert("Unable to load your profile: " + error.message);
    }

    // 7. LOGOUT
    if (elements.logoutButton) {
        elements.logoutButton.addEventListener("click", async () => {
            if (!confirm("Are you sure you want to log out?")) return;

            const { error } = await supabaseClient.auth.signOut();

            if (error) {
                alert("Logout failed: " + error.message);
                return;
            }

            window.location.replace("login.html");
        });
    }

});
