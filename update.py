import os
import re

files = ['lambo.js', 'ferrari.js', 'porsche.js', 'bmw.js']
new_code = r'''let paymentPollInterval = null;

document.getElementById('checkout-btn').addEventListener('click', async () => {
    if (cart.length === 0) return alert('Cart is empty!');
    const userEmail = localStorage.getItem('userEmail') || 'guest@example.com';

    const btn = document.getElementById('checkout-btn');
    btn.innerText = "Generating QR...";
    btn.disabled = true;

    try {
        const total = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
        
        const sessionRes = await fetch('/api/payment/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ total: total, items: cart })
        });
        const sessionData = await sessionRes.json();
        const sessionId = sessionData.session_id;

        // Use the actual LAN IP URL provided by the backend to ensure mobile reachability
        // Append total price to the URL so the QR code 'contains' the price data directly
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
                const statRes = await fetch(`/api/payment/status/${sessionId}`);
                const statData = await statRes.json();
                
                if (statData.status === 'paid') {
                    clearInterval(paymentPollInterval);
                    document.getElementById('poll-status').innerText = "Payment Confirmed! Finalizing checkout...";
                    
                    const checkoutRes = await fetch('/api/checkout', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ user_email: userEmail, items: cart })
                    });
                    const checkoutData = await checkoutRes.json();
                    
                    document.getElementById('cart-modal').classList.remove('active');
                    document.getElementById('success-message').innerText = checkoutData.message;
                    document.getElementById('success-modal').classList.add('active');

                    cart = [];
                    updateCartIcon();
                    btn.innerText = "Checkout";
                    btn.disabled = false;
                    renderCart(); 
                }
            } catch (err) {}
        }, 2000);

    } catch (e) {
        alert("Failed to initialize payment gateway.");
        btn.innerText = "Checkout";
        btn.disabled = false;
        renderCart();
    }
});'''

# Robust regex to match the previous code update
pattern = re.compile(
    r"let paymentPollInterval = null;.*?document\.getElementById\('checkout-btn'\)\.addEventListener\('click', async \(\) => \{.+?\n\}\);",
    re.DOTALL
)

for f in files:
    if os.path.exists(f):
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
            
        modified_content = pattern.sub(new_code, content)
        
        if modified_content != content:
            with open(f, 'w', encoding='utf-8') as file:
                file.write(modified_content)
            print(f'Successfully updated checkout logic with link and price in {f}')
        else:
            print(f'Regex did not match in {f}')
