
document.addEventListener("DOMContentLoaded", async () => {

    /* =================================
       NAVBAR SCROLL EFFECT
    ================================= */

    const navbar = document.getElementById("navbar");

    function updateNavbar() {
        if (navbar) {
            navbar.classList.toggle("scrolled", window.scrollY > 40);
        }
    }

    window.addEventListener("scroll", updateNavbar);
    updateNavbar();


    /* =================================
       PROFILE BUTTON & SUPABASE LOGIN
    ================================= */

    const profileButton = document.getElementById("profileButton");
    const joinButton = document.getElementById("joinButton");

    function updateAuthLinks(isLoggedIn) {

        if (isLoggedIn) {

            if (joinButton) {
                joinButton.textContent = "My Account";
                joinButton.href = "html/profile.html";
            }

            if (profileButton) {
                profileButton.href = "html/profile.html";
                profileButton.style.display = "flex";
            }

        } else {

            if (joinButton) {
                joinButton.textContent = "Join Us";
                joinButton.href = "html/login.html";
            }

            if (profileButton) {
                profileButton.href = "html/login.html?next=profile.html";
                profileButton.style.display = "flex";
            }
        }
    }

    // Check the existing Supabase session
    try {

        if (typeof supabaseClient === "undefined") {
            throw new Error("Supabase client is not loaded.");
        }

        const {
            data: { session },
            error
        } = await supabaseClient.auth.getSession();

        if (error) throw error;

        updateAuthLinks(!!session);

    } catch (error) {

        console.error("Authentication check failed:", error);
        updateAuthLinks(false);
    }


    /* =================================
       CINEMATIC HERO SLIDESHOW
    ================================= */

    const slides = document.querySelectorAll(".hero-slide");
    const dots = document.querySelectorAll(".hero-dot");
    const counter = document.getElementById("currentSlide");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let currentIndex = 0;
    let slideTimer = null;

    function showSlide(index) {

        if (!slides.length) return;

        slides.forEach((slide, i) => {
            slide.classList.toggle("active", i === index);
        });

        dots.forEach((dot, i) => {
            dot.classList.toggle("active", i === index);
        });

        currentIndex = index;

        if (counter) {
            counter.textContent = String(index + 1).padStart(2, "0");
        }
    }

    function nextSlide() {
        const nextIndex = (currentIndex + 1) % slides.length;
        showSlide(nextIndex);
    }

    function startSlideshow() {

        clearInterval(slideTimer);

        if (!reducedMotion && slides.length > 1) {
            slideTimer = setInterval(nextSlide, 7000);
        }
    }

    dots.forEach((dot, index) => {

        dot.addEventListener("click", () => {
            showSlide(index);
            startSlideshow();
        });

    });

    if (slides.length) {
        showSlide(0);
        startSlideshow();
    }

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {
            clearInterval(slideTimer);
        } else {
            startSlideshow();
        }

    });


    /* =================================
       SCROLL REVEAL ANIMATION
    ================================= */

    const revealTargets = document.querySelectorAll(
        ".feature-image, .feature-content"
    );

    revealTargets.forEach(element => {
        element.classList.add("reveal");
    });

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
            { threshold: 0.15 }
        );

        revealTargets.forEach(element => {
            revealObserver.observe(element);
        });

    } else {

        revealTargets.forEach(element => {
            element.classList.add("visible");
        });

    }


    /* =================================
       SMOOTH SECTION NAVIGATION
    ================================= */

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");
            const target = document.querySelector(targetId);

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: reducedMotion ? "auto" : "smooth",
                    block: "start"
                });

            }

        });

    });


    /* =================================
       SUBTLE HERO PARALLAX
    ================================= */

    const hero = document.querySelector(".hero");

    if (
        hero &&
        !reducedMotion &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {

        hero.addEventListener("mousemove", event => {

            const activeImage = document.querySelector(
                ".hero-slide.active img"
            );

            if (!activeImage) return;

            const rect = hero.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            activeImage.style.translate =
                `${x * -10}px ${y * -10}px`;

        });

        hero.addEventListener("mouseleave", () => {

            slides.forEach(slide => {

                const image = slide.querySelector("img");

                if (image) {
                    image.style.translate = "";
                }

            });

        });

    }

});
