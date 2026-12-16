
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. CONFIGURATION
    // ==========================================

    const EVENTS_KEY = "kindlinkVolunteeringEvents";
    const APPLICATIONS_KEY = "kindlinkVolunteerApplications";

    let uploadedImage = "";

    const $ = (id) => document.getElementById(id);


    // ==========================================
    // 2. ELEMENT REFERENCES
    // ==========================================

    const hero = document.querySelector(".hero");
    const heroImageContainer = $("heroImageContainer");
    const particlesContainer = $("particles");

    const eventForm = $("eventForm");
    const eventImage = $("eventImage");
    const imagePreview = $("imagePreview");
    const formMessage = $("formMessage");
    const eventDateInput = $("eventDate");

    const eventsGrid = $("eventsGrid");
    const emptyEvents = $("emptyEvents");

    const eventSearch = $("eventSearch");
    const categoryFilter = $("categoryFilter");


    // ==========================================
    // 3. CURRENT USER
    // ==========================================

    function getCurrentUser() {

        try {

            return JSON.parse(
                sessionStorage.getItem("kindlinkCurrentUser") || "null"
            );

        } catch (error) {

            console.error("Unable to read user session:", error);
            return null;
        }
    }


    function getUserName(user) {

        return (
            user?.profile?.fullName ||
            user?.profile?.name ||
            user?.profile?.organizationName ||
            user?.email ||
            "KindLink User"
        );
    }


    // ==========================================
    // 4. LOCAL STORAGE
    // ==========================================

    function readStorage(key) {

        try {

            const value = JSON.parse(
                localStorage.getItem(key) || "[]"
            );

            return Array.isArray(value) ? value : [];

        } catch (error) {

            console.error("Storage read error:", error);
            return [];
        }
    }


    function writeStorage(key, data) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.error("Storage write error:", error);

            return false;
        }
    }


    function getEvents() {
        return readStorage(EVENTS_KEY);
    }


    function saveEvents(events) {
        return writeStorage(EVENTS_KEY, events);
    }


    function getApplications() {
        return readStorage(APPLICATIONS_KEY);
    }


    function saveApplications(applications) {
        return writeStorage(APPLICATIONS_KEY, applications);
    }


    // ==========================================
    // 5. DATE FUNCTIONS
    // ==========================================

    function getLocalToday() {

        const today = new Date();

        const year = today.getFullYear();

        const month = String(
            today.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            today.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }


    function formatDate(dateString) {

        if (!dateString) {
            return "Date not available";
        }

        const date = new Date(
            dateString + "T00:00:00"
        );

        if (Number.isNaN(date.getTime())) {
            return dateString;
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }


    if (eventDateInput) {
        eventDateInput.min = getLocalToday();
    }


    // ==========================================
    // 6. HERO PARTICLES
    // ==========================================

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    if (!reducedMotion && particlesContainer) {

        for (let i = 0; i < 35; i++) {

            const particle = document.createElement("span");

            particle.className = "particle";

            particle.style.left =
                Math.random() * 100 + "%";

            particle.style.top =
                Math.random() * 100 + "%";

            particle.style.animationDelay =
                Math.random() * 5 + "s";

            particle.style.animationDuration =
                4 + Math.random() * 6 + "s";

            particlesContainer.appendChild(particle);
        }
    }


    // ==========================================
    // 7. HERO MOUSE EFFECTS
    // ==========================================

    if (!reducedMotion && hero && heroImageContainer) {

        hero.addEventListener("mousemove", (event) => {

            const rect = hero.getBoundingClientRect();

            const x =
                (event.clientX - rect.left) / rect.width - 0.5;

            const y =
                (event.clientY - rect.top) / rect.height - 0.5;

            heroImageContainer.style.transform =
                `translate(${x * 12}px, ${y * 12}px)`;
        });


        hero.addEventListener("mouseleave", () => {

            heroImageContainer.style.transform =
                "translate(0, 0)";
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


        if (!$("sparkle-animation-style")) {

            const style = document.createElement("style");

            style.id = "sparkle-animation-style";

            style.textContent = `
                .mouse-sparkle {
                    position: fixed;
                    z-index: 9999;
                    pointer-events: none;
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
            `;

            document.head.appendChild(style);
        }
    }


    // ==========================================
    // 8. FORM MESSAGES
    // ==========================================

    function showMessage(message, type) {

        if (!formMessage) return;

        formMessage.textContent = message;

        formMessage.className =
            "form-message " + type;

        formMessage.style.display = "block";

        formMessage.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "nearest"
        });
    }


    // ==========================================
    // 9. IMAGE PREVIEW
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

                alert("Please select a valid image.");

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
    // 10. ORGANIZATION EVENT SUBMISSION
    // ==========================================

    if (eventForm) {

        eventForm.addEventListener("submit", function (event) {

            event.preventDefault();


            // Check login

            const currentUser = getCurrentUser();

            if (!currentUser) {

                alert("Please sign in before posting an event.");

                window.location.href = "../login.html";

                return;
            }


            // Check organization role

            const allowedRoles = [
                "ngo",
                "organization"
            ];

            if (!allowedRoles.includes(currentUser.role)) {

                showMessage(
                    "Only NGO or organization accounts can post events.",
                    "error"
                );

                return;
            }


            // Get form values

            const organizationName =
                $("organizationName").value.trim();

            const organizationType =
                $("organizationType").value;

            const contactName =
                $("contactName").value.trim();

            const contactEmail =
                $("contactEmail").value.trim();

            const contactPhone =
                $("contactPhone").value.trim();

            const eventTitle =
                $("eventTitle").value.trim();

            const eventCategory =
                $("eventCategory").value;

            const eventLocation =
                $("eventLocation").value.trim();

            const eventDate =
                $("eventDate").value;

            const volunteerCount =
                Number($("volunteerCount").value);

            const eventDescription =
                $("eventDescription").value.trim();


            // Required field validation

            if (
                !organizationName ||
                !organizationType ||
                !contactName ||
                !contactEmail ||
                !contactPhone ||
                !eventTitle ||
                !eventCategory ||
                !eventLocation ||
                !eventDate ||
                !eventDescription
            ) {

                showMessage(
                    "Please fill in all required fields.",
                    "error"
                );

                return;
            }


            // Phone validation

            const phonePattern = /^[0-9+\-\s]{7,15}$/;

            if (!phonePattern.test(contactPhone)) {

                showMessage(
                    "Please enter a valid phone number.",
                    "error"
                );

                return;
            }


            // Volunteer count validation

            if (
                !Number.isInteger(volunteerCount) ||
                volunteerCount < 1 ||
                volunteerCount > 10000
            ) {

                showMessage(
                    "Please enter a volunteer count between 1 and 10000.",
                    "error"
                );

                return;
            }


            // Date validation

            if (eventDate < getLocalToday()) {

                showMessage(
                    "Event date cannot be in the past.",
                    "error"
                );

                return;
            }


            // Create event

            const newEvent = {

                id: Date.now().toString(),

                organizationName,
                organizationType,

                contactName,
                contactEmail,
                contactPhone,

                eventTitle,
                eventCategory,
                eventLocation,
                eventDate,

                volunteerCount,
                eventDescription,

                image: uploadedImage,

                organizationUserId: currentUser.id,

                createdAt: new Date().toISOString()
            };


            // Save event

            const events = getEvents();

            events.unshift(newEvent);


            if (!saveEvents(events)) {

                showMessage(
                    "Unable to save event. Browser storage may be full.",
                    "error"
                );

                return;
            }


            // Reset form

            eventForm.reset();

            uploadedImage = "";

            if (imagePreview) {

                imagePreview.removeAttribute("src");
                imagePreview.style.display = "none";
            }

            if (eventDateInput) {
                eventDateInput.min = getLocalToday();
            }


            showMessage(
                "Your volunteering event has been posted successfully!",
                "success"
            );


            renderEvents();


            // Scroll to events

            setTimeout(() => {

                const exploreSection =
                    $("explore-events");

                if (exploreSection) {

                    exploreSection.scrollIntoView({
                        behavior: reducedMotion ? "auto" : "smooth"
                    });
                }

            }, 1000);

        });
    }


    // ==========================================
    // 11. CHECK WHETHER VOLUNTEER JOINED
    // ==========================================

    function hasJoined(eventId, userId) {

        const applications = getApplications();

        return applications.some(application => {

            return (
                String(application.eventId) === String(eventId) &&
                String(application.userId) === String(userId)
            );

        });
    }


    // ==========================================
    // 12. JOIN EVENT
    // ==========================================

    function handleJoinEvent(event, button) {

        const currentUser = getCurrentUser();


        // Login validation

        if (!currentUser) {

            alert("Please sign in to join this event.");

            window.location.href = "../login.html";

            return;
        }


        // Role validation

        if (currentUser.role !== "volunteer") {

            alert(
                "Only registered volunteers can join events."
            );

            return;
        }


        // Prevent event owner from joining their own event

        if (
            String(event.organizationUserId) ===
            String(currentUser.id)
        ) {

            alert(
                "You cannot join an event posted by your own account."
            );

            return;
        }


        // Prevent duplicate applications

        if (hasJoined(event.id, currentUser.id)) {

            alert("You have already joined this event.");

            button.textContent = "Already Joined ✓";
            button.disabled = true;

            return;
        }


        // Create application

        const application = {

            id: Date.now().toString(),

            eventId: event.id,
            eventTitle: event.eventTitle,

            organizationName: event.organizationName,

            userId: currentUser.id,

            volunteerName: getUserName(currentUser),

            volunteerEmail: currentUser.email,

            appliedAt: new Date().toISOString()
        };


        // Save application

        const applications = getApplications();

        applications.push(application);


        if (!saveApplications(applications)) {

            alert(
                "Unable to save your application. Please try again."
            );

            return;
        }


        // Update button

        button.textContent = "Already Joined ✓";
        button.disabled = true;


        alert(
            "Your interest has been recorded successfully!"
        );

    }


    // ==========================================
    // 13. CREATE EVENT CARD
    // ==========================================

    function createEventCard(event) {

        const card = document.createElement("article");

        card.className = "event-card";


        // Image wrapper

        const imageWrapper = document.createElement("div");

        imageWrapper.className = "event-image-wrapper";


        const image = document.createElement("img");

        image.className = "event-card-image";

        image.alt = event.eventTitle || "Volunteering event";


        if (event.image) {

            image.src = event.image;

        } else {

            image.src = "../../images/volunteer-hero.jpeg";
        }


        image.onerror = function () {

            this.onerror = null;

            this.src = "../../images/volunteer-hero.jpeg";
        };


        // Category

        const category = document.createElement("span");

        category.className = "event-category";

        category.textContent =
            event.eventCategory || "Other";


        imageWrapper.append(image, category);


        // Card content

        const content = document.createElement("div");

        content.className = "event-card-content";


        // Event title

        const title = document.createElement("h3");

        title.textContent = event.eventTitle;


        // Organization name

        const organization = document.createElement("p");

        organization.className = "event-organization";

        organization.textContent =
            "✦ " + event.organizationName;


        // Description

        const description = document.createElement("p");

        description.className = "event-description";

        description.textContent = event.eventDescription;


        // Details

        const details = document.createElement("div");

        details.className = "event-details";


        const location = document.createElement("span");

        location.textContent =
            "📍 " + event.eventLocation;


        const date = document.createElement("span");

        date.textContent =
            "📅 " + formatDate(event.eventDate);


        details.append(location, date);


        // Volunteer count

        const volunteers = document.createElement("div");

        volunteers.className = "event-volunteers";

        volunteers.textContent =
            "✧ Looking for " +
            event.volunteerCount +
            " volunteers";


        // Join button

        const joinButton = document.createElement("button");

        joinButton.type = "button";

        joinButton.className = "join-event-button";


        const currentUser = getCurrentUser();


        if (
            currentUser &&
            currentUser.role === "volunteer" &&
            hasJoined(event.id, currentUser.id)
        ) {

            joinButton.textContent = "Already Joined ✓";

            joinButton.disabled = true;

        } else {

            joinButton.textContent = "Join This Event ↗";
        }


        joinButton.addEventListener("click", () => {

            handleJoinEvent(event, joinButton);

        });


        // Append all elements

        content.append(
            title,
            organization,
            description,
            details,
            volunteers,
            joinButton
        );


        card.append(
            imageWrapper,
            content
        );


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


        // Search and filter

        const filteredEvents = events.filter(event => {

            const matchesSearch =

                (event.eventTitle || "")
                    .toLowerCase()
                    .includes(searchText) ||

                (event.organizationName || "")
                    .toLowerCase()
                    .includes(searchText) ||

                (event.eventLocation || "")
                    .toLowerCase()
                    .includes(searchText) ||

                (event.eventDescription || "")
                    .toLowerCase()
                    .includes(searchText);


            const matchesCategory =

                selectedCategory === "All" ||
                event.eventCategory === selectedCategory;


            return matchesSearch && matchesCategory;

        });


        // Clear existing cards

        eventsGrid.innerHTML = "";


        // Empty state

        if (filteredEvents.length === 0) {

            emptyEvents.style.display = "block";


            const emptyTitle =
                emptyEvents.querySelector("h3");

            const emptyDescription =
                emptyEvents.querySelector("p");


            if (events.length === 0) {

                if (emptyTitle) {
                    emptyTitle.textContent = "No Events Found";
                }

                if (emptyDescription) {
                    emptyDescription.textContent =
                        "Be the first organization to share a volunteering event!";
                }

            } else {

                if (emptyTitle) {
                    emptyTitle.textContent = "No Matching Events";
                }

                if (emptyDescription) {
                    emptyDescription.textContent =
                        "Try another search or category.";
                }
            }

            return;
        }


        emptyEvents.style.display = "none";


        // Display cards

        filteredEvents.forEach(event => {

            const card = createEventCard(event);

            eventsGrid.appendChild(card);

        });

    }


    // ==========================================
    // 15. SEARCH
    // ==========================================

    if (eventSearch) {

        eventSearch.addEventListener("input", () => {

            renderEvents();

        });
    }


    // ==========================================
    // 16. CATEGORY FILTER
    // ==========================================

    if (categoryFilter) {

        categoryFilter.addEventListener("change", () => {

            renderEvents();

        });
    }


    // ==========================================
    // 17. INITIAL PAGE LOAD
    // ==========================================

    renderEvents();

});
