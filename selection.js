const demoItems = [
    { link: 'ferrari.html', text: 'Ferrari', image: 'ferrari.png' },
    { link: 'lambo.html', text: 'Lambo', image: 'lambo.png' },
    { link: 'porsche.html', text: 'Porsche', image: 'porsche.png' },
    { link: 'bmw.html', text: 'BMW', image: 'bmw.png' }
];

const userName = localStorage.getItem('userName') || 'User';
const authAction = localStorage.getItem('authAction') || 'login';

// Initialize the menu immediately since the welcome screen now handles the greeting
const menuWrap = document.getElementById('menu-wrap');
if (menuWrap) {
    menuWrap.style.opacity = 1;
    menuWrap.style.pointerEvents = 'auto';
}

const menuContainer = document.getElementById('flowing-menu');
const speed = 15;

const distMetric = (x, y, x2, y2) => {
    const xDiff = x - x2;
    const yDiff = y - y2;
    return xDiff * xDiff + yDiff * yDiff;
};

const findClosestEdge = (mouseX, mouseY, width, height) => {
    const topEdgeDist = distMetric(mouseX, mouseY, width / 2, 0);
    const bottomEdgeDist = distMetric(mouseX, mouseY, width / 2, height);
    return topEdgeDist < bottomEdgeDist ? 'top' : 'bottom';
};

demoItems.forEach((item) => {
    const itemEl = document.createElement('div');
    itemEl.className = 'menu__item';

    itemEl.innerHTML = `
        <a class="menu__item-link" href="${item.link}">${item.text}</a>
        <div class="marquee">
            <div class="marquee__inner-wrap">
                <div class="marquee__inner" aria-hidden="true">
                </div>
            </div>
        </div>
    `;

    menuContainer.appendChild(itemEl);

    const linkEl = itemEl.querySelector('.menu__item-link');
    const marquee = itemEl.querySelector('.marquee');
    const marqueeInner = itemEl.querySelector('.marquee__inner');

    const createPart = () => {
        const part = document.createElement('div');
        part.className = 'marquee__part';
        part.innerHTML = `
            <span>${item.text}</span>
            <div class="marquee__img" style="background-image: url(${item.image})"></div>
        `;
        return part;
    };

    let animation;
    let repetitions = 4;

    const setupMarquee = () => {
        marqueeInner.innerHTML = '';
        const tempPart = createPart();
        marqueeInner.appendChild(tempPart);

        // Allow dom to render to get widths
        requestAnimationFrame(() => {
            const contentWidth = tempPart.offsetWidth;
            const viewportWidth = window.innerWidth;
            if (contentWidth > 0) {
                repetitions = Math.max(4, Math.ceil(viewportWidth / contentWidth) + 2);
            }

            marqueeInner.innerHTML = '';
            for (let i = 0; i < repetitions; i++) {
                marqueeInner.appendChild(createPart());
            }

            if (animation) animation.kill();

            // Needs to be re-measured after rendering parts
            requestAnimationFrame(() => {
                const parts = marqueeInner.querySelectorAll('.marquee__part');
                const finalContentWidth = parts[0].offsetWidth;
                if (finalContentWidth > 0) {
                    animation = gsap.to(marqueeInner, {
                        x: -finalContentWidth,
                        duration: speed,
                        ease: 'none',
                        repeat: -1
                    });
                }
            });
        });
    };

    setupMarquee();
    window.addEventListener('resize', setupMarquee);

    const handleMouseEnter = (ev) => {
        const bgEl = document.getElementById('dynamic-bg');
        if (bgEl) {
            bgEl.style.backgroundImage = `url(${item.image})`;
            bgEl.style.opacity = '1';
        }

        const rect = itemEl.getBoundingClientRect();
        const x = ev.clientX - rect.left;
        const y = ev.clientY - rect.top;
        const edge = findClosestEdge(x, y, rect.width, rect.height);

        gsap.timeline({ defaults: { duration: 0.6, ease: 'expo' } })
            .set(marquee, { y: edge === 'top' ? '-101%' : '101%' }, 0)
            .set(marqueeInner, { y: edge === 'top' ? '101%' : '-101%' }, 0)
            .to([marquee, marqueeInner], { y: '0%' }, 0);
    };

    const handleMouseLeave = (ev) => {
        const bgEl = document.getElementById('dynamic-bg');
        if (bgEl) {
            bgEl.style.opacity = '0';
        }

        const rect = itemEl.getBoundingClientRect();
        const x = ev.clientX - rect.left;
        const y = ev.clientY - rect.top;
        const edge = findClosestEdge(x, y, rect.width, rect.height);

        gsap.timeline({ defaults: { duration: 0.6, ease: 'expo' } })
            .to(marquee, { y: edge === 'top' ? '-101%' : '101%' }, 0)
            .to(marqueeInner, { y: edge === 'top' ? '101%' : '-101%' }, 0);
    };

    linkEl.addEventListener('mouseenter', handleMouseEnter);
    linkEl.addEventListener('mouseleave', handleMouseLeave);
});

// Look up local storage for active avatar profile
const userAvatar = localStorage.getItem('userAvatar');
if (userAvatar) {
    const avatarBadge = document.createElement("img");
    avatarBadge.src = userAvatar;

    // Style the circular premium UI directly
    avatarBadge.style.position = "fixed";
    avatarBadge.style.top = "25px";
    avatarBadge.style.right = "35px";
    avatarBadge.style.width = "50px";
    avatarBadge.style.height = "50px";
    avatarBadge.style.borderRadius = "50%";
    avatarBadge.style.objectFit = "contain";
    avatarBadge.style.background = "rgba(255,255,255,0.1)";
    avatarBadge.style.border = "1px solid rgba(255,255,255,0.4)";
    avatarBadge.style.backdropFilter = "blur(10px)";
    avatarBadge.style.boxShadow = "0 10px 20px rgba(0,0,0,0.5), inset 0 2px 2px rgba(255,255,255,0.2)";
    avatarBadge.style.zIndex = "1000";
    avatarBadge.style.transition = "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)";
    avatarBadge.style.cursor = "pointer";

    avatarBadge.onmouseover = () => avatarBadge.style.transform = "scale(1.15) translateY(-2px)";
    avatarBadge.onmouseout = () => avatarBadge.style.transform = "scale(1) translateY(0)";

    // Quick logout shortcut feature
    avatarBadge.onclick = () => {
        if (confirm("Sign out of " + (localStorage.getItem('userName') || 'User') + "?")) {
            localStorage.clear();
            window.location.href = "index.html";
        }
    }

    document.body.appendChild(avatarBadge);
}
