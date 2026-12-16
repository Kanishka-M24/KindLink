
document.addEventListener("DOMContentLoaded", function () {

    // =========================================
    // 1. MOBILE NAVIGATION
    // =========================================

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.querySelector(".fs-nav-links");

    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", function () {

            const isOpen = navLinks.classList.toggle("fs-menu-open");

            menuToggle.setAttribute("aria-expanded", isOpen);

        });

        // Close menu after selecting a link

        navLinks.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", function () {

                navLinks.classList.remove("fs-menu-open");
                menuToggle.setAttribute("aria-expanded", "false");

            });

        });

    }


    // =========================================
    // 2. NAVBAR SCROLL EFFECT
    // =========================================

    const navbar = document.querySelector(".fs-navbar");

    function updateNavbar() {

        if (!navbar) return;

        if (window.scrollY > 30) {
            navbar.classList.add("fs-scrolled");
        } else {
            navbar.classList.remove("fs-scrolled");
        }

    }

    window.addEventListener("scroll", updateNavbar, { passive: true });

    updateNavbar();


    // =========================================
    // 3. SCROLL REVEAL ANIMATIONS
    // =========================================

    const revealElements = document.querySelectorAll(".fs-reveal");

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {

        revealElements.forEach(element => {
            element.classList.add("fs-visible");
        });

    } else {

        const revealObserver = new IntersectionObserver(
            function (entries, observer) {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("fs-visible");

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

    }


    // =========================================
    // 4. SMOOTH INTERNAL NAVIGATION
    // =========================================

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", function (event) {

            const targetId = this.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                    block: "start"
                });

            }

        });

    });

});
