
document.addEventListener("DOMContentLoaded", () => {

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // ==================================
    // 1. SCROLL REVEAL
    // ==================================

    const revealElements = document.querySelectorAll(
        ".reveal, .reveal-image"
    );

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver((entries) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    revealObserver.unobserve(entry.target);
                }

            });

        }, {
            threshold: 0.12
        });

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("visible");
        });

    }


    // ==================================
    // 2. PARALLAX SCROLL MOVEMENT
    // ==================================

    const parallaxImages = document.querySelectorAll(
        ".story-main img, .story-small img, .donate-image img"
    );

    let parallaxTicking = false;

    function updateParallax() {

        if (reduceMotion) return;

        const viewportHeight = window.innerHeight;

        parallaxImages.forEach(image => {

            const section = image.closest(
                ".story-main, .story-small, .donate-image"
            );

            if (!section) return;

            const rect = section.getBoundingClientRect();

            if (rect.bottom < 0 || rect.top > viewportHeight) return;

            const progress =
                (viewportHeight - rect.top) /
                (viewportHeight + rect.height);

            const movement = (progress - 0.5) * 45;

            image.style.translate = `0 ${movement}px`;

        });

        parallaxTicking = false;

    }

    window.addEventListener("scroll", () => {

        if (!parallaxTicking) {
            requestAnimationFrame(updateParallax);
            parallaxTicking = true;
        }

    }, { passive: true });

    updateParallax();


    // ==================================
    // 3. 3D FOOD CARD TILT
    // ==================================

    const foodCards = document.querySelectorAll(".food-card");

    const supportsFinePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    if (!reduceMotion && supportsFinePointer) {

        foodCards.forEach(card => {

            card.addEventListener("pointermove", event => {

                const rect = card.getBoundingClientRect();

                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateY = ((x - centerX) / centerX) * 5;
                const rotateX = ((centerY - y) / centerY) * 5;

                card.style.transform =
                    `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;

            });

            card.addEventListener("pointerleave", () => {

                card.style.transform =
                    "perspective(1000px) rotateX(0deg) rotateY(0deg)";

            });

        });

    }


    // ==================================
    // 4. HERO MOUSE PARALLAX
    // ==================================

    const hero = document.querySelector(".hero");
    const heroImage = document.querySelector(".hero-bg-image");

    if (
        hero &&
        heroImage &&
        !reduceMotion &&
        supportsFinePointer
    ) {

        hero.addEventListener("pointermove", event => {

            const rect = hero.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            heroImage.style.translate =
                `${x * -12}px ${y * -10}px`;

        });

        hero.addEventListener("pointerleave", () => {
            heroImage.style.translate = "0 0";
        });

    }


    // ==================================
    // 5. DONATION FORM
    // ==================================

    const donationForm = document.getElementById("donationForm");
    const formMessage = document.getElementById("formMessage");

    const preparedDate = document.getElementById("preparedDate");
    const expiryTime = document.getElementById("expiryTime");

    const localDateTime = date => {

        const offset = date.getTimezoneOffset();

        return new Date(
            date.getTime() - offset * 60000
        ).toISOString();

    };

    function setDateLimits() {

        const now = new Date();

        preparedDate.max = localDateTime(now).slice(0, 10);
        expiryTime.min = localDateTime(now).slice(0, 16);

    }

    setDateLimits();


    function showMessage(message, success) {

        formMessage.textContent = message;

        formMessage.style.color = success
            ? "#596b4d"
            : "#b84d3c";

    }


    const categoryImages = {

        "Meals":
            "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85",

        "Fruits":
            "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=900&q=85",

        "Vegetables":
            "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=85",

        "Bakery":
            "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85",

        "Packaged Food":
            "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",

        "Other":
            "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=900&q=85"

    };


    function createInfoRow(labelText, valueText) {

        const row = document.createElement("div");
        row.className = "card-meta";

        const label = document.createElement("span");
        label.textContent = labelText;

        const value = document.createElement("strong");
        value.textContent = valueText;

        row.append(label, value);

        return row;

    }


    // ==================================
    // 6. CREATE DONATION CARD
    // ==================================

    function addDonationCard(donation) {

        const foodGrid = document.getElementById("foodGrid");

        const card = document.createElement("article");
        card.className = "food-card";
        card.dataset.category = donation.category;

        const imageContainer = document.createElement("div");
        imageContainer.className = "food-card-image";

        const image = document.createElement("img");
        image.src = categoryImages[donation.category] || categoryImages.Other;
        image.alt = donation.category + " donation";
        image.loading = "lazy";

        const category = document.createElement("span");
        category.textContent = donation.category.toUpperCase();

        imageContainer.append(image, category);

        const content = document.createElement("div");
        content.className = "food-card-content";

        const kicker = document.createElement("small");
        kicker.textContent = "COMMUNITY DONATION";

        const title = document.createElement("h3");
        title.textContent = donation.foodName;

        const description = document.createElement("p");
        description.textContent = donation.description ||
            "Shared by a KindLink community member.";

        content.append(
            kicker,
            title,
            description,
            createInfoRow("Quantity", donation.quantity),
            createInfoRow(
                "Collect before",
                new Date(donation.expiryTime).toLocaleString()
            ),
            createInfoRow("Pickup", donation.address),
            createInfoRow("Donor", donation.donorName)
        );

        card.append(imageContainer, content);

        foodGrid.prepend(card);

        // Apply interactive card movement to the new card.
        attachTiltEffect(card);

        applyFilters();

    }


    // ==================================
    // 7. ATTACH TILT TO NEW CARDS
    // ==================================

    function attachTiltEffect(card) {

        if (reduceMotion || !supportsFinePointer) return;

        card.addEventListener("pointermove", event => {

            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 5;
            const rotateX = ((rect.height / 2 - y) / (rect.height / 2)) * 5;

            card.style.transform =
                `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;

        });

        card.addEventListener("pointerleave", () => {

            card.style.transform =
                "perspective(1000px) rotateX(0deg) rotateY(0deg)";

        });

    }


    // ==================================
    // 8. LOAD SAVED DONATIONS
    // ==================================

    function getSavedDonations() {

        try {

            const data = JSON.parse(
                localStorage.getItem("kindlinkDonations") || "[]"
            );

            return Array.isArray(data) ? data : [];

        } catch (error) {

            return [];

        }

    }


    getSavedDonations().forEach(donation => {

        if (
            donation &&
            donation.foodName &&
            donation.category &&
            donation.quantity &&
            donation.expiryTime &&
            new Date(donation.expiryTime) > new Date()
        ) {

            addDonationCard(donation);

        }

    });


    // ==================================
    // 9. FORM SUBMISSION
    // ==================================

    donationForm.addEventListener("submit", event => {

        event.preventDefault();

        const now = new Date();

        const donation = {

            id: Date.now(),

            donorName: document
                .getElementById("donorName").value.trim(),

            foodName: document
                .getElementById("foodName").value.trim(),

            category: document
                .getElementById("foodCategory").value,

            quantity: document
                .getElementById("quantity").value.trim(),

            preparedDate: preparedDate.value,

            expiryTime: expiryTime.value,

            address: document
                .getElementById("foodAddress").value.trim(),

            description: document
                .getElementById("foodDescription").value.trim(),

            createdAt: now.toISOString()

        };


        const preparation = new Date(
            donation.preparedDate + "T00:00:00"
        );

        if (preparation > now) {

            showMessage(
                "Preparation date cannot be in the future.",
                false
            );

            return;

        }


        const deadline = new Date(donation.expiryTime);

        if (deadline <= now) {

            showMessage(
                "Please select a future collection deadline.",
                false
            );

            return;

        }


        let donations = getSavedDonations();

        donations.unshift(donation);

        try {

            localStorage.setItem(
                "kindlinkDonations",
                JSON.stringify(donations)
            );

        } catch (error) {

            showMessage(
                "Unable to save your donation in this browser.",
                false
            );

            return;

        }


        addDonationCard(donation);

        showMessage(
            "Your donation has been saved successfully!",
            true
        );

        donationForm.reset();

        setDateLimits();

    });


    // ==================================
    // 10. CATEGORY FILTERS
    // ==================================

    const filterButtons = document.querySelectorAll(".filter-btn");
    const searchInput = document.getElementById("searchFood");

    let activeCategory = "All";

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            activeCategory = button.dataset.filter;

            applyFilters();

        });

    });


    // ==================================
    // 11. FOOD SEARCH
    // ==================================

    searchInput.addEventListener("input", applyFilters);


    function applyFilters() {

        const cards = document.querySelectorAll(".food-card");

        const searchTerm = searchInput.value
            .trim()
            .toLowerCase();

        let visibleCount = 0;

        cards.forEach(card => {

            const category = card.dataset.category;

            const matchesCategory =
                activeCategory === "All" ||
                category === activeCategory;

            const matchesSearch =
                card.textContent.toLowerCase().includes(searchTerm);

            const visible = matchesCategory && matchesSearch;

            card.style.display = visible ? "" : "none";

            if (visible) visibleCount++;

        });


        let emptyMessage = document.querySelector(".empty-message");

        if (visibleCount === 0) {

            if (!emptyMessage) {

                emptyMessage = document.createElement("p");

                emptyMessage.className = "empty-message";

                emptyMessage.textContent =
                    "No matching food listings found. Try another search.";

                document.getElementById("foodGrid").appendChild(emptyMessage);

            }

        } else if (emptyMessage) {

            emptyMessage.remove();

        }

    }

});
