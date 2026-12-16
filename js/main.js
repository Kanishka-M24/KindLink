
/* ==========================================
   KINDLINK - HOMEPAGE INTERACTIONS
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* ======================================
       PAGE LOADER
    ====================================== */

    const pageLoader = document.getElementById("pageLoader");

    function hideLoader() {
        if (pageLoader) {
            pageLoader.classList.add("loaded");
        }
    }

    window.addEventListener("load", hideLoader);

    // Fallback if an image takes too long to load.
    setTimeout(hideLoader, 2500);


    /* ======================================
       NAVBAR SCROLL EFFECT
    ====================================== */

    const navbar = document.getElementById("navbar");
    const backToTop = document.getElementById("backToTop");

    function handleScroll() {

        const scrollPosition = window.scrollY;

        if (navbar) {
            navbar.classList.toggle("scrolled", scrollPosition > 40);
        }

        if (backToTop) {
            backToTop.classList.toggle("show", scrollPosition > 450);
        }

    }

    window.addEventListener("scroll", handleScroll, {
        passive: true
    });

    handleScroll();


    /* ======================================
       MOBILE NAVIGATION
    ====================================== */

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    function closeMenu() {

        if (!menuToggle || !navLinks) return;

        menuToggle.classList.remove("active");
        navLinks.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");

        document.body.classList.remove("menu-open");
    }

    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", () => {

            const isOpen = navLinks.classList.toggle("open");

            menuToggle.classList.toggle("active", isOpen);

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            document.body.classList.toggle("menu-open", isOpen);

        });

        navLinks.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", closeMenu);

        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 650) {
                closeMenu();
            }

        });

    }


    /* ======================================
       SCROLL REVEAL ANIMATIONS
    ====================================== */

    const revealElements = document.querySelectorAll(
        ".reveal, .reveal-left, .reveal-right"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {

        revealElements.forEach(element => {
            element.classList.add("visible");
        });

    } else {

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
                rootMargin: "0px 0px -45px 0px"
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });

    }


    /* ======================================
       BACK TO TOP
    ====================================== */

    if (backToTop) {

        backToTop.addEventListener("click", () => {

            window.scrollTo({
                top: 0,
                behavior: reducedMotion ? "auto" : "smooth"
            });

        });

    }


    /* ======================================
       ACTIVE NAVIGATION LINK
    ====================================== */

    const sections = document.querySelectorAll(
        "#about, #services"
    );

    const pageLinks = document.querySelectorAll(
        ".nav-links a"
    );

    if ("IntersectionObserver" in window) {

        const sectionObserver = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        pageLinks.forEach(link => {
                            link.classList.remove("active");
                        });

                        const activeLink = document.querySelector(
                            `.nav-links a[href="#${entry.target.id}"]`
                        );

                        if (activeLink) {
                            activeLink.classList.add("active");
                        }

                    }

                });

            },
            {
                threshold: 0.35
            }
        );

        sections.forEach(section => {
            sectionObserver.observe(section);
        });

    }


    /* ======================================
       IMAGE LOAD HANDLING
    ====================================== */

    document.querySelectorAll("img").forEach(image => {

        image.addEventListener("error", () => {

            image.classList.add("image-error");

            image.alt = "Image currently unavailable";

        });

    });


    /* ======================================
       FOOTER YEAR
    ====================================== */

    const copyright = document.querySelector(
        ".footer-bottom p:first-child"
    );

    if (copyright) {

        copyright.textContent =
            `© ${new Date().getFullYear()} KindLink. All Rights Reserved.`;

    }

});
