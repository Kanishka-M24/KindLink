
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // SCROLL REVEAL ANIMATION
    // =====================================

    const revealElements = document.querySelectorAll(".reveal");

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


    // =====================================
    // DONATION FORM ELEMENTS
    // =====================================

    const donationForm = document.getElementById("donationForm");

    const formMessage = document.getElementById("formMessage");

    const preparedDate = document.getElementById("preparedDate");

    const expiryTime = document.getElementById("expiryTime");


    // =====================================
    // DATE LIMITS
    // =====================================

    function updateDateLimits() {

        const now = new Date();

        const localDateTime = new Date(
            now.getTime() - now.getTimezoneOffset() * 60000
        ).toISOString();

        preparedDate.max = localDateTime.slice(0, 10);

        expiryTime.min = localDateTime.slice(0, 16);

    }

    updateDateLimits();


    // =====================================
    // FORM SUBMISSION
    // =====================================

    donationForm.addEventListener("submit", (event) => {

        event.preventDefault();

        const now = new Date();


        const donation = {

            id: Date.now(),

            donorName: document
                .getElementById("donorName")
                .value.trim(),

            foodName: document
                .getElementById("foodName")
                .value.trim(),

            category: document
                .getElementById("foodCategory")
                .value,

            quantity: document
                .getElementById("quantity")
                .value.trim(),

            preparedDate: preparedDate.value,

            expiryTime: expiryTime.value,

            address: document
                .getElementById("foodAddress")
                .value.trim(),

            description: document
                .getElementById("foodDescription")
                .value.trim(),

            createdAt: new Date().toISOString()

        };


        // PREPARATION DATE VALIDATION

        const preparation = new Date(
            donation.preparedDate + "T00:00:00"
        );

        if (preparation > now) {

            showMessage(
                "Preparation date cannot be in the future.",
                "error"
            );

            return;

        }


        // COLLECTION DEADLINE VALIDATION

        const deadline = new Date(donation.expiryTime);

        if (deadline <= now) {

            showMessage(
                "Please select a future collection deadline.",
                "error"
            );

            return;

        }


        // GET EXISTING DONATIONS

        let donations = [];

        try {

            donations = JSON.parse(
                localStorage.getItem("kindlinkDonations") || "[]"
            );

            if (!Array.isArray(donations)) {
                donations = [];
            }

        } catch (error) {

            donations = [];

        }


        // SAVE DONATION

        donations.unshift(donation);

        try {

            localStorage.setItem(
                "kindlinkDonations",
                JSON.stringify(donations)
            );

        } catch (error) {

            showMessage(
                "Unable to save the donation. Please try again.",
                "error"
            );

            return;

        }


        // ADD CARD TO PAGE

        addDonationCard(donation);


        showMessage(
            "Your food donation has been saved successfully!",
            "success"
        );


        donationForm.reset();

        updateDateLimits();

    });


    // =====================================
    // DISPLAY FORM MESSAGE
    // =====================================

    function showMessage(message, type) {

        formMessage.textContent = message;

        formMessage.style.color =
            type === "success" ? "#596b4d" : "#b84d3c";

    }


    // =====================================
    // CATEGORY IMAGE SELECTION
    // =====================================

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


    // =====================================
    // CREATE FOOD CARD
    // =====================================

    function addDonationCard(donation) {

        const foodGrid = document.getElementById("foodGrid");

        const card = document.createElement("article");

        card.className = "food-card visible";

        card.dataset.category = donation.category;


        // IMAGE

        const imageContainer = document.createElement("div");

        imageContainer.className = "card-image";


        const image = document.createElement("img");

        image.src = categoryImages[donation.category] || categoryImages.Other;

        image.alt = donation.category + " donation";

        image.loading = "lazy";


        const category = document.createElement("span");

        category.className = "card-category";

        category.textContent = donation.category;


        imageContainer.append(image, category);


        // CONTENT

        const content = document.createElement("div");

        content.className = "card-content";


        const kicker = document.createElement("span");

        kicker.className = "card-kicker";

        kicker.textContent = "NEW COMMUNITY DONATION";


        const title = document.createElement("h3");

        title.textContent = donation.foodName;


        const description = document.createElement("p");

        description.textContent =
            donation.description ||
            "Shared by a KindLink community member.";


        // QUANTITY

        const quantityRow = createInfoRow(
            "Quantity",
            donation.quantity
        );


        // COLLECTION

        const collectionRow = createInfoRow(
            "Collect before",
            new Date(donation.expiryTime).toLocaleString()
        );


        // PICKUP

        const addressRow = createInfoRow(
            "Pickup",
            donation.address
        );


        // DONOR

        const donorRow = createInfoRow(
            "Donor",
            donation.donorName
        );


        content.append(
            kicker,
            title,
            description,
            quantityRow,
            collectionRow,
            addressRow,
            donorRow
        );


        card.append(imageContainer, content);

        foodGrid.prepend(card);


        applyFilters();

    }


    // =====================================
    // CREATE FOOD INFORMATION ROW
    // =====================================

    function createInfoRow(labelText, valueText) {

        const row = document.createElement("div");

        row.className = "card-info";


        const label = document.createElement("span");

        label.textContent = labelText;


        const value = document.createElement("strong");

        value.textContent = valueText;


        row.append(label, value);

        return row;

    }


    // =====================================
    // LOAD SAVED DONATIONS
    // =====================================

    try {

        const savedDonations = JSON.parse(
            localStorage.getItem("kindlinkDonations") || "[]"
        );

        if (Array.isArray(savedDonations)) {

            savedDonations.forEach(donation => {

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

        }

    } catch (error) {

        console.warn("Unable to load saved donations.");

    }


    // =====================================
    // FILTER BUTTONS
    // =====================================

    const filterButtons = document.querySelectorAll(".filter-btn");

    const searchInput = document.getElementById("searchFood");

    let selectedCategory = "All";


    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            selectedCategory = button.dataset.filter;

            applyFilters();

        });

    });


    // =====================================
    // SEARCH INPUT
    // =====================================

    searchInput.addEventListener("input", () => {

        applyFilters();

    });


    // =====================================
    // FILTER AND SEARCH LOGIC
    // =====================================

    function applyFilters() {

        const cards = document.querySelectorAll(".food-card");

        const searchTerm = searchInput.value
            .trim()
            .toLowerCase();

        let visibleCount = 0;


        cards.forEach(card => {

            const category = card.dataset.category;

            const cardText = card.textContent.toLowerCase();


            const categoryMatch =
                selectedCategory === "All" ||
                category === selectedCategory;


            const searchMatch =
                cardText.includes(searchTerm);


            const showCard =
                categoryMatch && searchMatch;


            card.style.display = showCard ? "" : "none";


            if (showCard) {
                visibleCount++;
            }

        });


        // NO RESULTS MESSAGE

        let emptyMessage = document.querySelector(".empty-message");


        if (visibleCount === 0) {

            if (!emptyMessage) {

                emptyMessage = document.createElement("p");

                emptyMessage.className = "empty-message";

                emptyMessage.textContent =
                    "No food donations found. Try another category or search.";

                document
                    .getElementById("foodGrid")
                    .appendChild(emptyMessage);

            }

        } else if (emptyMessage) {

            emptyMessage.remove();

        }

    }


});
