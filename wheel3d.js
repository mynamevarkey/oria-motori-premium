import * as THREE from 'https://unpkg.com/three@0.128.0/build/three.module.js';

const container = document.getElementById('webgl-container');
if (container) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 25;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    // Scale for High-DPI displays (2K/4K)
    const dpr = window.devicePixelRatio || 1;
    // Set actual physical memory size to super high-res
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(dpr);

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const wheelGroup = new THREE.Group();

    // Material setup matching the 2D hand-drawn sketch "blueprint" style
    const solidMat = new THREE.MeshBasicMaterial({
        color: 0x050505,
        transparent: true,
        opacity: 0.95
    });

    const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });

    function createBlueprintMesh(geometry) {
        const mesh = new THREE.Mesh(geometry, solidMat);
        const edges = new THREE.EdgesGeometry(geometry);
        const line = new THREE.LineSegments(edges, lineMat);
        mesh.add(line);
        return mesh;
    }

    // Outer Tire
    const tireGeo = new THREE.TorusGeometry(6.5, 1.8, 16, 64);
    const tire = createBlueprintMesh(tireGeo);
    wheelGroup.add(tire);

    // Rim Lip
    const rimGeo = new THREE.TorusGeometry(4.5, 0.4, 8, 64);
    const rim = createBlueprintMesh(rimGeo);
    wheelGroup.add(rim);

    // Hub
    const hubGeo = new THREE.CylinderGeometry(1.0, 1.2, 2.0, 16);
    hubGeo.rotateX(Math.PI / 2);
    const hub = createBlueprintMesh(hubGeo);
    wheelGroup.add(hub);

    // Spokes
    const spokeCount = 7;
    for (let i = 0; i < spokeCount; i++) {
        const angle = (i / spokeCount) * Math.PI * 2;
        const spokeGeo = new THREE.CylinderGeometry(0.3, 0.6, 4.4, 8);
        const spoke = createBlueprintMesh(spokeGeo);

        const radius = 2.8;
        spoke.position.x = Math.cos(angle) * radius;
        spoke.position.y = Math.sin(angle) * radius;
        spoke.rotation.z = angle + Math.PI / 2;

        wheelGroup.add(spoke);
    }

    // Abstract CAD data rings
    const ring1Geo = new THREE.RingGeometry(4.0, 4.05, 64);
    const ring1 = new THREE.Mesh(ring1Geo, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.2 }));
    ring1.position.z = -1;
    wheelGroup.add(ring1);

    // --- FLOATING MECHANICS ---
    const extrasGroup = new THREE.Group();
    scene.add(extrasGroup);

    // Exploded Disc Brake System
    const brakeSystem = new THREE.Group();
    const rotorGeo = new THREE.TorusGeometry(3.5, 0.8, 16, 48);
    const rotor = createBlueprintMesh(rotorGeo);
    rotor.scale.z = 0.1;
    brakeSystem.add(rotor);

    // Caliper
    const caliperGeo = new THREE.BoxGeometry(2, 1, 0.8);
    const caliper = createBlueprintMesh(caliperGeo);
    caliper.position.set(3.0, 1.5, 0);
    caliper.rotation.z = 0.5;
    brakeSystem.add(caliper);

    brakeSystem.position.set(-11, 2, -14); // Pushed far back and left
    brakeSystem.rotation.y = 0.3;
    extrasGroup.add(brakeSystem);

    // 10 Floating Bolts spaced in a wider orbit
    for (let i = 0; i < 10; i++) {
        const bolt = new THREE.Group();
        const headGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 6);
        headGeo.rotateX(Math.PI / 2);
        const head = createBlueprintMesh(headGeo);
        bolt.add(head);
        const threadGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.6, 12);
        threadGeo.rotateX(Math.PI / 2);
        const thread = createBlueprintMesh(threadGeo);
        thread.position.z = -0.4;
        bolt.add(thread);

        // Randomly scatter in an outer orbit (radius 15 to 25)
        const orbitRadius = 15 + Math.random() * 10;
        const orbitAngle = Math.random() * Math.PI * 2;
        bolt.position.set(Math.cos(orbitAngle) * orbitRadius, Math.sin(orbitAngle) * orbitRadius, (Math.random() - 0.5) * 15 - 8);
        bolt.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);

        bolt.userData = { rsx: (Math.random() - 0.5) * 0.02, rsy: (Math.random() - 0.5) * 0.02 };
        extrasGroup.add(bolt);
    }

    // Spanner (Wrench) vastly separated
    const wrench = new THREE.Group();
    const handle = createBlueprintMesh(new THREE.BoxGeometry(0.4, 4, 0.15));
    wrench.add(handle);
    const head1 = createBlueprintMesh(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16));
    head1.position.y = 2.2;
    wrench.add(head1);
    const head2 = createBlueprintMesh(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 16));
    head2.position.y = -2.2;
    wrench.add(head2);

    wrench.position.set(-16, 10, -10);
    wrench.rotation.set(0.4, 0.8, -0.5);
    wrench.userData = { rsx: 0.005, rsy: 0.002, rsz: 0.01 };
    extrasGroup.add(wrench);

    // Hammer vastly separated
    const hammer = new THREE.Group();
    const hHandle = createBlueprintMesh(new THREE.CylinderGeometry(0.2, 0.15, 4, 16));
    hammer.add(hHandle);
    const hHead = createBlueprintMesh(new THREE.BoxGeometry(1.8, 0.6, 0.8));
    hHead.position.y = 1.8;
    hammer.add(hHead);

    hammer.position.set(18, -12, -8);
    hammer.rotation.set(-0.2, -0.4, -0.6);
    hammer.userData = { rsx: 0.01, rsy: -0.005, rsz: -0.005 };
    extrasGroup.add(hammer);

    // Entrance Animation Spring
    let entranceDone = false;
    wheelGroup.scale.set(0.01, 0.01, 0.01);
    wheelGroup.position.x = -10;

    // Initial Rotation
    wheelGroup.rotation.x = -0.3;
    wheelGroup.rotation.y = 0.5;

    scene.add(wheelGroup);

    // Interactive Parallax
    let mouseX = 0; let mouseY = 0;
    let targetX = 0; let targetY = 0;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    const animate = function () {
        requestAnimationFrame(animate);

        targetX = mouseX * 0.4;
        targetY = mouseY * 0.4;

        if (!entranceDone) {
            wheelGroup.position.x += (0 - wheelGroup.position.x) * 0.1;
            wheelGroup.scale.x += (1 - wheelGroup.scale.x) * 0.1;
            wheelGroup.scale.y += (1 - wheelGroup.scale.y) * 0.1;
            wheelGroup.scale.z += (1 - wheelGroup.scale.z) * 0.1;
            if (Math.abs(wheelGroup.position.x) < 0.001) {
                wheelGroup.position.x = 0;
                wheelGroup.scale.set(1, 1, 1);
                entranceDone = true;
            }
        }

        // Smooth easing rotation based on mouse
        wheelGroup.rotation.y += 0.05 * (targetX - wheelGroup.rotation.y + 0.5);
        wheelGroup.rotation.x += 0.05 * (-targetY - wheelGroup.rotation.x - 0.3);

        // Spin wheel
        wheelGroup.rotation.z -= 0.005;

        // Animate floating extras
        extrasGroup.rotation.y += 0.02 * (targetX - extrasGroup.rotation.y + 0.1);
        extrasGroup.rotation.x += 0.02 * (-targetY - extrasGroup.rotation.x - 0.1);

        extrasGroup.children.forEach(child => {
            if (child.userData.rsx) child.rotation.x += child.userData.rsx;
            if (child.userData.rsy) child.rotation.y += child.userData.rsy;
            if (child.userData.rsz) child.rotation.z += child.userData.rsz;
        });

        renderer.render(scene, camera);
    };

    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });

    animate();
}
