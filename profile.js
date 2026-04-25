// Curated list of premium flat avatars from Userpics folder
const avatarOptions = [
    'Userpics/Userpics/PNG/Circle/3DDD.png',
    'Userpics/Userpics/PNG/Circle/Afterclap.png',
    'Userpics/Userpics/PNG/Circle/Delivery boy.png',
    'Userpics/Userpics/PNG/Circle/Funny Bunny.png',
    'Userpics/Userpics/PNG/Circle/Guacamole.png',
    'Userpics/Userpics/PNG/Circle/Juicy.png',
    'Userpics/Userpics/PNG/Circle/OSLO.png',
    'Userpics/Userpics/PNG/Circle/Teamwork.png',
    'Userpics/Userpics/PNG/Circle/Upstream.png'
];

let selectedAvatar = avatarOptions[0]; // Default to first

function initAvatars() {
    const grid = document.getElementById('avatar-grid');
    grid.innerHTML = '';

    avatarOptions.forEach((src, idx) => {
        const div = document.createElement('div');
        div.className = 'avatar-option';
        if (idx === 0) div.classList.add('active'); // Preselect first

        const img = document.createElement('img');
        img.src = src;
        div.appendChild(img);

        div.addEventListener('click', () => {
            // Remove active class from all
            document.querySelectorAll('.avatar-option').forEach(el => el.classList.remove('active'));
            // Set active
            div.classList.add('active');
            selectedAvatar = src;
        });

        grid.appendChild(div);
    });
}

document.getElementById('profile-form').addEventListener('submit', async function (e) {
    e.preventDefault();

    const btn = document.getElementById('finish-btn');
    btn.innerText = "Saving Profile...";
    btn.disabled = true;

    const email = localStorage.getItem('userEmail') || 'guest@example.com';
    const phone = document.getElementById('profilePhone').value;
    const address = document.getElementById('profileAddress').value;
    const bio = document.getElementById('profileBio').value;

    // Set variables to local storage for quick access elsewhere in the UI
    localStorage.setItem('userAvatar', selectedAvatar);
    localStorage.setItem('userPhone', phone);
    localStorage.setItem('userAddress', address);
    localStorage.setItem('userBio', bio);

    try {
        const response = await fetch(API_BASE_URL + '/api/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: email,
                avatar: selectedAvatar,
                phone: phone,
                address: address,
                bio: bio
            })
        });

        if (response.ok) {
            // Successfully securely saved to MongoDB, navigate to dash!
            window.location.href = "selection.html";
        } else {
            console.error('Failed to save profile securely.');
            window.location.href = "selection.html";
        }
    } catch (err) {
        console.error("Profile API unreachable.", err);
        window.location.href = "selection.html";
    }
});

// Boot script
initAvatars();
