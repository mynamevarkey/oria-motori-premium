// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Canvas setup
const canvas = document.getElementById("scroll-canvas");
const context = canvas.getContext("2d");

// Initial dimensions
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Frame configuration
const ASSET_EXT = window.location.hostname.includes('github.io') || window.location.hostname.includes('vercel.app') ? '.webp' : '.png';
const frameCount = 576;
const currentFrame = index => `./${(index + 1).toString().padStart(5, '0')}${ASSET_EXT}`;

const images = [];
const imageSeq = { frame: 0 };
let loadedCount = 0;

// Update Preloader Progress
function updateLoader() {
    loadedCount++;
    const pct = Math.round((loadedCount / frameCount) * 100);
    const pctEl = document.getElementById('load-pct');
    if (pctEl) pctEl.innerText = pct;
    
    const loadBar = document.getElementById('load-bar');
    if (loadBar) loadBar.style.width = pct + "%";

    if (loadedCount === frameCount) {
        setTimeout(() => {
            const preloader = document.getElementById('preloader');
            if (preloader) preloader.classList.add('fade-out');
        }, 1500);
    }
}

// Progressive Preload Sequence - Liquid Smooth Batching
function preloadImages(batchSize = 25) {
    let index = 0;
    function loadBatch() {
        let max = Math.min(index + batchSize, frameCount);
        for (; index < max; index++) {
            const img = new Image();
            img.src = currentFrame(index);
            img.onload = () => {
                updateLoader();
                if (Math.round(imageSeq.frame) === images.indexOf(img)) render();
            };
            images.push(img);
        }
        if (index < frameCount) {
            requestAnimationFrame(loadBatch);
        }
    }
    loadBatch();
}
preloadImages();

// Highly Optimized Paint State
let currentDrawnFrame = -1;
let cachedRatio = 0, cachedShiftX = 0, cachedShiftY = 0, cachedDrawW = 0, cachedDrawH = 0;
let lastCanvasW = 0, lastCanvasH = 0;

function calculateScale(img) {
    if (canvas.width === lastCanvasW && canvas.height === lastCanvasH) return;
    const hRatio = canvas.width / img.naturalWidth;
    const vRatio = canvas.height / img.naturalHeight;
    cachedRatio = Math.max(hRatio, vRatio); // "Cover" logic
    cachedDrawW = Math.floor(img.naturalWidth * cachedRatio);
    cachedDrawH = Math.floor(img.naturalHeight * cachedRatio);
    cachedShiftX = Math.floor((canvas.width - cachedDrawW) / 2);
    cachedShiftY = Math.floor((canvas.height - cachedDrawH) / 2);
    lastCanvasW = canvas.width;
    lastCanvasH = canvas.height;
}

// GSAP ScrollTrigger for Extreme 'Buttery' Fluidity
gsap.to(imageSeq, {
    frame: frameCount - 1,
    snap: "frame",
    ease: "none",
    scrollTrigger: {
        trigger: ".scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.25 // Slightly higher for more weight and cinematic feel
    },
    onUpdate: render
});

function render() {
    const frameIndex = Math.round(imageSeq.frame);
    if (frameIndex === currentDrawnFrame || frameIndex >= frameCount) return;

    let drawIndex = frameIndex;
    // Fallback logic to find only the best available/loaded frame
    while (drawIndex > 0 && (!images[drawIndex] || !images[drawIndex].complete || !images[drawIndex].naturalWidth)) {
        drawIndex--;
    }

    const img = images[drawIndex];
    if (!img || !img.complete || !img.naturalWidth) return;

    calculateScale(img);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, cachedShiftX, cachedShiftY, cachedDrawW, cachedDrawH);
    currentDrawnFrame = frameIndex;
}

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render();
});

// Storytelling Panels Animation
const panels = gsap.utils.toArray('.panel');
const dots = document.querySelectorAll('.scroll-dot');

if (panels.length > 0) {
    const totalScrollDuration = 100;
    const panelDuration = totalScrollDuration / panels.length;

    const panelTl = gsap.timeline({
        scrollTrigger: {
            trigger: ".scroll-container",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.6, // Slower tracking for liquid storytelling
            onUpdate: self => {
                if (dots.length > 0) {
                    const activeIndex = Math.min(Math.floor(self.progress * panels.length), panels.length - 1);
                    dots.forEach((dot, index) => dot.classList.toggle('active', index === activeIndex));
                }
            }
        }
    });

    panels.forEach((panel, i) => {
        const startTime = i * panelDuration;
        // Fade In
        panelTl.fromTo(panel,
            { opacity: 0, y: 50, scale: 0.98 },
            { opacity: 1, y: 0, scale: 1, duration: panelDuration * 0.4, ease: "power2.out" },
            startTime
        );
        // Fade Out
        const hideStartTime = startTime + panelDuration * 0.7;
        if (i < panels.length - 1) {
            panelTl.to(panel, { opacity: 0, y: -50, scale: 1.02, duration: panelDuration * 0.4, ease: "power2.in" }, hideStartTime);
        } else {
            panelTl.to(panel, { opacity: 0, y: -50, scale: 1.02, duration: panelDuration * 0.2, ease: "power2.in" }, totalScrollDuration - (panelDuration * 0.2));
        }
    });
}
