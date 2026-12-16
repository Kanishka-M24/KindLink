
document.addEventListener("DOMContentLoaded", () => {

    // Loading screen
    document.body.classList.add("loading");

    const loader = document.getElementById("loader");

    window.addEventListener("load", () => {
        setTimeout(() => {
            loader.classList.add("hidden");
            document.body.classList.remove("loading");
        }, 650);
    });

    // Navbar scroll
    const navbar = document.getElementById("navbar");
    const backToTop = document.getElementById("backToTop");

    function updateScroll() {
        navbar.classList.toggle("scrolled", window.scrollY > 40);
        backToTop.classList.toggle("show", window.scrollY > 400);
    }

    window.addEventListener("scroll", updateScroll);
    updateScroll();

    // Mobile menu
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

    document.addEventListener("click", event => {
        if (!navbar.contains(event.target)) {
            menuToggle.classList.remove("active");
            navLinks.classList.remove("open");
        }
    });

    // Back to top
    backToTop.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    // Scroll reveal
    const revealElements = document.querySelectorAll(".reveal, .reveal-image");

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                obs.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15
    });

    revealElements.forEach(element => {
        observer.observe(element);
    });

});
