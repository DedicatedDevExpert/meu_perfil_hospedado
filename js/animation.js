document.addEventListener("DOMContentLoaded", function() {
    const texts = [
        "Analista de Dados",
        "Cientista de Dados",
        "Desenvolvedor"
    ];

    const textEl = document.getElementById("text");
    if (!textEl) {
        console.error("Element with ID 'text' not found for animation.");
        return;
    }

    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const typeSpeed = 180;
    const deleteSpeed = 130;
    const delayBetweenWords = 2000;

    function animate() {
        const currentText = texts[textIndex];

        if (isDeleting) {
            // Deleting
            textEl.textContent = currentText.substring(0, charIndex - 1);
            charIndex--;

            if (charIndex === 0) {
                isDeleting = false;
                textIndex = (textIndex + 1) % texts.length;
                setTimeout(animate, typeSpeed);
            } else {
                setTimeout(animate, deleteSpeed);
            }
        } else {
            // Typing
            textEl.textContent = currentText.substring(0, charIndex + 1);
            charIndex++;

            if (charIndex === currentText.length) {
                isDeleting = true;
                setTimeout(animate, delayBetweenWords);
            } else {
                setTimeout(animate, typeSpeed);
            }
        }
    }

    // Start the animation
    setTimeout(animate, typeSpeed);
});
