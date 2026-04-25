// Mock Data states
let sellerRequests = [];
let inspectionItems = [];
let checkoutItems = [];
let currentTab = 'seller';

async function fetchRequests() {
    try {
        if (window.IS_STATIC_MODE) {
            sellerRequests = [
                { id: "req1", partName: "Carbon Wing", sellerName: "Marco", sellerEmail: "marco@ex.com", price: 1200, carModel: "porsche", image: "porsche.webp" },
                { id: "req2", partName: "V8 Crankshaft", sellerName: "Luigi", sellerEmail: "luigi@ex.com", price: 2500, carModel: "ferrari", image: "ferrari.webp" }
            ];
            if (currentTab === 'seller') renderRequests();
            return;
        }
        const response = await fetch(API_BASE_URL + '/api/seller-requests');
        const data = await response.json();
        sellerRequests = data.requests;
        if (currentTab === 'seller') renderRequests();
    } catch (e) {
        console.error("Failed to fetch requests", e);
    }
}

async function fetchInspections() {
    try {
        if (window.IS_STATIC_MODE) {
            inspectionItems = [
                { id: "insp1", partName: "Forged Pistons", sellerName: "Sarah", sellerEmail: "sarah@ex.com", price: 800, carModel: "bmw", image: "bmw.webp" }
            ];
            if (currentTab === 'inspect') renderRequests();
            return;
        }
        const response = await fetch(API_BASE_URL + '/api/admin/inspections');
        const data = await response.json();
        inspectionItems = data.inspections;
        if (currentTab === 'inspect') renderRequests();
    } catch (e) {
        console.error("Failed to fetch inspections", e);
    }
}

async function fetchCheckouts() {
    try {
        if (window.IS_STATIC_MODE) {
            checkoutItems = [
                { id: "sale1", total: 15000, user_email: "vip@customer.com", date: new Date().toISOString(), items: [{ name: "Engine Assembly", quantity: 1, price: 15000 }] }
            ];
            if (currentTab === 'checkouts') renderRequests();
            return;
        }
        const response = await fetch(API_BASE_URL + '/api/admin/checkouts');
        const data = await response.json();
        checkoutItems = data.checkouts;
        if (currentTab === 'checkouts') renderRequests();
    } catch (e) {
        console.error("Failed to fetch checkouts", e);
    }
}

window.switchTab = function (tab) {
    currentTab = tab;
    document.querySelectorAll('.vision-nav-links li').forEach(el => el.classList.remove('active'));

    if (tab === 'seller') {
        document.getElementById('nav-seller-requests').classList.add('active');
        document.getElementById('page-title').innerText = "Seller Requests";
        document.getElementById('page-desc').innerText = "Review and send new part listings for inspection.";
        fetchRequests();
    } else if (tab === 'inspect') {
        document.getElementById('nav-inspections').classList.add('active');
        document.getElementById('page-title').innerText = "Inspection Board";
        document.getElementById('page-desc').innerText = "Inspect and approve products to their target stores.";
        fetchInspections();
    } else if (tab === 'checkouts') {
        document.getElementById('nav-checkouts').classList.add('active');
        document.getElementById('page-title').innerText = "Checkouts & Sales";
        document.getElementById('page-desc').innerText = "View customer completed purchases and processing dates.";
        fetchCheckouts();
    }
};

