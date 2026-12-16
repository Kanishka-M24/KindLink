
document.addEventListener("DOMContentLoaded", () => {

    const loader = document.getElementById("pageLoader");
    const navbar = document.getElementById("navbar");
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const backToTop = document.getElementById("backToTop");

    // PAGE LOADER
    window.addEventListener("load", () => {
        setTimeout(() => {
            loader?.classList.add("loaded");
        }, 500);
    });

    // FALLBACK: hide loader if page load event has already happened
    if (document.readyState === "complete") {
        loader?.classList.add("loaded");
    }

    // MOBILE NAVIGATION
    function closeMenu() {
        menuToggle?.classList.remove("active");
        navLinks?.classList.remove("open");
        document.body.classList.remove("menu-open");
        menuToggle?.setAttribute("aria-expanded", "false");
    }

    menuToggle?.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");

        menuToggle.classList.toggle("active", isOpen);
        document.body.classList.toggle("menu-open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 850) {
            closeMenu();
        }
    });

    // NAVBAR SCROLL EFFECT
    function handleScroll() {
        const scrollPosition = window.scrollY;

        navbar?.classList.toggle("scrolled", scrollPosition > 40);
        backToTop?.classList.toggle("visible", scrollPosition > 450);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    // BACK TO TOP
    backToTop?.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    // SCROLL REVEAL ANIMATION
    const revealElements = document.querySelectorAll(".reveal");

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach(element => {
            element.classList.add("active");
        });
    } else {
        const observer = new IntersectionObserver((entries, observerInstance) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    observerInstance.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -35px 0px"
        });

        revealElements.forEach(element => {
            observer.observe(element);
        });
    }

    // ACTIVE NAV LINK BASED ON SCROLL POSITION
    const sections = document.querySelectorAll("main section[id]");
    const homeLink = document.querySelector('.nav-link[href="#home"]');

    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                document.querySelectorAll(".nav-link").forEach(link => {
                    link.classList.remove("active");
                });

                const activeLink = document.querySelector(
                    `.nav-link[href="#${entry.target.id}"]`
                );

                activeLink?.classList.add("active");

                if (entry.target.id === "home") {
                    homeLink?.classList.add("active");
                }
            }
        });
    }, {
        threshold: 0.25
    });

    sections.forEach(section => {
        sectionObserver.observe(section);
    });

    // CURRENT YEAR
    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // IMAGE FALLBACK
    document.querySelectorAll("img").forEach(image => {
        image.addEventListener("error", () => {
            image.style.backgroundColor = "#E8EDEF";
            image.style.objectFit = "contain";
            image.alt = "Image unavailable";
        });
    });

});
