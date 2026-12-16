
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
            particle.style.animationDuration =
                4 + Math.random() * 6 + "s";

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

    const EVENTS_KEY = "kindlinkVolunteeringEvents";
    const APPLICATIONS_KEY = "kindlinkVolunteerApplications";

    let uploadedImage = "";


    // ==========================================
    // 3. DATE VALIDATION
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
    // 4. LOCAL STORAGE FUNCTIONS
    // ==========================================

    function getEvents() {

        try {

            const events = JSON.parse(
                localStorage.getItem(EVENTS_KEY) || "[]"
            );

            return Array.isArray(events) ? events : [];

        } catch (error) {

            console.error("Unable to read events:", error);
            return [];
        }
    }

    function saveEvents(events) {

        try {

            localStorage.setItem(
                EVENTS_KEY,
                JSON.stringify(events)
            );

            return true;

        } catch (error) {

            console.error("Unable to save events:", error);
            return false;
        }
    }

    function getApplications() {

        try {

            const applications = JSON.parse(
                localStorage.getItem(APPLICATIONS_KEY) || "[]"
            );

            return Array.isArray(applications)
                ? applications
                : [];

        } catch (error) {

            console.error("Unable to read applications:", error);
            return [];
        }
    }

    function saveApplications(applications) {

        try {

            localStorage.setItem(
                APPLICATIONS_KEY,
                JSON.stringify(applications)
            );

            return true;

        } catch (error) {

            console.error("Unable to save applications:", error);
            return false;
        }
    }


    // ==========================================
    // 5. FORM MESSAGE
    // ==========================================

    function showMessage(message, type) {

        if (!formMessage) return;

        formMessage.textContent = message;
        formMessage.className = "form-message " + type;

        formMessage.style.display = "block";

        formMessage.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }


    // ==========================================
    // 6. EVENT IMAGE PREVIEW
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
    // 7. ORGANIZATION EVENT SUBMISSION
    // ==========================================

    if (eventForm) {

        eventForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const organizationName =
                document.getElementById("organizationName").value.trim();

            const organizationType =
                document.getElementById("organizationType").value;

            const contactName =
                document.getElementById("contactName").value.trim();

            const contactEmail =
                document.getElementById("contactEmail").value.trim();

            const contactPhone =
                document.getElementById("contactPhone").value.trim();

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
                    "Please enter a valid volunteer count.",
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


            // Create event object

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

            setTimeout(() => {

                const exploreSection =
                    document.getElementById("explore-events");

                if (exploreSection) {

                    exploreSection.scrollIntoView({
                        behavior: "smooth"
                    });
                }

            }, 1200);

        });
    }


    // ==========================================
    // 8. CREATE EVENT CARD
    // ==========================================

    function createEventCard(event) {

        const card = document.createElement("article");

        card.className = "event-card";


        // Event image

        const imageWrapper = document.createElement("div");

        imageWrapper.className = "event-image-wrapper";

        const image = document.createElement("img");

        image.className = "event-card-image";

        image.src = event.image ||
            "../../images/volunteer-hero.jpeg";

        image.alt = event.eventTitle || "Volunteering event";

        image.onerror = function () {

            this.onerror = null;
            this.src = "../../images/volunteer-hero.jpeg";
        };


        // Category

        const category = document.createElement("span");

        category.className = "event-category";
        category.textContent = event.eventCategory || "Other";

        imageWrapper.append(image, category);


        // Event content

        const content = document.createElement("div");

        content.className = "event-card-content";


        const title = document.createElement("h3");

        title.textContent = event.eventTitle;


        const organization = document.createElement("p");

        organization.className = "event-organization";

        organization.textContent =
            "✦ " + event.organizationName;


        const description = document.createElement("p");

        description.className = "event-description";

        description.textContent = event.eventDescription;


        const details = document.createElement("div");

        details.className = "event-details";


        const location = document.createElement("span");

        location.textContent = "📍 " + event.eventLocation;


        const date = document.createElement("span");

        date.textContent = "📅 " + formatDate(event.eventDate);


        details.append(location, date);


        const volunteers = document.createElement("div");

        volunteers.className = "event-volunteers";

        volunteers.textContent =
            "✧ Looking for " + event.volunteerCount + " volunteers";


        // Join button

        const joinButton = document.createElement("button");

        joinButton.type = "button";

        joinButton.className = "join-event-button";


        const currentUser = getCurrentUser();

        const alreadyJoined = currentUser
            ? hasJoined(event.id, currentUser.id)
            : false;

        joinButton.textContent = alreadyJoined
            ? "Already Joined ✓"
            : "Join This Event ↗";

        joinButton.disabled = alreadyJoined;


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
    // 9. DATE FORMAT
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
    // 10. GET CURRENT USER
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


    // ==========================================
    // 11. CHECK EXISTING APPLICATION
    // ==========================================

    function hasJoined(eventId, userId) {

        const applications = getApplications();

        return applications.some(application =>

            String(application.eventId) === String(eventId) &&
            String(application.userId) === String(userId)

        );
    }


    // ==========================================
    // 12. VOLUNTEER JOIN EVENT
    // ==========================================

    function handleJoinEvent(event, joinButton) {

        const currentUser = getCurrentUser();


        // Login check

        if (!currentUser) {

            alert("Please sign in to join this volunteering event.");

            window.location.href = "../login.html";

            return;
        }


        // Role check

        if (currentUser.role !== "volunteer") {

            alert(
                "Only registered volunteers can join volunteering events."
            );

            return;
        }


        // Duplicate application check

        if (hasJoined(event.id, currentUser.id)) {

            alert("You have already joined this event.");

            joinButton.textContent = "Already Joined ✓";
            joinButton.disabled = true;

            return;
        }


        // Application object

        const application = {

            id: Date.now().toString(),

            eventId: event.id,
            eventTitle: event.eventTitle,

            userId: currentUser.id,
            volunteerEmail: currentUser.email,

            volunteerName:
                currentUser.profile?.fullName ||
                currentUser.profile?.name ||
                "Volunteer",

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

        joinButton.textContent = "Already Joined ✓";
        joinButton.disabled = true;

        alert(
            "Your interest has been recorded successfully!"
        );
    }


    // ==========================================
    // 13. RENDER EVENTS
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


        // Filter events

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


        // Clear previous cards

        eventsGrid.innerHTML = "";


        // Empty state

        if (filteredEvents.length === 0) {

            emptyEvents.style.display = "block";

            if (events.length > 0) {

                const emptyTitle =
                    emptyEvents.querySelector("h3");

                const emptyDescription =
                    emptyEvents.querySelector("p");

                if (emptyTitle) {
                    emptyTitle.textContent = "No Matching Events";
                }

                if (emptyDescription) {
                    emptyDescription.textContent =
                        "Try another search or category.";
                }

            } else {

                const emptyTitle =
                    emptyEvents.querySelector("h3");

                const emptyDescription =
                    emptyEvents.querySelector("p");

                if (emptyTitle) {
                    emptyTitle.textContent = "No Events Found";
                }

                if (emptyDescription) {
                    emptyDescription.textContent =
                        "Be the first organization to share a volunteering event!";
                }
            }

            return;
        }


        emptyEvents.style.display = "none";


        // Display event cards

        filteredEvents.forEach(event => {

            const card = createEventCard(event);

            eventsGrid.appendChild(card);

        });

    }


    // ==========================================
    // 14. SEARCH AND CATEGORY FILTER
    // ==========================================

    if (eventSearch) {

        eventSearch.addEventListener("input", renderEvents);

    }

    if (categoryFilter) {

        categoryFilter.addEventListener("change", renderEvents);

    }


    // ==========================================
    // 15. INITIAL LOAD
    // ==========================================

    renderEvents();

});
