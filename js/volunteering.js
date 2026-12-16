document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // EXISTING HERO ANIMATIONS
    // =====================================

    const hero = document.querySelector(".hero");
    const imageContainer = document.getElementById("heroImageContainer");
    const particlesContainer = document.getElementById("particles");

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // FLOATING PARTICLES
    if (!prefersReducedMotion && particlesContainer) {

        for (let i = 0; i < 35; i++) {

            const particle = document.createElement("span");

            particle.className = "particle";
            particle.style.left = Math.random() * 100 + "%";
            particle.style.animationDuration =
                (7 + Math.random() * 10) + "s";
            particle.style.animationDelay =
                (Math.random() * 10) + "s";
            particle.style.opacity = Math.random() * 0.7 + 0.2;

            const size = 2 + Math.random() * 4;

            particle.style.width = size + "px";
            particle.style.height = size + "px";

            particlesContainer.appendChild(particle);
        }
    }

    // MOUSE PARALLAX
    if (
        hero &&
        imageContainer &&
        !prefersReducedMotion &&
        window.matchMedia("(pointer: fine)").matches
    ) {

        hero.addEventListener("mousemove", (event) => {

            const rect = hero.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            imageContainer.style.transform = `
                rotateY(${x * 8}deg)
                rotateX(${-y * 8}deg)
                translateY(${y * -8}px)
            `;
        });

        hero.addEventListener("mouseleave", () => {

            imageContainer.style.transform =
                "rotateY(0deg) rotateX(0deg) translateY(0)";
        });
    }

    // SPARKLE MOUSE EFFECT
    let lastSpark = 0;

    if (hero) {

        hero.addEventListener("mousemove", (event) => {

            if (prefersReducedMotion) return;

            const now = Date.now();

            if (now - lastSpark < 90) return;

            lastSpark = now;

            const sparkle = document.createElement("span");

            sparkle.textContent = "✦";
            sparkle.style.position = "absolute";
            sparkle.style.left = event.pageX + "px";
            sparkle.style.top = event.pageY + "px";
            sparkle.style.color = "#ffad75";
            sparkle.style.fontSize = "12px";
            sparkle.style.pointerEvents = "none";
            sparkle.style.zIndex = "20";
            sparkle.style.textShadow = "0 0 12px #ffad75";
            sparkle.style.animation =
                "sparkleDisappear .8s ease forwards";

            document.body.appendChild(sparkle);

            setTimeout(() => sparkle.remove(), 800);
        });
    }

    const sparkleStyle = document.createElement("style");

    sparkleStyle.textContent = `
        @keyframes sparkleDisappear {
            0% {
                opacity: 1;
                transform: scale(.5) rotate(0deg);
            }
            100% {
                opacity: 0;
                transform: scale(2) rotate(100deg) translateY(-25px);
            }
        }
    `;

    document.head.appendChild(sparkleStyle);


    // =====================================
    // ORGANIZATION EVENT FORM
    // =====================================

    const eventForm = document.getElementById("eventForm");
    const eventImage = document.getElementById("eventImage");
    const imagePreview = document.getElementById("imagePreview");
    const formMessage = document.getElementById("formMessage");

    const eventsGrid = document.getElementById("eventsGrid");
    const emptyEvents = document.getElementById("emptyEvents");

    const eventSearch = document.getElementById("eventSearch");
    const categoryFilter = document.getElementById("categoryFilter");

    const STORAGE_KEY = "kindlinkVolunteeringEvents";

    let uploadedImage = "";

    // Set minimum event date to today
    const eventDateInput = document.getElementById("eventDate");

    const today = new Date();
    const localToday = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    eventDateInput.min = localToday;


    // =====================================
    // GET SAVED EVENTS
    // =====================================

    function getEvents() {

        try {
            const savedEvents = localStorage.getItem(STORAGE_KEY);
            const parsedEvents = savedEvents
                ? JSON.parse(savedEvents)
                : [];

            return Array.isArray(parsedEvents) ? parsedEvents : [];

        } catch (error) {

            console.error("Could not read saved events:", error);
            return [];
        }
    }


    // =====================================
    // IMAGE PREVIEW
    // =====================================

    eventImage.addEventListener("change", () => {

        const file = eventImage.files[0];

        uploadedImage = "";
        imagePreview.removeAttribute("src");
        imagePreview.style.display = "none";

        if (!file) return;

        if (!file.type.startsWith("image/")) {

            showMessage("Please select a valid image file.", "error");
            eventImage.value = "";
            return;
        }

        // Limit image size to 2 MB for localStorage
        if (file.size > 2 * 1024 * 1024) {

            showMessage(
                "Image size must be below 2 MB. Please choose a smaller image.",
                "error"
            );

            eventImage.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = (event) => {

            uploadedImage = event.target.result;

            imagePreview.src = uploadedImage;
            imagePreview.style.display = "block";
        };

        reader.onerror = () => {

            showMessage("Unable to read this image. Please try another.", "error");
        };

        reader.readAsDataURL(file);
    });


    // =====================================
    // FORM MESSAGE
    // =====================================

    function showMessage(message, type) {

        formMessage.textContent = message;
        formMessage.className = "form-message " + type;
    }


    // =====================================
    // SUBMIT EVENT
    // =====================================

    eventForm.addEventListener("submit", (event) => {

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

        const date =
            document.getElementById("eventDate").value;

        const volunteerCount =
            Number(document.getElementById("volunteerCount").value);

        const description =
            document.getElementById("eventDescription").value.trim();


        // Additional validation
        if (
            !organizationName ||
            !organizationType ||
            !contactName ||
            !contactEmail ||
            !contactPhone ||
            !eventTitle ||
            !eventCategory ||
            !eventLocation ||
            !date ||
            !description
        ) {

            showMessage("Please complete all required fields.", "error");
            return;
        }

        if (!/^[0-9+\-\s]{7,15}$/.test(contactPhone)) {

            showMessage("Please enter a valid phone number.", "error");
            return;
        }

        if (!Number.isInteger(volunteerCount) ||
            volunteerCount < 1 ||
            volunteerCount > 10000) {

            showMessage("Please enter a valid number of volunteers.", "error");
            return;
        }

        if (date < localToday) {

            showMessage("Please select a future date for your event.", "error");
            return;
        }


        const newEvent = {

            id: Date.now(),

            organizationName,
            organizationType,
            contactName,
            contactEmail,
            contactPhone,

            eventTitle,
            eventCategory,
            eventLocation,
            eventDate: date,
            volunteerCount,
            description,

            image: uploadedImage,

            createdAt: new Date().toISOString()
        };


        // Save event
        try {

            const events = getEvents();

            events.unshift(newEvent);

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(events)
            );

        } catch (error) {

            console.error("Event saving failed:", error);

            showMessage(
                "Unable to save this event. Try using a smaller image or removing the image.",
                "error"
            );

            return;
        }


        showMessage(
            "Your event has been successfully added to KindLink!",
            "success"
        );

        eventForm.reset();

        uploadedImage = "";
        imagePreview.removeAttribute("src");
        imagePreview.style.display = "none";

        renderEvents();

        // Show newly submitted event
        document.getElementById("explore-events").scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth"
        });
    });


    // =====================================
    // CREATE EVENT CARD
    // =====================================

    function createEventCard(event) {

        const card = document.createElement("article");
        card.className = "event-card";

        const imageWrap = document.createElement("div");
        imageWrap.className = "event-card-image-wrap";

        const image = document.createElement("img");
        image.className = "event-card-image";
        image.alt = event.eventTitle;

        if (event.image) {

            image.src = event.image;

        } else {

            image.src = "../images/volunteer-hero.jpeg";
        }

        const category = document.createElement("span");
        category.className = "event-category";
        category.textContent = event.eventCategory;

        imageWrap.append(image, category);

        const content = document.createElement("div");
        content.className = "event-card-content";

        const title = document.createElement("h3");
        title.textContent = event.eventTitle;

        const organization = document.createElement("p");
        organization.className = "event-organization";
        organization.textContent = "✦ " + event.organizationName;

        const description = document.createElement("p");
        description.className = "event-description";
        description.textContent = event.description;

        const details = document.createElement("div");
        details.className = "event-details";

        const formattedDate = new Date(
            event.eventDate + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        const detailItems = [
            ["📍", event.eventLocation],
            ["📅", formattedDate],
            ["🏢", event.organizationType]
        ];

        detailItems.forEach(([icon, value]) => {

            const detail = document.createElement("div");
            detail.className = "event-detail";

            const iconElement = document.createElement("span");
            iconElement.textContent = icon;

            const valueElement = document.createElement("span");
            valueElement.textContent = value;

            detail.append(iconElement, valueElement);
            details.appendChild(detail);
        });

        const volunteers = document.createElement("div");
        volunteers.className = "event-volunteers";
        volunteers.textContent =
            "✧ Looking for " + event.volunteerCount + " volunteers";

        content.append(
            title,
            organization,
            description,
            details,
            volunteers
        );

        card.append(imageWrap, content);

        return card;
    }


    // =====================================
    // DISPLAY EVENTS
    // =====================================

    function renderEvents() {

        const events = getEvents();

        const searchValue =
            eventSearch.value.trim().toLowerCase();

        const selectedCategory =
            categoryFilter.value;

        const filteredEvents = events.filter((event) => {

            const matchesSearch =
                event.eventTitle.toLowerCase().includes(searchValue) ||
                event.organizationName.toLowerCase().includes(searchValue) ||
                event.eventLocation.toLowerCase().includes(searchValue);

            const matchesCategory =
                selectedCategory === "All" ||
                event.eventCategory === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        eventsGrid.replaceChildren();

        if (filteredEvents.length === 0) {

            emptyEvents.style.display = "block";
            return;
        }

        emptyEvents.style.display = "none";

        filteredEvents.forEach((event) => {

            eventsGrid.appendChild(createEventCard(event));
        });
    }


    // =====================================
    // SEARCH AND FILTER
    // =====================================

    eventSearch.addEventListener("input", renderEvents);

    categoryFilter.addEventListener("change", renderEvents);


    // =====================================
    // INITIAL DISPLAY
    // =====================================

    renderEvents();

});