// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Canvas setup
const canvas = document.getElementById("scroll-canvas");
const context = canvas.getContext("2d");

// Ensure canvas matches window dimensions
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Frame configuration
const ASSET_EXT = window.location.hostname.includes('github.io') || window.location.hostname.includes('vercel.app') ? '.webp' : '.png';
const frameCount = 576; 
const currentFrame = index => `./_MConverter.eu_Drlsl_lighting_up_delpmaspu_ (1)/${(index + 1).toString().padStart(5, '0')}${ASSET_EXT}`;

const images = [];
const imageSeq = { frame: 0 };
let loadedCount = 0;

// Progressive Preload Sequence to prevent browser network hang
function preloadImages(batchSize = 25) {
    let index = 0;
    function loadBatch() {
        let max = Math.min(index + batchSize, frameCount);
        for (; index < max; index++) {
            const img = new Image();
            img.src = currentFrame(index);
            img.onload = () => {
                loadedCount++;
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
    cachedRatio = Math.max(hRatio, vRatio);
    cachedDrawW = Math.floor(img.naturalWidth * cachedRatio);
    cachedDrawH = Math.floor(img.naturalHeight * cachedRatio);
    cachedShiftX = Math.floor((canvas.width - cachedDrawW) / 2);
    cachedShiftY = Math.floor((canvas.height - cachedDrawH) / 2);
    lastCanvasW = canvas.width;
    lastCanvasH = canvas.height;
}

// GSAP ScrollTrigger magic for extreme fluidity
gsap.to(imageSeq, {
    frame: frameCount - 1,
    snap: "frame",
    ease: "none",
    scrollTrigger: {
        trigger: ".scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.2
    },
    onUpdate: render
});

function render() {
    const frameIndex = Math.round(imageSeq.frame);
    if (frameIndex === currentDrawnFrame || frameIndex >= frameCount) return;

    let drawIndex = frameIndex;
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

// Handle window resize gracefully
window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render();
});

// Effects
gsap.to(".scroll-indicator", { opacity: 0, scrollTrigger: { trigger: ".scroll-container", start: "top top", end: "+=300", scrub: true } });
gsap.to("#text-pressure-container", { opacity: 0, scrollTrigger: { trigger: ".scroll-container", start: "top top", end: "+=500", scrub: true } });

/* --- Text Pressure Logic Engine --- */
const tpContainer = document.getElementById('text-pressure-container');
const tpTitle = document.getElementById('text-pressure-title');
const tpChars = Array.from(tpTitle ? tpTitle.querySelectorAll('span') : []);

let tpMouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let tpCursor = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

if (tpContainer) {
    window.addEventListener('mousemove', e => { tpCursor.x = e.clientX; tpCursor.y = e.clientY; });
    window.addEventListener('touchmove', e => { tpCursor.x = e.touches[0].clientX; tpCursor.y = e.touches[0].clientY; }, { passive: true });
}

function resizeTextPressure() {
    if (!tpContainer || !tpTitle) return;
    const rect = tpContainer.getBoundingClientRect();
    let newSize = rect.width / (tpChars.length / 2);
    newSize = Math.max(newSize, 36);
    tpTitle.style.fontSize = newSize + "px";
    requestAnimationFrame(() => {
        const textRect = tpTitle.getBoundingClientRect();
        if (textRect.height > 0) tpTitle.style.transform = `scale(1, ${rect.height / textRect.height})`;
    });
}
window.addEventListener('resize', resizeTextPressure);
document.fonts.ready.then(resizeTextPressure);

function animateTextPressure() {
    tpMouse.x += (tpCursor.x - tpMouse.x) / 15;
    tpMouse.y += (tpCursor.y - tpMouse.y) / 15;
    if (tpTitle) {
        const titleRect = tpTitle.getBoundingClientRect();
        const maxDist = titleRect.width / 2;
        tpChars.forEach(span => {
            const rect = span.getBoundingClientRect();
            const charCenter = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
            const dx = tpMouse.x - charCenter.x, dy = tpMouse.y - charCenter.y;
            const d = Math.sqrt(dx*dx + dy*dy);
            const wdth = Math.floor(Math.max(5, 205 - (200 * d / maxDist)));
            const wght = Math.floor(Math.max(100, 1000 - (900 * d / maxDist)));
            const italVal = Math.max(0, 1 - (d / maxDist)).toFixed(2);
            span.style.fontVariationSettings = `'wght' ${wght}, 'wdth' ${wdth}, 'ital' ${italVal}`;
            span.style.opacity = Math.max(0.1, 1 - (d / maxDist)).toFixed(2);
        });
    }
    requestAnimationFrame(animateTextPressure);
}
if(tpTitle) animateTextPressure();

// --- Parts Store Logic ---
let cart = [];
async function loadParts() {
    try {
        const response = await fetch(API_BASE_URL + '/api/ferrari/parts');
        const data = await response.json();
        const grid = document.getElementById('parts-grid');
        grid.innerHTML = '';
        data.parts.forEach(part => {
            const card = document.createElement('div');
            card.className = 'part-card';
            card.innerHTML = `
                <img src="${part.image}" alt="${part.name}">
                <h4>${part.name}</h4>
                <p>$${part.price}</p>
                <button class="glass-btn signup-btn" onclick="addToCart('${part.id}', '${part.name}', ${part.price})">Add to Cart</button>
            `;
            grid.appendChild(card);
        });
    } catch (e) { console.error("Failed to load parts", e); }
}

window.addToCart = function (id, name, price) {
    const existing = cart.find(i => i.id === id);
    if (existing) existing.quantity++;
    else cart.push({ id, name, price, quantity: 1 });
    updateCartIcon();
    const btn = document.getElementById('cart-btn');
    btn.style.transform = 'scale(1.1)';
    setTimeout(() => btn.style.transform = 'scale(1)', 200);
}

window.removeFromCart = function (id) {
    const existing = cart.find(i => i.id === id);
    if (existing) {
        if (existing.quantity > 1) existing.quantity--;
        else cart = cart.filter(i => i.id !== id);
    }
    updateCartIcon();
    renderCart();
}

function updateCartIcon() {
    const totalItems = cart.reduce((acc, i) => acc + i.quantity, 0);
    document.getElementById('cart-count').innerText = totalItems;
}

document.getElementById('cart-btn').addEventListener('click', () => {
    document.getElementById('cart-modal').classList.add('active');
    renderCart();
});

document.getElementById('close-cart').addEventListener('click', () => {
    document.getElementById('cart-modal').classList.remove('active');
});

function renderCart() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align:center; color:rgba(255,255,255,0.5);">Your cart is empty.</p>';
        document.getElementById('cart-total-price').innerText = '0';
        return;
    }
    let total = 0;
    cart.forEach(item => {
        total += item.price * item.quantity;
        cartItems.innerHTML += `<div class="cart-item-row">
            <span style="flex:1;">${item.name} (x${item.quantity})</span>
            <span>$${item.price * item.quantity}</span>
            <button class="remove-btn" onclick="removeFromCart('${item.id}')">Remove</button>
        </div>`;
    });
    document.getElementById('cart-total-price').innerText = total;
}

