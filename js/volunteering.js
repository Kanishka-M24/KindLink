
document.addEventListener("DOMContentLoaded", () => {

    const hero = document.querySelector(".hero");
    const imageContainer = document.getElementById("heroImageContainer");
    const particlesContainer = document.getElementById("particles");

    // CREATE FLOATING PARTICLES
    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!prefersReducedMotion) {
        for (let i = 0; i < 35; i++) {
            const particle = document.createElement("span");

            particle.className = "particle";

            particle.style.left = Math.random() * 100 + "%";
            particle.style.animationDuration =
                (7 + Math.random() * 10) + "s";

            particle.style.animationDelay =
                (Math.random() * 10) + "s";

            particle.style.opacity = Math.random() * 0.7 + 0.2;

            const size = 2 + Math.random() * 4;

            particle.style.width = size + "px";
            particle.style.height = size + "px";

            particlesContainer.appendChild(particle);
        }
    }

    // MOUSE PARALLAX EFFECT
    if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {

        hero.addEventListener("mousemove", (event) => {

            const rect = hero.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            imageContainer.style.transform = `
                rotateY(${x * 8}deg)
                rotateX(${-y * 8}deg)
                translateY(${y * -8}px)
            `;

        });

        hero.addEventListener("mouseleave", () => {
            imageContainer.style.transform =
                "rotateY(0deg) rotateX(0deg) translateY(0)";
        });
    }

    // SPARKLE ON MOUSE MOVEMENT
    let lastSpark = 0;

    hero.addEventListener("mousemove", (event) => {

        if (prefersReducedMotion) return;

        const now = Date.now();

        if (now - lastSpark < 90) return;

        lastSpark = now;

        const sparkle = document.createElement("span");

        sparkle.textContent = "✦";
        sparkle.style.position = "absolute";
        sparkle.style.left = event.pageX + "px";
        sparkle.style.top = event.pageY + "px";
        sparkle.style.color = "#ffad75";
        sparkle.style.fontSize = "12px";
        sparkle.style.pointerEvents = "none";
        sparkle.style.zIndex = "20";
        sparkle.style.textShadow = "0 0 12px #ffad75";
        sparkle.style.animation = "sparkleDisappear .8s ease forwards";

        document.body.appendChild(sparkle);

        setTimeout(() => sparkle.remove(), 800);
    });

    // ADD SPARKLE ANIMATION
    const style = document.createElement("style");

    style.textContent = `
        @keyframes sparkleDisappear {
            0% {
                opacity: 1;
                transform: scale(.5) rotate(0deg);
            }
            100% {
                opacity: 0;
                transform: scale(2) rotate(100deg) translateY(-25px);
            }
        }
    `;

    document.head.appendChild(style);

});
