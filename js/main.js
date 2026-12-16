
document.addEventListener("DOMContentLoaded", () => {

    // =================================
    // LOADING SCREEN
    // =================================

    const loader = document.getElementById("loader");

    document.body.classList.add("loading");

    function hideLoader() {
        loader.classList.add("hidden");
        document.body.classList.remove("loading");
    }

    if (document.readyState === "complete") {
        setTimeout(hideLoader, 500);
    } else {
        window.addEventListener("load", () => {
            setTimeout(hideLoader, 500);
        });
    }


    // =================================
    // NAVBAR SCROLL EFFECT
    // =================================

    const navbar = document.getElementById("navbar");
    const backToTop = document.getElementById("backToTop");

    function updateScroll() {

        const scrollPosition = window.scrollY;

        navbar.classList.toggle(
            "scrolled",
            scrollPosition > 40
        );

        backToTop.classList.toggle(
            "show",
            scrollPosition > 400
        );

    }

    window.addEventListener("scroll", updateScroll);

    updateScroll();


    // =================================
    // MOBILE NAVIGATION
    // =================================

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    menuToggle.addEventListener("click", () => {

        menuToggle.classList.toggle("active");

        navLinks.classList.toggle("open");

    });


    // Close menu after clicking a link

    navLinks.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            menuToggle.classList.remove("active");

            navLinks.classList.remove("open");

        });

    });


    // Close menu when clicking outside

    document.addEventListener("click", event => {

        if (!navbar.contains(event.target)) {

            menuToggle.classList.remove("active");

            navLinks.classList.remove("open");

        }

    });


    // =================================
    // BACK TO TOP
    // =================================

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // =================================
    // SCROLL REVEAL ANIMATIONS
    // =================================

    const revealElements = document.querySelectorAll(
        ".reveal, .reveal-image"
    );

    const observer = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.15
        }
    );

    revealElements.forEach(element => {

        observer.observe(element);

    });


    // =================================
    // ACTIVE NAVIGATION
    // =================================

    const sections = document.querySelectorAll(
        "main section[id]"
    );

    const sectionLinks = document.querySelectorAll(
        '.nav-links a[href^="#"]'
    );

    const sectionObserver = new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    sectionLinks.forEach(link => {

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
            threshold: 0.4
        }
    );

    sections.forEach(section => {

        sectionObserver.observe(section);

    });


    // =================================
    // HERO VIDEO FALLBACK
    // =================================

    const heroVideo = document.querySelector(".hero-video");

    if (heroVideo) {

        heroVideo.play().catch(() => {

            console.log(
                "Hero video autoplay was prevented by the browser."
            );

        });

    }

});
