
document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. SCROLL REVEAL ANIMATION
    // =========================================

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


    // =========================================
    // 2. GET LOGGED-IN USER
    // =========================================

    let currentUser = null;

    try {

        currentUser = JSON.parse(
            sessionStorage.getItem("kindlinkCurrentUser")
        );

    } catch (error) {

        currentUser = null;

    }


    const donorNameInput = document.getElementById("donorName");

    const donationForm = document.getElementById("donationForm");

    const formMessage = document.getElementById("formMessage");


    // =========================================
    // 3. AUTO-FILL DONOR INFORMATION
    // =========================================

    if (currentUser) {

        const registeredName =
            currentUser.profile?.name ||
            currentUser.name ||
            "";

        donorNameInput.value = registeredName;

    } else {

        donorNameInput.value = "";

        donorNameInput.placeholder = "Please login first";

    }


    // =========================================
    // 4. FORM ELEMENTS
    // =========================================

    const preparedDate = document.getElementById("preparedDate");

    const expiryTime = document.getElementById("expiryTime");

    const foodImageInput = document.getElementById("foodImage");

    const foodImagePreview = document.getElementById("foodImagePreview");

    const previewImage = document.getElementById("previewImage");

    const MAX_IMAGE_SIZE = 1.5 * 1024 * 1024;


    // =========================================
    // 5. FOOD IMAGE PREVIEW
    // =========================================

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


    // =========================================
    // 6. UPDATE DATE LIMITS
    // =========================================

    function updateDateLimits() {

        const now = new Date();

        const localDateTime = new Date(
            now.getTime() - now.getTimezoneOffset() * 60000
        ).toISOString();

        preparedDate.max = localDateTime.slice(0, 10);

        expiryTime.min = localDateTime.slice(0, 16);

    }

    updateDateLimits();


    // =========================================
    // 7. GET EXISTING DONATIONS
    // =========================================

    function getDonations() {

        try {

            const donations = JSON.parse(
                localStorage.getItem("kindlinkDonations") || "[]"
            );

            return Array.isArray(donations) ? donations : [];

        } catch (error) {

            return [];

        }

    }


    // =========================================
    // 8. SAVE DONATION
    // =========================================

    donationForm.addEventListener("submit", async (event) => {

        event.preventDefault();


        // LOGIN CHECK

        if (!currentUser) {

            showMessage(
                "Please login to your KindLink account before donating food.",
                "error"
            );

            setTimeout(() => {

                window.location.href = "login.html?mode=login";

            }, 1500);

            return;

        }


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


        // GET USER PROFILE

        const profile = currentUser.profile || {};

        const organization = currentUser.organization || null;


        // GET DONATION DETAILS

        const donation = {

            id: Date.now().toString(),

            donorId: currentUser.id,

            donorName:
                profile.name ||
                currentUser.name ||
                "",

            donorEmail:
                profile.email ||
                currentUser.email ||
                "",

            donorPhone:
                profile.phone ||
                currentUser.phone ||
                "",

            donorRole: currentUser.role || "individual",

            organization: organization ? {

                name: organization.name || "",

                registrationNumber:
                    organization.registrationNumber || "",

                type: organization.type || "",

                description: organization.description || "",

                verificationStatus:
                    organization.verificationStatus || "pending"

            } : null,


            // FOOD INFORMATION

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

            status: "available",

            createdAt: new Date().toISOString()

        };


        // =========================================
        // 9. DATE VALIDATION
        // =========================================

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


        // =========================================
        // 10. SAVE IN LOCAL STORAGE
        // =========================================

        const donations = getDonations();

        donations.unshift(donation);


        try {

            localStorage.setItem(
                "kindlinkDonations",
                JSON.stringify(donations)
            );

        } catch (error) {

            showMessage(
                "Unable to save your donation. Your browser storage may be full. Please try a smaller image.",
                "error"
            );

            return;

        }


        // =========================================
        // 11. DISPLAY NEW DONATION
        // =========================================

        addDonationCard(donation);

        showMessage(
            "Your food donation has been published successfully!",
            "success"
        );


        // RESET FORM

        donationForm.reset();

        foodImagePreview.hidden = true;

        previewImage.removeAttribute("src");

        donorNameInput.value =
            currentUser.profile?.name ||
            currentUser.name ||
            "";

        updateDateLimits();

    });


    // =========================================
    // 12. READ UPLOADED IMAGE
    // =========================================

    function readImageAsDataURL(file) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);

            reader.onerror = () => reject(reader.error);

            reader.readAsDataURL(file);

        });

    }


    // =========================================
    // 13. MESSAGE FUNCTION
    // =========================================

    function showMessage(message, type) {

        formMessage.textContent = message;

        if (type === "success") {

            formMessage.style.color = "#58714e";

        } else {

            formMessage.style.color = "#a34b3c";

        }

    }


    // =========================================
    // 14. CREATE FOOD DONATION CARD
    // =========================================

    function addDonationCard(donation) {

        const foodGrid = document.getElementById("foodGrid");

        const card = document.createElement("article");

        card.className = "food-card visible";

        card.dataset.category = donation.category || "Other";


        // IMAGE AREA

        const image = document.createElement("div");

        image.className = "food-card-image";


        if (donation.image) {

            const foodPhoto = document.createElement("img");

            foodPhoto.src = donation.image;

            foodPhoto.alt = `${donation.foodName} photo`;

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


        // CATEGORY LABEL

        const category = document.createElement("span");

        category.className = "category-label";

        category.textContent = donation.category || "Other";

        image.appendChild(category);


        // CARD CONTENT

        const content = document.createElement("div");

        content.className = "food-card-content";


        const label = document.createElement("span");

        label.className = "food-location";

        label.textContent = "COMMUNITY FOOD DONATION";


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


        // DEADLINE

        const collectionRow = createDetailRow(
            "Collect before",
            new Date(donation.expiryTime).toLocaleString()
        );


        // STATUS

        const statusRow = createDetailRow(
            "Status",
            donation.status || "available"
        );


        // VIEW DETAILS BUTTON

        const detailsButton = document.createElement("button");

        detailsButton.type = "button";

        detailsButton.className = "view-details-button";

        detailsButton.textContent = "View Food Details ↗";


        detailsButton.addEventListener("click", () => {

            window.location.href =
                `food-details.html?id=${encodeURIComponent(donation.id)}`;

        });


        content.append(
            label,
            title,
            description,
            quantityRow,
            collectionRow,
            statusRow,
            detailsButton
        );


        card.append(image, content);

        foodGrid.prepend(card);

        applyFilters();

    }


    // =========================================
    // 15. CREATE DETAIL ROW
    // =========================================

    function createDetailRow(labelText, valueText) {

        const row = document.createElement("div");

        row.className = "food-details";


        const label = document.createElement("span");

        label.textContent = labelText;


        const value = document.createElement("strong");

        value.textContent = valueText || "Not provided";


        row.append(label, value);

        return row;

    }


    // =========================================
    // 16. LOAD SAVED DONATIONS
    // =========================================

    const savedDonations = getDonations();

    savedDonations.forEach(donation => {

        if (
            donation &&
            donation.id &&
            donation.foodName &&
            donation.category &&
            donation.quantity &&
            donation.expiryTime &&
            new Date(donation.expiryTime) > new Date() &&
            (donation.status || "available") === "available"
        ) {

            addDonationCard(donation);

        }

    });


    // =========================================
    // 17. CATEGORY FILTERS
    // =========================================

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


    // =========================================
    // 18. SEARCH
    // =========================================

    searchInput.addEventListener("input", () => {

        applyFilters();

    });


    // =========================================
    // 19. APPLY FILTERS AND SEARCH
    // =========================================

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


    // =========================================
    // 20. INITIAL DISPLAY
    // =========================================

    applyFilters();

});
