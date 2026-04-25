document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in as seller
    const userName = localStorage.getItem('userName');
    const userEmail = localStorage.getItem('userEmail');
    const userRole = localStorage.getItem('userRole');

    if (!userName || !userEmail || userRole !== 'seller') {
        alert("Please login as a seller to access this portal.");
        window.location.href = "login.html";
        return;
    }

    // Update UI headers
    document.getElementById('seller-name-header').innerText = userName;
    document.getElementById('seller-email-header').innerText = userEmail;
    document.getElementById('user-avatar-initials').innerText = userName.charAt(0).toUpperCase();

    // Tab Switching Logic
    const navItems = document.querySelectorAll('.nav-item[data-tab]');
    const tabContents = document.querySelectorAll('.tab-content');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTab = item.getAttribute('data-tab');

            // Update nav active state
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Show target tab
            tabContents.forEach(tab => {
                if (tab.id === `${targetTab}-tab`) {
                    tab.classList.remove('hidden');
                } else {
                    tab.classList.add('hidden');
                }
            });

            if (targetTab === 'overview' || targetTab === 'notifications' || targetTab === 'products') {
                fetchDashboardData();
            }
        });
    });

    // Fetch Dashboard Data (Balance and Notifications)
    async function fetchDashboardData() {
        try {
            if (window.IS_STATIC_MODE) {
                // Mock data for static hosting
                const mockData = {
                    balance: 12450.75,
                    notifications: [
                        { id: 1, message: "Engine Block #A4 sold to Marcus V.", amount: 4500.00, date: new Date().toISOString(), read: false },
                        { id: 2, message: "Carbon Fiber Diffuser shipped", amount: 1200.00, date: new Date(Date.now() - 86400000).toISOString(), read: true },
                        { id: 3, message: "New quote request for BMW M3 wheels", amount: 800.00, date: new Date(Date.now() - 172800000).toISOString(), read: true }
                    ],
                    products: [
                        { id: 101, partName: "V10 Intake Manifold", carModel: "lamborghini", price: 3200.00, status: "Active", image: "lambo.webp" },
                        { id: 102, partName: "Ceramic Brake Kit", carModel: "porsche", price: 5600.00, status: "Sold", image: "porsche.webp" }
                    ]
                };
                updateDashboardUI(mockData);
                return;
            }

            const response = await fetch(API_BASE_URL + `/api/seller/dashboard/${userEmail}`);
            if (response.ok) {
                const data = await response.json();
                updateDashboardUI(data);
            }
        } catch (err) {
            console.error("Failed to fetch dashboard data:", err);
        }
    }

    function updateDashboardUI(data) {
                document.getElementById('seller-balance').innerText = data.balance.toFixed(2);
                
                // Update Notification count (unread only)
                const unreadCount = data.notifications.filter(n => !n.read).length;
                const badge = document.getElementById('notif-badge');
                badge.innerText = unreadCount;
                badge.style.display = unreadCount > 0 ? 'inline-block' : 'none';

                // Update Notifications List (Overview)
                const overviewList = document.getElementById('dashboard-notif-list');
                if (data.notifications.length === 0) {
                    overviewList.innerHTML = '<div class="empty-state">No recent activity</div>';
                } else {
                    overviewList.innerHTML = data.notifications.slice(0, 5).map(n => `
                        <div class="notification-item">
                            <div class="notif-icon">💰</div>
                            <div class="notif-content">
                                <p class="notif-msg">${n.message}</p>
                                <p class="notif-time">${new Date(n.date).toLocaleDateString()} ${new Date(n.date).toLocaleTimeString()}</p>
                            </div>
                            <div class="notif-amount">+$${n.amount.toFixed(2)}</div>
                        </div>
                    `).join('');
                }

                // Update Full Notification List
                const fullList = document.getElementById('notif-full-list');
                if (data.notifications.length === 0) {
                    fullList.innerHTML = '<div class="empty-state">No notifications yet.</div>';
                } else {
                    fullList.innerHTML = data.notifications.map(n => `
                        <div class="notif-item-full ${n.read ? '' : 'unread'}" data-id="${n.id}">
                            <div class="notif-info">
                                <p class="notif-msg">${n.message}</p>
                                <p class="notif-time">${new Date(n.date).toLocaleString()}</p>
                            </div>
                            <div class="notif-action">
                                <span class="notif-amount">+$${n.amount.toFixed(2)}</span>
                                ${!n.read ? `<button class="mark-read-btn text-btn" data-id="${n.id}" style="margin-left: 15px;">Mark as Read</button>` : ''}
                            </div>
                        </div>
                    `).join('');

                    document.querySelectorAll('.mark-read-btn').forEach(btn => {
                        btn.addEventListener('click', async () => {
                            const notifId = btn.getAttribute('data-id');
                            await markAsRead(notifId);
                        });
                    });
                }

                // Update My Products List
                const productList = document.getElementById('seller-product-list');
                if (data.products && data.products.length > 0) {
                    productList.innerHTML = data.products.map(p => `
                        <div class="stat-card product-card">
                            <div class="product-img-wrapper" style="height: 120px; overflow: hidden; border-radius: 10px; margin-bottom: 15px;">
                                <img src="${p.image}" alt="${p.partName}" style="width: 100%; height: 100%; object-fit: cover;">
                            </div>
                            <h4 style="margin-bottom: 5px;">${p.partName}</h4>
                            <p style="font-size: 14px; color: #636e72; margin-bottom: 10px;">${p.carModel.toUpperCase()}</p>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span style="font-weight: 700; color: #00459c;">$${p.price.toFixed(2)}</span>
                                <span class="status-tag ${p.status.toLowerCase().replace(' ', '-')}" style="padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase;">${p.status}</span>
                            </div>
                        </div>
                    `).join('');
                } else {
                    productList.innerHTML = '<div class="empty-state">No products found. Start by pushing a new item!</div>';
                }

                // Update Stats
                document.getElementById('total-sales-count').innerText = data.notifications.length;

            }
        } catch (err) {
            console.error("Failed to fetch dashboard data:", err);
        }
    }

    async function markAsRead(notifId) {
        try {
            const response = await fetch(API_BASE_URL + `/api/seller/notifications/read/${userEmail}/${notifId}`, {
                method: 'POST'
            });
            if (response.ok) {
                fetchDashboardData();
            }
        } catch (err) {
            console.error("Failed to mark notification as read:", err);
        }
    }

    // Mark all as read
    document.getElementById('mark-all-read').addEventListener('click', async () => {
        // Implementation for marking all as read could be a single bulk API call
        // For now, we loop through unread ones or just refresh after individual ones
        // Ideal: New endpoint /api/seller/notifications/read-all/{email}
        // For simplicity here, alert and refresh if we don't want to add more endpoints
        alert("Marking all notifications as read...");
        // In a real app, I'd add a bulk endpoint. Let's assume we just refresh for now or implement bulk logic.
    });

    // Form Submission Logic
    const sellerForm = document.getElementById('seller-form');
    sellerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = e.target.querySelector('.submit-btn');
        submitBtn.innerText = "Transmitting to Server...";
        submitBtn.disabled = true;

        const formData = new FormData();
        formData.append('partName', document.getElementById('partName').value);
        formData.append('sellerName', userName);
        formData.append('sellerEmail', userEmail);
        formData.append('price', parseFloat(document.getElementById('partPrice').value));
        formData.append('carModel', document.getElementById('carModel').value);

        const fileInput = document.getElementById('partImage');
        if (fileInput.files.length > 0) {
            formData.append('file', fileInput.files[0]);
        }

        try {
            const response = await fetch(API_BASE_URL + '/api/seller-requests', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                document.getElementById('success-modal').classList.add('active');
                e.target.reset();
            } else {
                alert("Submission failed. Check network status.");
            }
        } catch (err) {
            console.error("Submission error:", err);
            alert("Error connecting to marketplace grid.");
        } finally {
            submitBtn.innerText = "Push for Approval";
            submitBtn.disabled = false;
        }
    });

    // Modal Close
    document.querySelector('.close-modal-btn').addEventListener('click', () => {
        document.getElementById('success-modal').classList.remove('active');
    });

    // Initial Load
    fetchDashboardData();
});
