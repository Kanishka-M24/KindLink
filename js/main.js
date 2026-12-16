
/* =====================================
   KINDLINK - MAIN JAVASCRIPT
===================================== */

// Wait until HTML is fully loaded
document.addEventListener("DOMContentLoaded", () => {

    // Smooth scrolling for internal navigation
    const internalLinks = document.querySelectorAll('a[href^="#"]');

    internalLinks.forEach(link => {

        link.addEventListener("click", function (event) {

            const targetId = this.getAttribute("href");

            if (targetId === "#") return;

            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                event.preventDefault();

                targetSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        });

    });


    // Reveal sections while scrolling
    const revealElements = document.querySelectorAll(
        ".section-heading, .service-card, .about-content"
    );

    const revealObserver = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.15
    });

    revealElements.forEach(element => {
        element.classList.add("reveal");
        revealObserver.observe(element);
    });


    // Navbar shadow on scroll
    const navbar = document.querySelector(".navbar");

    window.addEventListener("scroll", () => {

        if (window.scrollY > 30) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }

    });

});

/* JAVASCRIPT ANIMATION */

.reveal {
    opacity: 0;
    transform: translateY(30px);
    transition: opacity 0.7s ease, transform 0.7s ease;
}

.reveal.visible {
    opacity: 1;
    transform: translateY(0);
}

.navbar {
    transition: box-shadow 0.3s ease;
}

.navbar.scrolled {
    box-shadow: 0 5px 25px rgba(22, 76, 59, 0.08);
}

/* ==========================================
   KINDLINK - MAIN PAGE INTERACTIONS
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // SCROLL REVEAL ELEMENTS

    const revealElements = [
        {
            selector: ".section-heading",
            className: "reveal"
        },
        {
            selector: ".service-card:first-child",
            className: "reveal-left"
        },
        {
            selector: ".service-card:last-child",
            className: "reveal-right"
        },
        {
            selector: ".about-content",
            className: "reveal-scale"
        },
        {
            selector: ".footer",
            className: "reveal"
        }
    ];

    revealElements.forEach(item => {
        document.querySelectorAll(item.selector).forEach(element => {
            element.classList.add(item.className);
        });
    });

    // INTERSECTION OBSERVER

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px"
    });

    document.querySelectorAll(
        ".reveal, .reveal-left, .reveal-right, .reveal-scale"
    ).forEach(element => {
        observer.observe(element);
    });

});
