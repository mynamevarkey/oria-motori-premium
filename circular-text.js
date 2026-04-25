document.addEventListener('DOMContentLoaded', () => {
    const textElements = document.querySelectorAll('.circular-text-logo');

    textElements.forEach(el => {
        const text = el.getAttribute('data-text') || "PREMIUM*COMPONENTS* ";
        const letters = Array.from(text);

        el.innerHTML = '';

        letters.forEach((letter, i) => {
            const span = document.createElement('span');
            span.innerText = letter;

            const angle = (360 / letters.length) * i;
            span.style.transform = `rotate(${angle}deg)`;

            el.appendChild(span);
        });
    });
});
