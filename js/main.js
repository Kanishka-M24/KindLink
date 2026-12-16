
document.addEventListener("DOMContentLoaded", () => {

    // NAVBAR SCROLL EFFECT

    const navbar = document.getElementById("navbar");

    window.addEventListener("scroll", () => {

        navbar.classList.toggle(
            "scrolled",
            window.scrollY > 40
        );

    });


    // SCROLL REVEAL ANIMATION

    const revealTargets = document.querySelectorAll(
        ".intro-heading, .intro-side, .feature-image, .feature-content, .closing-content"
    );

    revealTargets.forEach(element => {
        element.classList.add("reveal");
    });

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
            threshold: 0.15
        }
    );

    revealTargets.forEach(element => {
        revealObserver.observe(element);
    });


    // SMOOTH ANCHOR NAVIGATION

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const target = document.querySelector(
                link.getAttribute("href")
            );

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        });

    });


    // SUBTLE HERO PARALLAX

    const hero = document.querySelector(".hero");
    const heroImage = document.querySelector(".hero-background img");

    if (hero && heroImage && window.matchMedia("(hover: hover)").matches) {

        hero.addEventListener("mousemove", event => {

            const rect = hero.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            heroImage.style.transform =
                `scale(1.08) translate(${x * -12}px, ${y * -12}px)`;

        });

        hero.addEventListener("mouseleave", () => {

            heroImage.style.transform = "";

        });

    }

});