let paymentPollInterval = null;
document.getElementById('checkout-btn').addEventListener('click', async () => {
    if (cart.length === 0) return alert('Cart is empty!');
    const userEmail = localStorage.getItem('userEmail') || 'guest@example.com';
    const btn = document.getElementById('checkout-btn');
    btn.innerText = "Generating QR...";
    btn.disabled = true;

    try {
        const total = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
        const sessionRes = await fetch(API_BASE_URL + '/api/payment/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ total, items: cart }) });
        const sessionData = await sessionRes.json();
        const sessionId = sessionData.session_id;
        const paymentUrl = `${sessionData.mobile_url}&total=${total}`;
        
        const cartItemsDiv = document.getElementById('cart-items');
        cartItemsDiv.innerHTML = `
            <div style="text-align: center; padding: 10px;">
                <h3 style="margin-bottom: 10px; font-weight: 500; font-size: 1rem; color: #fff;">Scan to Pay $${total}</h3>
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(paymentUrl)}&margin=10&bgcolor=ffffff" 
                     style="border-radius: 15px; margin-bottom: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); background: white; padding: 5px;">
                <div style="margin-bottom: 15px;">
                    <a href="${paymentUrl}" target="_blank" style="color: #C8A96E; font-size: 10px; word-break: break-all; text-decoration: none;">${paymentUrl}</a>
                </div>
                <p style="font-size: 0.8rem; color: #aaa;" id="poll-status">Waiting for payment scan...</p>
            </div>
        `;
        
        btn.innerText = "Awaiting Payment...";
        if (paymentPollInterval) clearInterval(paymentPollInterval);
        paymentPollInterval = setInterval(async () => {
            try {
                const statRes = await fetch(API_BASE_URL + `/api/payment/status/${sessionId}`);
                const statData = await statRes.json();
                if (statData.status === 'paid') {
                    clearInterval(paymentPollInterval);
                    document.getElementById('poll-status').innerText = "Payment Confirmed! Finalizing checkout...";
                    const checkoutRes = await fetch(API_BASE_URL + '/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_email: userEmail, items: cart }) });
                    const checkoutData = await checkoutRes.json();
                    document.getElementById('cart-modal').classList.remove('active');
                    document.getElementById('success-message').innerText = checkoutData.message;
                    document.getElementById('success-modal').classList.add('active');
                    cart = []; updateCartIcon(); btn.innerText = "Checkout"; btn.disabled = false; renderCart(); 
                }
            } catch (err) {}
        }, 2000);
    } catch (e) {
        alert("Failed to initialize payment gateway.");
        btn.innerText = "Checkout"; btn.disabled = false; renderCart();
    }
});

document.getElementById('close-success-modal').addEventListener('click', () => { document.getElementById('success-modal').classList.remove('active'); });

loadParts();

// Profile Logic
const userAvatar = localStorage.getItem('userAvatar');
if (userAvatar) {
    const avatarBadge = document.createElement("img");
    avatarBadge.src = userAvatar;
    Object.assign(avatarBadge.style, {
        position: "fixed", top: "25px", right: "35px", width: "50px", height: "50px",
        borderRadius: "50%", objectFit: "contain", background: "rgba(255,255,255,0.1)",
        border: "1px solid rgba(255,255,255,0.4)", backdropFilter: "blur(10px)",
        boxShadow: "0 10px 20px rgba(0,0,0,0.5)", zIndex: "1000", cursor: "pointer", transition: "transform 0.4s ease"
    });
    avatarBadge.onmouseover = () => avatarBadge.style.transform = "scale(1.15) translateY(-2px)";
    avatarBadge.onmouseout = () => avatarBadge.style.transform = "scale(1) translateY(0)";
    avatarBadge.onclick = () => { if (confirm("Sign out?")) { localStorage.clear(); window.location.href = "index.html"; } };
    document.body.appendChild(avatarBadge);
}
