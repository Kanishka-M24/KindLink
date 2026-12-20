
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. HERO ANIMATIONS
    // ==========================================

    const hero = document.querySelector(".hero");
    const heroImageContainer = document.getElementById("heroImageContainer");
    const particlesContainer = document.getElementById("particles");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!reducedMotion && particlesContainer) {
        for (let i = 0; i < 35; i++) {
            const particle = document.createElement("span");
            particle.className = "particle";
            particle.style.left = Math.random() * 100 + "%";
            particle.style.top = Math.random() * 100 + "%";
            particle.style.animationDelay = Math.random() * 5 + "s";
            particle.style.animationDuration = 4 + Math.random() * 6 + "s";
            particlesContainer.appendChild(particle);
        }
    }

    if (!reducedMotion && hero && heroImageContainer) {
        hero.addEventListener("mousemove", (event) => {
            const rect = hero.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            heroImageContainer.style.transform =
                `translate(${x * 12}px, ${y * 12}px)`;
        });

        hero.addEventListener("mouseleave", () => {
            heroImageContainer.style.transform = "translate(0, 0)";
        });

        hero.addEventListener("mousemove", (event) => {
            if (Math.random() > 0.88) {
                const sparkle = document.createElement("span");
                sparkle.className = "mouse-sparkle";
                sparkle.textContent = "✦";
                sparkle.style.left = event.clientX + "px";
                sparkle.style.top = event.clientY + "px";
                document.body.appendChild(sparkle);

                setTimeout(() => sparkle.remove(), 900);
            }
        });
    }

    if (!document.getElementById("sparkle-animation-style")) {
        const style = document.createElement("style");
        style.id = "sparkle-animation-style";

        style.textContent = `
            .mouse-sparkle {
                position: fixed;
                pointer-events: none;
                z-index: 9999;
                color: #d5baff;
                font-size: 15px;
                animation: sparkleDisappear 0.9s ease forwards;
            }

            @keyframes sparkleDisappear {
                0% {
                    opacity: 1;
                    transform: scale(0) rotate(0deg);
                }
                100% {
                    opacity: 0;
                    transform: scale(1.8) translateY(-20px) rotate(90deg);
                }
            }

            .particle {
                position: absolute;
                width: 4px;
                height: 4px;
                border-radius: 50%;
                background: #c9a8ff;
                opacity: 0.5;
                pointer-events: none;
                animation: particleFloat 6s ease-in-out infinite alternate;
            }

            @keyframes particleFloat {
                from {
                    transform: translateY(0);
                    opacity: 0.2;
                }
                to {
                    transform: translateY(-35px);
                    opacity: 0.8;
                }
            }
        `;

        document.head.appendChild(style);
    }


    // ==========================================
    // 2. ELEMENT REFERENCES
    // ==========================================

    const eventForm = document.getElementById("eventForm");
    const eventImage = document.getElementById("eventImage");
    const imagePreview = document.getElementById("imagePreview");
    const formMessage = document.getElementById("formMessage");

    const eventsGrid = document.getElementById("eventsGrid");
    const emptyEvents = document.getElementById("emptyEvents");

    const eventSearch = document.getElementById("eventSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const eventDateInput = document.getElementById("eventDate");

    const hostSection = document.getElementById("host-event");
    const hostCard = document.querySelector(".host-card");
    const hostButton = document.querySelector(".nav-button");
    const hostFormButton = document.querySelector(".host-button");

    const EVENTS_KEY = "kindlinkVolunteeringEvents";
    const APPLICATIONS_KEY = "kindlinkVolunteerApplications";

    let uploadedImage = "";


    // ==========================================
    // 3. CURRENT USER AND ACCOUNT PERMISSIONS
    // ==========================================

    function getCurrentUser() {
        try {
            return JSON.parse(
                sessionStorage.getItem("kindlinkCurrentUser") || "null"
            );
        } catch (error) {
            console.error("Unable to read current user:", error);
            return null;
        }
    }

    function isLoggedIn() {
        return Boolean(getCurrentUser());
    }

    function isIndividual(user) {
        return user?.role === "individual";
    }

    function isNGO(user) {
        return user?.role === "ngo";
    }

    function isVerifiedNGO(user) {
        return isNGO(user) &&
            user.organization?.verificationStatus === "verified";
    }

    function canApply(user) {
        return isIndividual(user) || isNGO(user);
    }

    function getOrganizationDetails(user) {
        const organization = user?.organization || {};
        const profile = user?.profile || {};

        return {
            organizationName:
                organization.organizationName ||
                organization.name ||
                profile.organizationName ||
                "",

            organizationType:
                organization.organizationType ||
                organization.type ||
                "",

            contactName:
                organization.contactName ||
                profile.fullName ||
                profile.name ||
                user?.name ||
                "",

            contactEmail:
                organization.contactEmail ||
                user?.email ||
                "",

            contactPhone:
                organization.contactPhone ||
                user?.phone ||
                ""
        };
    }


    // ==========================================
    // 4. SHOW/HIDE ORGANIZATION POSTING SECTION
    // ==========================================

    function setupOrganizationAccess() {
        const user = getCurrentUser();

        const allowed = isVerifiedNGO(user);

        if (hostSection) {
            hostSection.hidden = !allowed;
        }

        if (hostButton) {
            hostButton.hidden = !allowed;
        }

        if (!allowed && hostCard) {
            hostCard.hidden = true;
        }

        if (!allowed && eventForm) {
            eventForm.hidden = true;
        }

        if (allowed) {
            fillOrganizationDetails(user);
        }
    }

    function fillOrganizationDetails(user) {
        const details = getOrganizationDetails(user);

        const fields = {
            organizationName: details.organizationName,
            organizationType: details.organizationType,
            contactName: details.contactName,
            contactEmail: details.contactEmail,
            contactPhone: details.contactPhone
        };

        Object.entries(fields).forEach(([id, value]) => {
            const field = document.getElementById(id);

            if (!field || !value) return;

            field.value = value;
            field.readOnly = true;

            // Select fields cannot use readonly.
            if (field.tagName === "SELECT") {
                field.disabled = true;
            }
        });
    }


    // ==========================================
    // 5. DATE VALIDATION
    // ==========================================

    function getLocalToday() {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    if (eventDateInput) {
        eventDateInput.min = getLocalToday();
    }


    // ==========================================
    // 6. LOCAL STORAGE FUNCTIONS
    // ==========================================

    function readStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error(`Unable to read ${key}:`, error);
            return [];
        }
    }

    function saveStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error(`Unable to save ${key}:`, error);
            return false;
        }
    }

    function getEvents() {
        return readStorage(EVENTS_KEY);
    }

    function saveEvents(events) {
        return saveStorage(EVENTS_KEY, events);
    }

    function getApplications() {
        return readStorage(APPLICATIONS_KEY);
    }

    function saveApplications(applications) {
        return saveStorage(APPLICATIONS_KEY, applications);
    }


    // ==========================================
    // 7. FORM MESSAGE
    // ==========================================

    function showMessage(message, type) {
        if (!formMessage) return;

        formMessage.textContent = message;
        formMessage.className = "form-message " + type;
        formMessage.style.display = "block";

        formMessage.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "nearest"
        });
    }


    // ==========================================
    // 8. EVENT IMAGE PREVIEW
    // ==========================================

    if (eventImage) {
        eventImage.addEventListener("change", function () {
            const file = this.files[0];

            uploadedImage = "";

            if (!file) {
                if (imagePreview) {
                    imagePreview.removeAttribute("src");
                    imagePreview.style.display = "none";
                }
                return;
            }

            if (!file.type.startsWith("image/")) {
                alert("Please select a valid image file.");
                this.value = "";
                return;
            }

            if (file.size > 2 * 1024 * 1024) {
                alert("Image size must be less than 2 MB.");
                this.value = "";
                return;
            }

            const reader = new FileReader();

            reader.onload = function (event) {
                uploadedImage = event.target.result;

                if (imagePreview) {
                    imagePreview.src = uploadedImage;
                    imagePreview.style.display = "block";
                }
            };

            reader.onerror = function () {
                alert("Unable to read the selected image.");
            };

            reader.readAsDataURL(file);
        });
    }


    // ==========================================
    // 9. ORGANIZATION EVENT SUBMISSION
    // ==========================================

    if (eventForm) {
        eventForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const currentUser = getCurrentUser();

            // Only verified NGOs may publish events.
            if (!isVerifiedNGO(currentUser)) {
                showMessage(
                    "Only verified NGO accounts can publish volunteering events.",
                    "error"
                );
                return;
            }

            const organizationDetails =
                getOrganizationDetails(currentUser);

            const eventTitle =
                document.getElementById("eventTitle").value.trim();

            const eventCategory =
                document.getElementById("eventCategory").value;

            const eventLocation =
                document.getElementById("eventLocation").value.trim();

            const eventDate =
                document.getElementById("eventDate").value;

            const volunteerCount = Number(
                document.getElementById("volunteerCount").value
            );

            const eventDescription =
                document.getElementById("eventDescription").value.trim();

            if (
                !organizationDetails.organizationName ||
                !organizationDetails.contactName ||
                !organizationDetails.contactEmail ||
                !organizationDetails.contactPhone ||
                !eventTitle ||
                !eventCategory ||
                !eventLocation ||
                !eventDate ||
                !eventDescription
            ) {
                showMessage(
                    "Please complete all required organization and event details in your account.",
                    "error"
                );
                return;
            }

            const phonePattern = /^[0-9+\-\s]{7,15}$/;

            if (!phonePattern.test(organizationDetails.contactPhone)) {
                showMessage(
                    "Your registered contact phone number is invalid. Please update your account details.",
                    "error"
                );
                return;
            }

            if (
                !Number.isInteger(volunteerCount) ||
                volunteerCount < 1 ||
                volunteerCount > 10000
            ) {
                showMessage(
                    "Please enter a valid volunteer count.",
                    "error"
                );
                return;
            }

            if (eventDate < getLocalToday()) {
                showMessage(
                    "Event date cannot be in the past.",
                    "error"
                );
                return;
            }

            const newEvent = {
                id: Date.now().toString(),

                organizationId: currentUser.id,
                organizationName: organizationDetails.organizationName,
                organizationType: organizationDetails.organizationType,
                contactName: organizationDetails.contactName,
                contactEmail: organizationDetails.contactEmail,
                contactPhone: organizationDetails.contactPhone,

                eventTitle,
                eventCategory,
                eventLocation,
                eventDate,
                volunteerCount,
                eventDescription,

                image: uploadedImage,

                status: "published",
                createdAt: new Date().toISOString()
            };

            const events = getEvents();
            events.unshift(newEvent);

            if (!saveEvents(events)) {
                showMessage(
                    "Unable to save event. Browser storage may be full.",
                    "error"
                );
                return;
            }

            eventForm.reset();
            uploadedImage = "";

            if (imagePreview) {
                imagePreview.removeAttribute("src");
                imagePreview.style.display = "none";
            }

            // Restore account details after resetting the form.
            fillOrganizationDetails(currentUser);

            if (eventDateInput) {
                eventDateInput.min = getLocalToday();
            }

            showMessage(
                "Your volunteering event has been published successfully!",
                "success"
            );

            renderEvents();

            setTimeout(() => {
                const exploreSection =
                    document.getElementById("explore-events");

                if (exploreSection) {
                    exploreSection.scrollIntoView({
                        behavior: reducedMotion ? "auto" : "smooth"
                    });
                }
            }, 1200);
        });
    }


    // ==========================================
    // 10. DATE FORMAT
    // ==========================================

    function formatDate(dateString) {
        if (!dateString) return "Date not available";

        const date = new Date(dateString + "T00:00:00");

        if (Number.isNaN(date.getTime())) {
            return dateString;
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }


    // ==========================================
    // 11. APPLICATION CHECK
    // ==========================================

    function hasApplied(eventId, userId) {
        return getApplications().some(application =>
            String(application.eventId) === String(eventId) &&
            String(application.userId) === String(userId)
        );
    }


    // ==========================================
    // 12. APPLY FOR EVENT
    // ==========================================

    function handleJoinEvent(event, joinButton) {
        const currentUser = getCurrentUser();

        if (!currentUser) {
            alert("Please sign in to apply for this volunteering event.");
            window.location.href = "../login.html";
            return;
        }

        // Both individuals and NGOs can apply.
        if (!canApply(currentUser)) {
            alert("Your account type cannot apply for volunteering events.");
            return;
        }

        if (String(event.organizationId) === String(currentUser.id)) {
            alert("You cannot apply for an event published by your own organization.");
            return;
        }

        if (event.status && event.status !== "published") {
            alert("This event is not currently accepting applications.");
            return;
        }

        if (event.eventDate < getLocalToday()) {
            alert("Applications are closed because this event date has passed.");
            return;
        }

        if (hasApplied(event.id, currentUser.id)) {
            alert("You have already applied for this event.");
            joinButton.textContent = "Application Submitted ✓";
            joinButton.disabled = true;
            return;
        }

        const volunteerName =
            currentUser.profile?.fullName ||
            currentUser.profile?.name ||
            currentUser.name ||
            "KindLink Member";

        const application = {
            id: Date.now().toString(),

            eventId: event.id,
            eventTitle: event.eventTitle,
            organizationId: event.organizationId,
            organizationName: event.organizationName,

            userId: currentUser.id,
            applicantName: volunteerName,
            applicantEmail: currentUser.email || "",
            applicantPhone: currentUser.phone || "",
            applicantRole: currentUser.role,

            appliedAt: new Date().toISOString(),
            status: "pending"
        };

        const applications = getApplications();
        applications.push(application);

        if (!saveApplications(applications)) {
            alert("Unable to save your application. Please try again.");
            return;
        }

        joinButton.textContent = "Application Submitted ✓";
        joinButton.disabled = true;

        alert(
            "Your application has been submitted successfully! The organization will review it."
        );
    }


    // ==========================================
    // 13. CREATE EVENT CARD
    // ==========================================

    function createEventCard(event) {
        const card = document.createElement("article");
        card.className = "event-card";

        const imageWrapper = document.createElement("div");
        imageWrapper.className = "event-image-wrapper";

        const image = document.createElement("img");
        image.className = "event-card-image";

        image.src = event.image || "../images/volunteer-hero.jpeg";
        image.alt = event.eventTitle || "Volunteering event";

        image.onerror = function () {
            this.onerror = null;
            this.src = "../images/volunteer-hero.jpeg";
        };

        const category = document.createElement("span");
        category.className = "event-category";
        category.textContent = event.eventCategory || "Other";

        imageWrapper.append(image, category);

        const content = document.createElement("div");
        content.className = "event-card-content";

        const title = document.createElement("h3");
        title.textContent = event.eventTitle || "Volunteering Event";

        const organization = document.createElement("p");
        organization.className = "event-organization";
        organization.textContent = "✦ " + (event.organizationName || "Organization");

        const description = document.createElement("p");
        description.className = "event-description";
        description.textContent = event.eventDescription || "";

        const details = document.createElement("div");
        details.className = "event-details";

        const location = document.createElement("span");
        location.textContent = "📍 " + (event.eventLocation || "Location not specified");

        const date = document.createElement("span");
        date.textContent = "📅 " + formatDate(event.eventDate);

        details.append(location, date);

        const volunteers = document.createElement("div");
        volunteers.className = "event-volunteers";
        volunteers.textContent =
            "✧ Looking for " + event.volunteerCount + " volunteers";

        const joinButton = document.createElement("button");
        joinButton.type = "button";
        joinButton.className = "join-event-button";

        const currentUser = getCurrentUser();

        const alreadyApplied = currentUser
            ? hasApplied(event.id, currentUser.id)
            : false;

        joinButton.textContent = alreadyApplied
            ? "Application Submitted ✓"
            : "Join This Event ↗";

        joinButton.disabled = alreadyApplied;

        joinButton.addEventListener("click", () => {
            handleJoinEvent(event, joinButton);
        });

        content.append(
            title,
            organization,
            description,
            details,
            volunteers,
            joinButton
        );

        card.append(imageWrapper, content);

        return card;
    }


    // ==========================================
    // 14. RENDER EVENTS
    // ==========================================

    function renderEvents() {
        if (!eventsGrid || !emptyEvents) return;

        const events = getEvents();

        const searchText = eventSearch
            ? eventSearch.value.trim().toLowerCase()
            : "";

        const selectedCategory = categoryFilter
            ? categoryFilter.value
            : "All";

        const filteredEvents = events.filter(event => {
            const matchesSearch =
                (event.eventTitle || "").toLowerCase().includes(searchText) ||
                (event.organizationName || "").toLowerCase().includes(searchText) ||
                (event.eventLocation || "").toLowerCase().includes(searchText) ||
                (event.eventDescription || "").toLowerCase().includes(searchText);

            const matchesCategory =
                selectedCategory === "All" ||
                event.eventCategory === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        eventsGrid.innerHTML = "";

        if (filteredEvents.length === 0) {
            emptyEvents.style.display = "block";

            const emptyTitle = emptyEvents.querySelector("h3");
            const emptyDescription = emptyEvents.querySelector("p");

            if (events.length > 0) {
                if (emptyTitle) {
                    emptyTitle.textContent = "No Matching Events";
                }

                if (emptyDescription) {
                    emptyDescription.textContent =
                        "Try another search or category.";
                }
            } else {
                if (emptyTitle) {
                    emptyTitle.textContent = "No Events Found";
                }

                if (emptyDescription) {
                    emptyDescription.textContent =
                        "Be the first verified organization to share a volunteering event!";
                }
            }

            return;
        }

        emptyEvents.style.display = "none";

        filteredEvents.forEach(event => {
            eventsGrid.appendChild(createEventCard(event));
        });
    }


    // ==========================================
    // 15. SEARCH AND CATEGORY FILTER
    // ==========================================

    if (eventSearch) {
        eventSearch.addEventListener("input", renderEvents);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", renderEvents);
    }


    // ==========================================
    // 16. INITIAL LOAD
    // ==========================================

    setupOrganizationAccess();
    renderEvents();

});
