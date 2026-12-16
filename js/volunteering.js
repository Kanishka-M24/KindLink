
document.addEventListener("DOMContentLoaded", () => {

    // SCROLL REVEAL
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll(".reveal").forEach(element => {
        revealObserver.observe(element);
    });

    // ANIMATED COUNTERS
    const counters = document.querySelectorAll(".counter");

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const counter = entry.target;
            const target = Number(counter.dataset.target);
            const duration = 1500;
            const start = performance.now();

            function updateCounter(now) {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                counter.textContent = Math.floor(target * eased).toLocaleString();

                if (progress < 1) requestAnimationFrame(updateCounter);
            }

            requestAnimationFrame(updateCounter);
            counterObserver.unobserve(counter);
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => counterObserver.observe(counter));

    // FILTER AND SEARCH
    const filterButtons = document.querySelectorAll(".filter-btn");
    const searchInput = document.getElementById("searchInput");
    const cards = document.querySelectorAll(".opportunity-card");
    const noResults = document.getElementById("noResults");

    let activeCategory = "all";

    function filterCards() {
        const search = searchInput.value.trim().toLowerCase();
        let visibleCount = 0;

        cards.forEach(card => {
            const category = card.dataset.category;
            const text = card.textContent.toLowerCase();
            const categoryMatch = activeCategory === "all" || category === activeCategory;
            const searchMatch = text.includes(search);
            const show = categoryMatch && searchMatch;

            card.style.display = show ? "" : "none";
            if (show) visibleCount++;
        });

        noResults.style.display = visibleCount ? "none" : "block";
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");
            activeCategory = button.dataset.category;
            filterCards();
        });
    });

    searchInput.addEventListener("input", filterCards);

    // REGISTRATION MODAL
    const modal = document.getElementById("registrationModal");
    const closeModal = document.getElementById("closeModal");
    const form = document.getElementById("volunteerForm");
    const opportunityName = document.getElementById("opportunityName");
    const selectedOpportunity = document.getElementById("selectedOpportunity");
    const formMessage = document.getElementById("formMessage");

    function openRegistration(title) {
        form.reset();
        formMessage.textContent = "";
        opportunityName.value = title;
        selectedOpportunity.textContent = "You're registering for: " + title;
        modal.classList.add("show");
        document.body.style.overflow = "hidden";
        document.getElementById("volunteerName").focus();
    }

    function closeRegistration() {
        modal.classList.remove("show");
        document.body.style.overflow = "";
    }

    document.querySelectorAll(".register-btn").forEach(button => {
        button.addEventListener("click", () => {
            openRegistration(button.dataset.title);
        });
    });

    closeModal.addEventListener("click", closeRegistration);

    modal.addEventListener("click", event => {
        if (event.target === modal) closeRegistration();
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && modal.classList.contains("show")) {
            closeRegistration();
        }
    });

    // SAVE REGISTRATIONS
    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!form.reportValidity()) return;

        const registration = {
            id: Date.now(),
            opportunity: opportunityName.value,
            name: document.getElementById("volunteerName").value.trim(),
            email: document.getElementById("volunteerEmail").value.trim(),
            phone: document.getElementById("volunteerPhone").value.trim(),
            message: document.getElementById("volunteerMessage").value.trim(),
            registeredAt: new Date().toISOString()
        };

        if (!registration.name || !registration.email || !registration.phone) {
            formMessage.textContent = "Please complete all required fields.";
            return;
        }

        try {
            const saved = JSON.parse(localStorage.getItem("kindlinkVolunteerRegistrations") || "[]");

            if (!Array.isArray(saved)) throw new Error("Invalid saved data");

            saved.push(registration);
            localStorage.setItem("kindlinkVolunteerRegistrations", JSON.stringify(saved));

            formMessage.textContent = "Registration saved successfully! Thank you for volunteering. 💛";
            formMessage.style.color = "#a9e6bd";

            form.reset();

            setTimeout(closeRegistration, 1800);

        } catch (error) {
            formMessage.textContent = "Unable to save your registration in this browser.";
            formMessage.style.color = "#ff9d62";
        }
    });

});
