
document.addEventListener("DOMContentLoaded", () => {

    // =================================
    // SCROLL REVEAL ANIMATION
    // =================================

    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver((entries) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }

            });

        }, {
            threshold: 0.12
        });

        revealElements.forEach(element => {
            observer.observe(element);
        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("visible");
        });

    }


    // =================================
    // DATE VALIDATION
    // =================================

    const donationForm = document.getElementById("donationForm");
    const formMessage = document.getElementById("formMessage");

    const preparedDate = document.getElementById("preparedDate");
    const expiryTime = document.getElementById("expiryTime");
    const foodImageInput = document.getElementById("foodImage");
    const foodImagePreview = document.getElementById("foodImagePreview");
    const previewImage = document.getElementById("previewImage");

    const MAX_IMAGE_SIZE = 1.5 * 1024 * 1024; // 1.5 MB


    // =================================
    // FOOD IMAGE PREVIEW
    // =================================

    foodImageInput.addEventListener("change", () => {

        const file = foodImageInput.files[0];

        if (!file) {
            foodImagePreview.hidden = true;
            previewImage.removeAttribute("src");
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {

            showMessage(
                "Please choose a JPG, PNG or WebP image.",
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
        };

        reader.onerror = () => {
            showMessage(
                "Could not read this image. Please try another.",
                "error"
            );
        };

        reader.readAsDataURL(file);

    });


    // =================================
    // UPDATE DATE LIMITS
    // =================================

    function updateDateLimits() {

        const now = new Date();

        const localDateTime = new Date(
            now.getTime() - now.getTimezoneOffset() * 60000
        ).toISOString();

        preparedDate.max = localDateTime.slice(0, 10);
        expiryTime.min = localDateTime.slice(0, 16);

    }

    updateDateLimits();


    // =================================
    // FOOD DONATION FORM
    // =================================

    donationForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const selectedImage = foodImageInput.files[0];

        if (!selectedImage) {

            showMessage(
                "Please upload a food photo.",
                "error"
            );

            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (
            !allowedTypes.includes(selectedImage.type) ||
            selectedImage.size > MAX_IMAGE_SIZE
        ) {

            showMessage(
                "Please choose a valid JPG, PNG or WebP image smaller than 1.5 MB.",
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


        // COLLECT DONATION DETAILS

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


        // =================================
        // VALIDATE DATES
        // =================================

        const now = new Date();

        const prepared = new Date(
            donation.preparedDate + "T00:00:00"
        );

        const collectionDeadline = new Date(
            donation.expiryTime
        );


        if (prepared > now) {

            showMessage(
                "Preparation date cannot be in the future.",
                "error"
            );

            return;

        }


        if (collectionDeadline <= now) {

            showMessage(
                "Please choose a future collection deadline.",
                "error"
            );

            return;

        }


        // =================================
        // GET EXISTING DONATIONS
        // =================================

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


        // =================================
        // SAVE DONATION
        // =================================

        donations.unshift(donation);

        try {

            localStorage.setItem(
                "kindlinkDonations",
                JSON.stringify(donations)
            );

        } catch (error) {

            showMessage(
                "Unable to save your donation. Please try again.",
                "error"
            );

            return;

        }


        // =================================
        // DISPLAY NEW DONATION
        // =================================

        addDonationCard(donation);

        showMessage(
            "Your donation has been saved in this browser successfully!",
            "success"
        );


        // RESET FORM

        donationForm.reset();

        foodImagePreview.hidden = true;
        previewImage.removeAttribute("src");

        updateDateLimits();

    });


    // =================================
    // READ UPLOADED IMAGE
    // =================================

    function readImageAsDataURL(file) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);

            reader.onerror = () => reject(reader.error);

            reader.readAsDataURL(file);

        });

    }


    // =================================
    // MESSAGE FUNCTION
    // =================================

    function showMessage(message, type) {

        formMessage.textContent = message;

        if (type === "success") {

            formMessage.style.color = "#58714e";

        } else {

            formMessage.style.color = "#a34b3c";

        }

    }


    // =================================
    // CREATE DONATION CARD
    // =================================

    function addDonationCard(donation) {

        const foodGrid = document.getElementById("foodGrid");

        const card = document.createElement("article");

        card.className = "food-card visible";

        card.dataset.category = donation.category;


        // IMAGE AREA

        const image = document.createElement("div");

        image.className = "food-card-image";

        if (donation.image) {

            const foodPhoto = document.createElement("img");

            foodPhoto.src = donation.image;

            foodPhoto.alt = donation.foodName
                ? `${donation.foodName} photo`
                : "Donated food";

            image.appendChild(foodPhoto);

        } else {

            const placeholder = document.createElement("div");

            placeholder.style.cssText = `
                height: 100%;
                display: grid;
                place-items: center;
                background: #e8dfd1;
                font-size: 45px;
            `;

            placeholder.textContent = "🥗";

            image.appendChild(placeholder);

        }


        const category = document.createElement("span");

        category.className = "category-label";

        category.textContent = donation.category;

        image.appendChild(category);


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


        // QUANTITY

        const quantityRow = createDetailRow(
            "Quantity",
            donation.quantity
        );


        // COLLECTION DEADLINE

        const collectionRow = createDetailRow(
            "Collect before",
            new Date(donation.expiryTime).toLocaleString()
        );


        // PICKUP ADDRESS

        const addressRow = createDetailRow(
            "Pickup",
            donation.address
        );


        // DONOR NAME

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


        card.append(image, content);

        foodGrid.prepend(card);

        applyFilters();

    }


    // =================================
    // CREATE DETAIL ROW
    // =================================

    function createDetailRow(labelText, valueText) {

        const row = document.createElement("div");

        row.className = "food-details";


        const label = document.createElement("span");

        label.textContent = labelText;


        const value = document.createElement("strong");

        value.textContent = valueText;


        row.append(label, value);

        return row;

    }


    // =================================
    // LOAD SAVED DONATIONS
    // =================================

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
            "Could not load saved KindLink donations."
        );

    }


    // =================================
    // CATEGORY FILTERS
    // =================================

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


    // =================================
    // SEARCH
    // =================================

    searchInput.addEventListener("input", () => {

        applyFilters();

    });


    // =================================
    // APPLY FILTERS AND SEARCH
    // =================================

    function applyFilters() {

        const cards = document.querySelectorAll(".food-card");

        const searchTerm = searchInput.value.toLowerCase();

        let visibleCount = 0;


        cards.forEach(card => {

            const category = card.dataset.category;

            const text = card.textContent.toLowerCase();


            const matchesCategory =
                selectedCategory === "All" ||
                category === selectedCategory;


            const matchesSearch =
                text.includes(searchTerm);


            const shouldShow =
                matchesCategory && matchesSearch;


            card.style.display = shouldShow ? "" : "none";


            if (shouldShow) {
                visibleCount++;
            }

        });


        // EMPTY SEARCH MESSAGE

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


    // =================================
    // SHOW INITIAL EMPTY STATE
    // =================================

    applyFilters();

});
