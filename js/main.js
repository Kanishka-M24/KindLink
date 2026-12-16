
document.addEventListener("DOMContentLoaded", () => {

    // Loader
    document.body.classList.add("loading");

    window.addEventListener("load", () => {
        const loader = document.getElementById("loader");

        setTimeout(() => {
            loader.classList.add("hidden");
            document.body.classList.remove("loading");
        }, 700);
    });

    // Navbar scroll effect
    const navbar = document.getElementById("navbar");
    const backToTop = document.getElementById("backToTop");

    function handleScroll() {
        const scrollPosition = window.scrollY;

        navbar.classList.toggle("scrolled", scrollPosition > 40);
        backToTop.classList.toggle("show", scrollPosition > 450);
    }

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    // Mobile navigation
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    menuToggle.addEventListener("click", () => {
        menuToggle.classList.toggle("active");
        navLinks.classList.toggle("open");
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            menuToggle.classList.remove("active");
            navLinks.classList.remove("open");
        });
    });

    // Back to top
    backToTop.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    // Scroll reveal animation
    const revealElements = document.querySelectorAll(".reveal, .reveal-image");

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // Active navigation link
    const sections = document.querySelectorAll("main section[id]");
    const homeLink = document.querySelector('.nav-links a[href="#home"]');
    const navSectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');

    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navSectionLinks.forEach(link => {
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
    }, {
        threshold: 0.4
    });

    sections.forEach(section => {
        sectionObserver.observe(section);
    });

    // Hero image gentle mouse movement on desktop
    const heroVisual = document.querySelector(".hero-visual");
    const heroImage = document.querySelector(".hero-image-frame");

    if (heroVisual && heroImage && window.matchMedia("(pointer: fine)").matches) {
        heroVisual.addEventListener("mousemove", event => {
            const rect = heroVisual.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            heroImage.style.transform =
                `translate(${x * 9}px, ${y * 9}px)`;
        });

        heroVisual.addEventListener("mouseleave", () => {
            heroImage.style.transform = "";
        });
    }

    // Close mobile navigation when clicking outside
    document.addEventListener("click", event => {
        const clickedInsideNavbar = navbar.contains(event.target);

        if (!clickedInsideNavbar) {
            menuToggle.classList.remove("active");
            navLinks.classList.remove("open");
        }
    });

});
