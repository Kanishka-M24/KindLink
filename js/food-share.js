
document.addEventListener("DOMContentLoaded", async () => {

    // =========================================
    // 1. SCROLL REVEAL
    // =========================================

    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealElements.forEach(element => observer.observe(element));
    } else {
        revealElements.forEach(element => element.classList.add("visible"));
    }


    // =========================================
    // 2. FORM ELEMENTS
    // =========================================

    const donationForm = document.getElementById("donationForm");
    const formMessage = document.getElementById("formMessage");
    const donorNameInput = document.getElementById("donorName");

    const preparedDate = document.getElementById("preparedDate");
    const expiryTime = document.getElementById("expiryTime");

    const foodImageInput = document.getElementById("foodImage");
    const foodImagePreview = document.getElementById("foodImagePreview");
    const previewImage = document.getElementById("previewImage");

    const foodGrid = document.getElementById("foodGrid");

    const MAX_IMAGE_SIZE = 1.5 * 1024 * 1024;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    let currentUser = null;
    let currentProfile = null;


    // =========================================
    // 3. MESSAGE FUNCTION
    // =========================================

    function showMessage(message, type = "error") {
        formMessage.textContent = message;
        formMessage.style.color =
            type === "success" ? "#58714e" : "#a34b3c";
    }


    // =========================================
    // 4. DATE LIMITS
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
    // 5. CHECK SUPABASE LOGIN
    // =========================================

    try {
        const { data, error } =
            await supabaseClient.auth.getUser();

        if (error) throw error;

        currentUser = data.user;

        if (!currentUser) {
            donorNameInput.value = "";
            donorNameInput.placeholder = "Please login first";
        } else {
            const { data: profile, error: profileError } =
                await supabaseClient
                    .from("profiles")
                    .select("full_name, role")
                    .eq("id", currentUser.id)
                    .single();

            if (profileError) throw profileError;

            currentProfile = profile;
            donorNameInput.value = profile.full_name || "";
        }

    } catch (error) {
        console.error("User/profile loading:", error);
        showMessage("Unable to load your account. Please log in again.");
    }


    // =========================================
    // 6. FOOD IMAGE PREVIEW
    // =========================================

    foodImageInput.addEventListener("change", () => {
        const file = foodImageInput.files[0];

        if (!file) {
            foodImagePreview.hidden = true;
            previewImage.removeAttribute("src");
            return;
        }

        if (!allowedTypes.includes(file.type)) {
            showMessage("Choose a JPG, PNG or WebP image.");
            foodImageInput.value = "";
            foodImagePreview.hidden = true;
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            showMessage("Image must be smaller than 1.5 MB.");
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
            showMessage("Unable to read this image.");
        };

        reader.readAsDataURL(file);
    });


    // =========================================
    // 7. FORMAT DONATION FOR DISPLAY
    // =========================================

    function formatDonation(row) {
        return {
            id: row.id,
            foodName: row.food_name,
            category: row.category,
            quantity: row.quantity,
            preparedDate: row.prepared_at,
            expiryTime: row.expires_at,
            description: row.description,
            imagePath: row.image_path,
            status: row.status || "available"
        };
    }


    // =========================================
    // 8. CREATE DONATION CARD
    // =========================================

    async function addDonationCard(donation) {

        const card = document.createElement("article");
        card.className = "food-card visible";
        card.dataset.category = donation.category || "Other";
        card.dataset.donationId = donation.id;

        const image = document.createElement("div");
        image.className = "food-card-image";

        if (donation.imagePath) {
            const { data, error } = await supabaseClient.storage
                .from("food-images")
                .createSignedUrl(donation.imagePath, 3600);

            if (!error && data?.signedUrl) {
                const foodPhoto = document.createElement("img");
                foodPhoto.src = data.signedUrl;
                foodPhoto.alt = `${donation.foodName} photo`;
                image.appendChild(foodPhoto);
            }
        }

        if (!image.children.length) {
            const placeholder = document.createElement("div");
            placeholder.style.cssText =
                "height:100%;display:grid;place-items:center;background:#e8dfd1;font-size:45px;";
            placeholder.textContent = "🥗";
            image.appendChild(placeholder);
        }

        const category = document.createElement("span");
        category.className = "category-label";
        category.textContent = donation.category || "Other";
        image.appendChild(category);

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

        const quantityRow = createDetailRow(
            "Quantity",
            donation.quantity
        );

        const collectionRow = createDetailRow(
            "Collect before",
            new Date(donation.expiryTime).toLocaleString()
        );

        const statusRow = createDetailRow(
            "Status",
            donation.status
        );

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
    // 9. DETAIL ROW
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
    // 10. LOAD AVAILABLE COMMUNITY DONATIONS
    // =========================================

    async function loadMyDonations() {

        if (!currentUser) return;

        const { data, error } = await supabaseClient
            .rpc("get_available_food");

        if (error) {
            console.error("Loading food donations:", error);
            showMessage("Could not load available food donations.");
            return;
        }

        // Display newest donations first
        const donations = (data || []).reverse();

        for (const row of donations) {
            await addDonationCard(formatDonation(row));
        }
    }


    // =========================================
    // 11. SUBMIT FOOD DONATION
    // =========================================

    donationForm.addEventListener("submit", async event => {

        event.preventDefault();

        const submitButton =
            donationForm.querySelector('button[type="submit"]');

        if (!currentUser || !currentProfile) {
            showMessage("Please log in before donating food.");

            setTimeout(() => {
                window.location.href = "login.html?mode=login";
            }, 1500);

            return;
        }

        const selectedImage = foodImageInput.files[0];

        if (!selectedImage) {
            showMessage("Please upload a food photo.");
            return;
        }

        if (
            !allowedTypes.includes(selectedImage.type) ||
            selectedImage.size > MAX_IMAGE_SIZE
        ) {
            showMessage("Choose a JPG, PNG or WebP image smaller than 1.5 MB.");
            return;
        }

        const now = new Date();

        const prepared = new Date(
            preparedDate.value + "T00:00:00"
        );

        const collectionDeadline = new Date(expiryTime.value);

        if (!preparedDate.value || prepared > now) {
            showMessage("Enter a valid preparation date.");
            return;
        }

        if (
            !expiryTime.value ||
            Number.isNaN(collectionDeadline.getTime()) ||
            collectionDeadline <= now
        ) {
            showMessage("Choose a future collection deadline.");
            return;
        }

        if (!document.getElementById("foodConfirmation").checked) {
            showMessage("Please confirm the food safety information.");
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Publishing...";

        let uploadedImagePath = null;

        try {

            // UPLOAD IMAGE TO SUPABASE STORAGE

            const extension = selectedImage.type === "image/jpeg"
                ? "jpg"
                : selectedImage.type.split("/")[1];

            uploadedImagePath =
                `${currentUser.id}/${crypto.randomUUID()}.${extension}`;

            const { error: uploadError } =
                await supabaseClient.storage
                    .from("food-images")
                    .upload(uploadedImagePath, selectedImage, {
                        contentType: selectedImage.type,
                        upsert: false
                    });

            if (uploadError) throw uploadError;


            // SAVE DONATION DETAILS IN DATABASE

            const donationData = {
                donor_id: currentUser.id,
                food_name: document.getElementById("foodName").value.trim(),
                category: document.getElementById("foodCategory").value,
                quantity: document.getElementById("quantity").value.trim(),
                prepared_at: prepared.toISOString(),
                expires_at: collectionDeadline.toISOString(),
                pickup_address: document.getElementById("foodAddress").value.trim(),
                description: document.getElementById("foodDescription").value.trim(),
                image_path: uploadedImagePath,
                status: "available"
            };

            const { data, error: insertError } =
                await supabaseClient
                    .from("food_donations")
                    .insert(donationData)
                    .select()
                    .single();

            if (insertError) throw insertError;


            // DISPLAY NEW DONATION

            await addDonationCard(formatDonation(data));

            showMessage(
                "Your food donation has been published successfully!",
                "success"
            );

            donationForm.reset();

            foodImagePreview.hidden = true;
            previewImage.removeAttribute("src");

            donorNameInput.value = currentProfile.full_name || "";

            updateDateLimits();

        } catch (error) {

            console.error("Food donation error:", error);

            // REMOVE IMAGE IF DATABASE SAVE FAILED

            if (uploadedImagePath) {
                const { error: removeError } =
                    await supabaseClient.storage
                        .from("food-images")
                        .remove([uploadedImagePath]);

                if (removeError) {
                    console.error("Image cleanup error:", removeError);
                }
            }

            showMessage(
                error.message || "Unable to publish donation. Please try again."
            );

        } finally {

            submitButton.disabled = false;
            submitButton.innerHTML = 'Publish Food Donation <span>↗</span>';

        }

    });


    // =========================================
    // 12. CATEGORY FILTERS AND SEARCH
    // =========================================

    const filterButtons = document.querySelectorAll(".filter-btn");
    const searchInput = document.getElementById("searchFood");

    let selectedCategory = "All";

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {

            filterButtons.forEach(btn =>
                btn.classList.remove("active")
            );

            button.classList.add("active");
            selectedCategory = button.dataset.filter;

            applyFilters();
        });
    });

    searchInput.addEventListener("input", applyFilters);


    function applyFilters() {

        const cards = document.querySelectorAll(".food-card");
        const searchTerm = searchInput.value.toLowerCase();

        let visibleCount = 0;

        cards.forEach(card => {

            const matchesCategory =
                selectedCategory === "All" ||
                card.dataset.category === selectedCategory;

            const matchesSearch =
                card.textContent.toLowerCase().includes(searchTerm);

            const shouldShow = matchesCategory && matchesSearch;

            card.style.display = shouldShow ? "" : "none";

            if (shouldShow) visibleCount++;
        });

        let emptyMessage =
            document.querySelector(".empty-message");

        if (visibleCount === 0) {

            if (!emptyMessage) {
                emptyMessage = document.createElement("p");
                emptyMessage.className = "empty-message";
                emptyMessage.textContent =
                    "No donations found. Try another search or category.";
                foodGrid.appendChild(emptyMessage);
            }

        } else if (emptyMessage) {
            emptyMessage.remove();
        }
    }


    // =========================================
    // 13. INITIAL LOAD
    // =========================================

    await loadMyDonations();
    applyFilters();

});
