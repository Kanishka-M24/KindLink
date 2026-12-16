document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. SCROLL REVEAL ANIMATION
    // =====================================

    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("visible");

                        observer.unobserve(entry.target);
                    }

                });

            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("visible");
        });

    }


    // =====================================
    // 2. HERO PARALLAX EFFECT
    // =====================================

    const hero = document.querySelector(".food-hero");
    const heroImage = document.querySelector(".hero-image");

    let ticking = false;

    window.addEventListener("scroll", () => {

        if (ticking) return;

        ticking = true;

        window.requestAnimationFrame(() => {

            if (hero && heroImage && window.innerWidth > 650) {

                const heroBottom = hero.offsetHeight;

                if (window.scrollY < heroBottom) {

                    const movement = window.scrollY * 0.18;

                    heroImage.style.backgroundPosition =
                        `center calc(50% + ${movement}px)`;
                }
            }

            ticking = false;

        });

    }, { passive: true });


    // =====================================
    // 3. FORM ELEMENTS
    // =====================================

    const donationForm = document.getElementById("donationForm");

    const formMessage = document.getElementById("formMessage");

    const preparedDate = document.getElementById("preparedDate");

    const expiryTime = document.getElementById("expiryTime");

    const foodImageInput = document.getElementById("foodImage");

    const foodImagePreview = document.getElementById("foodImagePreview");

    const previewImage = document.getElementById("previewImage");

    const MAX_IMAGE_SIZE = 1.5 * 1024 * 1024;

    const ALLOWED_IMAGE_TYPES = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];


    // =====================================
    // 4. IMAGE PREVIEW
    // =====================================

    foodImageInput.addEventListener("change", () => {

        const file = foodImageInput.files[0];

        if (!file) {

            foodImagePreview.hidden = true;

            previewImage.removeAttribute("src");

            return;
        }

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {

            showMessage(
                "Please choose JPG, PNG or WEBP images only.",
                "error"
            );

            foodImageInput.value = "";

            foodImagePreview.hidden = true;

            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {

            showMessage(
                "Please choose an image smaller than 1.5 MB.",
                "error"
            );

            foodImageInput.value = "";

            foodImagePreview.hidden = true;

            return;
        }

        const reader = new FileReader();

        reader.onload = () => {

            previewImage.src = reader.result;

            foodImagePreview.hidden = false;

            showMessage("", "success");
        };

        reader.onerror = () => {

            showMessage(
                "Could not read this image. Please try another.",
                "error"
            );

        };

        reader.readAsDataURL(file);

    });


    // =====================================
    // 5. DATE LIMITS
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
    // 6. FORM SUBMISSION
    // =====================================

    donationForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const selectedImage = foodImageInput.files[0];

        if (!selectedImage) {

            showMessage("Please upload a food photo.", "error");

            return;
        }

        if (!ALLOWED_IMAGE_TYPES.includes(selectedImage.type)) {

            showMessage(
                "Please choose JPG, PNG or WEBP images only.",
                "error"
            );

            return;
        }

        if (selectedImage.size > MAX_IMAGE_SIZE) {

            showMessage(
                "Please choose an image smaller than 1.5 MB.",
                "error"
            );

            return;
        }


        // READ IMAGE

        let imageData;

        try {

            imageData = await readImageAsDataURL(selectedImage);

        } catch (error) {

            showMessage(
                "Could not read the selected photo. Please try again.",
                "error"
            );

            return;
        }


        // GET FORM VALUES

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

            image: imageData,

            createdAt: new Date().toISOString()

        };


        // VALIDATE PREPARATION DATE

        const now = new Date();

        const prepared = new Date(
            donation.preparedDate + "T00:00:00"
        );

        if (prepared > now) {

            showMessage(
                "Preparation date cannot be in the future.",
                "error"
            );

            return;
        }


        // VALIDATE COLLECTION DEADLINE

        const collectionDeadline = new Date(
            donation.expiryTime
        );

        if (
            Number.isNaN(collectionDeadline.getTime()) ||
            collectionDeadline <= now
        ) {

            showMessage(
                "Please choose a valid future collection deadline.",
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
                "Unable to save your donation. Browser storage may be full. Try a smaller image.",
                "error"
            );

            return;
        }


        // ADD NEW DONATION CARD

        addDonationCard(donation);


        // SUCCESS MESSAGE

        showMessage(
            "Your food donation has been shared successfully!",
            "success"
        );


        // RESET FORM

        donationForm.reset();

        foodImagePreview.hidden = true;

        previewImage.removeAttribute("src");

        updateDateLimits();

    });


    // =====================================
    // 7. READ IMAGE AS DATA URL
    // =====================================

    function readImageAsDataURL(file) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = () => {
                resolve(reader.result);
            };

            reader.onerror = () => {
                reject(reader.error);
            };

            reader.readAsDataURL(file);

        });

    }


    // =====================================
    // 8. MESSAGE FUNCTION
    // =====================================

    function showMessage(message, type) {

        formMessage.textContent = message;

        if (type === "success") {

            formMessage.style.color = "#58714e";

        } else if (type === "error") {

            formMessage.style.color = "#a34b3c";

        } else {

            formMessage.style.color = "";

        }

    }


    // =====================================
    // 9. CREATE DONATION CARD
    // =====================================

    function addDonationCard(donation) {

        const foodGrid = document.getElementById("foodGrid");

        const card = document.createElement("article");

        card.className = "food-card visible";

        card.dataset.category = donation.category;


        // IMAGE CONTAINER

        const imageContainer = document.createElement("div");

        imageContainer.className = "food-card-image";

        const foodPhoto = document.createElement("img");

        if (donation.image) {

            foodPhoto.src = donation.image;

        }

        foodPhoto.alt = donation.foodName + " food photo";

        imageContainer.appendChild(foodPhoto);


        // CATEGORY LABEL

        const category = document.createElement("span");

        category.className = "category-label";

        category.textContent = donation.category;

        imageContainer.appendChild(category);


        // CARD CONTENT

        const content = document.createElement("div");

        content.className = "food-card-content";


        const label = document.createElement("span");

        label.className = "food-location";

        label.textContent = "NEW COMMUNITY DONATION";


        const title = document.createElement("h3");

        title.textContent = donation.foodName;


        const description = document.createElement("p");

        description.textContent =
            donation.description ||
            "Shared by a KindLink community member.";


        // DONATION DETAILS

        const quantityRow = createDetailRow(
            "Quantity",
            donation.quantity
        );


        const collectionRow = createDetailRow(
            "Collect before",
            new Date(donation.expiryTime).toLocaleString()
        );


        const addressRow = createDetailRow(
            "Pickup",
            donation.address
        );


        const donorRow = createDetailRow(
            "Donor",
            donation.donorName
        );


        content.append(
            label,
            title,
            description,
            quantityRow,
            collectionRow,
            addressRow,
            donorRow
        );


        card.append(
            imageContainer,
            content
        );


        // ADD CARD TO TOP OF GRID

        foodGrid.prepend(card);

        applyFilters();

    }


    // =====================================
    // 10. CREATE DETAIL ROW
    // =====================================

    function createDetailRow(labelText, valueText) {

        const row = document.createElement("div");

        row.className = "food-details";

        const label = document.createElement("span");

        label.textContent = labelText;

        const value = document.createElement("strong");

        value.textContent = valueText || "-";

        row.append(label, value);

        return row;

    }


    // =====================================
    // 11. LOAD SAVED DONATIONS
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

        console.warn(
            "Could not load saved KindLink donations.",
            error
        );

    }


    // =====================================
    // 12. CATEGORY FILTERS
    // =====================================

    const filterButtons = document.querySelectorAll(".filter-btn");

    const searchInput = document.getElementById("searchFood");

    let selectedCategory = "All";


    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            selectedCategory = button.dataset.filter;

            applyFilters();

        });

    });


    // =====================================
    // 13. SEARCH
    // =====================================

    searchInput.addEventListener("input", () => {

        applyFilters();

    });


    // =====================================
    // 14. APPLY FILTERS AND SEARCH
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

            const matchesCategory =
                selectedCategory === "All" ||
                category === selectedCategory;

            const matchesSearch =
                cardText.includes(searchTerm);

            const shouldShow =
                matchesCategory && matchesSearch;

            card.style.display = shouldShow ? "" : "none";

            if (shouldShow) {
                visibleCount++;
            }

        });


        // EMPTY MESSAGE

        let emptyMessage = document.querySelector(".empty-message");

        if (visibleCount === 0) {

            if (!emptyMessage) {

                emptyMessage = document.createElement("p");

                emptyMessage.className = "empty-message";

                emptyMessage.textContent =
                    "No donations found. Try another search or category.";

                document
                    .getElementById("foodGrid")
                    .appendChild(emptyMessage);

            }

        } else if (emptyMessage) {

            emptyMessage.remove();

        }

    }

});