function renderRequests() {
    const grid = document.getElementById('requests-grid');
    grid.innerHTML = '';

    let items = [];
    if (currentTab === 'seller') items = sellerRequests;
    else if (currentTab === 'inspect') items = inspectionItems;
    else if (currentTab === 'checkouts') items = checkoutItems;

    if (items.length === 0) {
        grid.innerHTML = '<p style="color: rgba(255,255,255,0.5); font-size: 1.2rem;">No entries found.</p>';
        return;
    }

    items.forEach((req, index) => {
        const card = document.createElement('div');
        card.className = 'request-card';

        if (currentTab === 'checkouts') {
            // Render Checkout card
            const dateStr = new Date(req.date).toLocaleString();
            let itemListHTML = req.items.map(i => `<li style="font-size: 0.9rem; color: #ccc;">${i.quantity}x ${i.name} ($${i.price})</li>`).join('');

            card.innerHTML = `
                <div class="card-info" style="width: 100%;">
                    <h3>Sale: $${req.total}</h3>
                    <div class="seller">User: ${req.user_email} <br><small style="color:rgba(255,255,255,0.4)">${dateStr}</small></div>
                    <ul style="margin-top: 10px; padding-left: 20px;">
                        ${itemListHTML}
                    </ul>
                </div>
            `;
            grid.appendChild(card);
            return; // Skip normal request card rendering
        }

        // Normal seller/inspect render
        let buttons = '';
        if (currentTab === 'seller') {
            buttons = `
                <button class="vision-btn danger" onclick="handleAction('${req.id}', 'deny', 'seller')">Decline</button>
                <button class="vision-btn primary" onclick="handleAction('${req.id}', 'inspect', 'seller')">Send to Inspect</button>
            `;
        } else if (currentTab === 'inspect') {
            buttons = `
                <button class="vision-btn danger" onclick="handleAction('${req.id}', 'deny', 'inspect')">Decline</button>
                <button class="vision-btn primary" onclick="handleAction('${req.id}', 'approve', 'inspect')">Approve to Store</button>
            `;
        }

        card.innerHTML = `
            <img src="${req.image}" alt="${req.partName || req.name}">
            <div class="card-info">
                <h3>${req.partName || req.name}</h3>
                <div class="seller">Seller: ${req.sellerName || 'Unknown'} <br>
                    <small style="color:rgba(255,255,255,0.4)">${req.sellerEmail || ''}</small><br>
                    <small style="color:rgba(255,255,255,0.3)">Target: ${req.carModel}</small>
                </div>
                <div class="price">$${req.price}</div>
            </div>
            <div class="card-actions">
                ${buttons}
            </div>
        `;
        grid.appendChild(card);
    });
}

window.handleAction = async function (id, action, type) {
    const endpoint = type === 'seller' ? `/api/admin/action-request/${id}` : `/api/admin/inspect-action/${id}`;
    const collection = type === 'seller' ? sellerRequests : inspectionItems;
    const req = collection.find(r => r.id === id);
    if (!req) return;

    try {
        if (window.IS_STATIC_MODE) {
            // Simulate success
            if (action === 'inspect') {
                alert(`Sent ${req.partName || req.name} to the Inspection Board.`);
            } else if (action === 'approve') {
                alert(`Approved ${req.partName || req.name}. It is now live in the ${req.carModel} store!`);
            } else {
                alert(`Declined ${req.partName || req.name}.`);
            }

            if (type === 'seller') {
                sellerRequests = sellerRequests.filter(r => r.id !== id);
            } else {
                inspectionItems = inspectionItems.filter(r => r.id !== id);
            }
            renderRequests();
            return;
        }

        const response = await fetch(API_BASE_URL + endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: action })
        });

        if (response.ok) {
            if (action === 'inspect') {
                alert(`Sent ${req.partName || req.name} to the Inspection Board.`);
            } else if (action === 'approve') {
                alert(`Approved ${req.partName || req.name}. It is now live in the ${req.carModel} store!`);
            } else {
                alert(`Declined ${req.partName || req.name}.`);
            }

            if (type === 'seller') {
                sellerRequests = sellerRequests.filter(r => r.id !== id);
                renderRequests();
            } else {
                inspectionItems = inspectionItems.filter(r => r.id !== id);
                renderRequests();
            }
        } else {
            alert("Failed to process action.");
        }
    } catch (e) {
        alert("Error connecting to server.");
    }
};

document.querySelector('.logout-btn').addEventListener('click', () => {
    window.location.href = 'login.html';
});

// Initialize
switchTab('seller');
