
import * as THREE from "https://unpkg.com/three@0.127.0/build/three.module.js";
import { OrbitControls } from "https://unpkg.com/three@0.127.0/examples/jsm/controls/OrbitControls.js";

const planetData = {
    mercury: {
        name: "Mercury",
        distance: "57.9 million km",
        radius: "2,439 km",
        period: "88 days",
    },
    venus: {
        name: "Venus",
        distance: "108.2 million km",
        radius: "6,052 km",
        period: "225 days",
    },
    earth: {
        name: "Earth",
        distance: "149.6 million km",
        radius: "6,371 km",
        period: "365 days",
    },
    mars: {
        name: "Mars",
        distance: "227.9 million km",
        radius: "3,390 km",
        period: "687 days",
    },
    jupiter: {
        name: "Jupiter",
        distance: "778.5 million km",
        radius: "69,911 km",
        period: "12 years",
    },
    saturn: {
        name: "Saturn",
        distance: "1.43 billion km",
        radius: "58,232 km",
        period: "29 years",
    },
    uranus: {
        name: "Uranus",
        distance: "2.87 billion km",
        radius: "25,362 km",
        period: "84 years",
    },
    neptune: {
        name: "Neptune",
        distance: "4.5 billion km",
        radius: "24,622 km",
        period: "165 years",
    },
    pluto: {
        name: "Pluto",
        distance: "5.9 billion km",
        radius: "1,188 km",
        period: "248 years",
    },
};

let scene, camera, renderer, controls;
let sun,
    planets = [];
let pathLines = [];
let isPlaying = true;
let animationId;
let options = {
    realView: true,
    showPath: true,
    showLabels: false,
    speed: 1,
};

let sunLight, ambientLight;

// Mouse and tooltip
const mouse = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const tooltip = document.getElementById("tooltip");
let hoveredPlanet = null;

// Initialize the scene
function init() {
    // Create scene
    scene = new THREE.Scene();

    // Create camera
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(-50, 90, 150);

    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderer.domElement);

    // Create controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    createBackground();

    createLighting();

    createSun();

    createPlanets();

    setupEventListeners();

    setTimeout(() => {
        document.getElementById("loadingScreen").style.opacity = "0";
        setTimeout(() => {
            document.getElementById("loadingScreen").style.display = "none";
        }, 500);
    }, 2000);

    animate();
}

function createBackground() {
    // Create starfield
    const starGeometry = new THREE.BufferGeometry();
    const starMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.5,
    });

    const starVertices = [];
    for (let i = 0; i < 10000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starVertices.push(x, y, z);
    }

    starGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(starVertices, 3)
    );
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
}

function createLighting() {
    // Sun light
    sunLight = new THREE.PointLight(0xffffff, 4, 300);
    sunLight.position.set(0, 0, 0);
    sunLight.castShadow = true;
    scene.add(sunLight);

    // Ambient light
    ambientLight = new THREE.AmbientLight(0xffffff, 0);
    scene.add(ambientLight);
}

function createSun() {
    const sunGeometry = new THREE.SphereGeometry(15, 50, 50);
    const sunMaterial = new THREE.MeshBasicMaterial({
        color: 0xfdb813,
        emissive: 0xfdb813,
        emissiveIntensity: 0.2,
    });
    sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.userData = { name: "sun", type: "star" };
    scene.add(sun);
}

function createPlanets() {
    const planetConfigs = [
        {
            size: 3.2,
            color: 0x8c7853,
            distance: 28,
            speed: 0.004,
            selfRotation: 0.004,
            name: "mercury",
        },
        {
            size: 5.8,
            color: 0xffc649,
            distance: 44,
            speed: 0.015,
            selfRotation: 0.002,
            name: "venus",
        },
        {
            size: 6,
            color: 0x6b93d6,
            distance: 62,
            speed: 0.01,
            selfRotation: 0.02,
            name: "earth",
        },
        {
            size: 4,
            color: 0xc1440e,
            distance: 78,
            speed: 0.008,
            selfRotation: 0.018,
            name: "mars",
        },
        {
            size: 12,
            color: 0xfad5a5,
            distance: 100,
            speed: 0.002,
            selfRotation: 0.04,
            name: "jupiter",
        },
        {
            size: 10,
            color: 0x6b93d6,
            distance: 138,
            speed: 0.0009,
            selfRotation: 0.038,
            name: "saturn",
            hasRing: true,
        },
        {
            size: 7,
            color: 0x4fd0e4,
            distance: 176,
            speed: 0.0004,
            selfRotation: 0.03,
            name: "uranus",
            hasRing: true,
        },
        {
            size: 7,
            color: 0x4b70dd,
            distance: 200,
            speed: 0.0001,
            selfRotation: 0.032,
            name: "neptune",
        },
        {
            size: 2.8,
            color: 0x9ca6b7,
            distance: 216,
            speed: 0.0007,
            selfRotation: 0.008,
            name: "pluto",
        },
    ];

    planetConfigs.forEach((config) => {
        const planet = createPlanet(config);
        planets.push(planet);
        createOrbitPath(config.distance);
    });
}

function createPlanet(config) {
    const planetGeometry = new THREE.SphereGeometry(config.size, 32, 32);
    const planetMaterial = new THREE.MeshStandardMaterial({
        color: config.color,
        roughness: 0.8,
        metalness: 0.2,
    });
    const planetMesh = new THREE.Mesh(planetGeometry, planetMaterial);
    planetMesh.castShadow = true;
    planetMesh.receiveShadow = true;

    const planetObj = new THREE.Object3D();
    planetMesh.position.set(config.distance, 0, 0);
    planetObj.add(planetMesh);

    // Add ring for Saturn and Uranus
    if (config.hasRing) {
        const ringGeometry = new THREE.RingGeometry(
            config.size + 2,
            config.size + 8,
            32
        );
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            opacity: 0.6,
            transparent: true,
            side: THREE.DoubleSide,
        });
        const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
        ringMesh.position.set(config.distance, 0, 0);
        ringMesh.rotation.x = -Math.PI / 2;
        planetObj.add(ringMesh);
    }

    planetMesh.userData = {
        name: config.name,
        type: "planet",
        distance: config.distance,
        size: config.size,
    };

    scene.add(planetObj);

    return {
        obj: planetObj,
        mesh: planetMesh,
        speed: config.speed,
        selfRotation: config.selfRotation,
        name: config.name,
    };
}

function createOrbitPath(radius) {
    const points = [];
    const segments = 100;

    for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        points.push(
            new THREE.Vector3(
                radius * Math.cos(angle),
                0,
                radius * Math.sin(angle)
            )
        );
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: 0xffffff,
        opacity: 0.3,
        transparent: true,
    });
    const line = new THREE.LineLoop(geometry, material);
    pathLines.push(line);
    scene.add(line);
}

function setupEventListeners() {
    // Pause/Resume button
    document.getElementById("pauseBtn").addEventListener("click", () => {
        isPlaying = !isPlaying;
        document.getElementById("pauseBtn").textContent = isPlaying
            ? "⏸️ Pause"
            : "▶️ Play";
        document
            .getElementById("pauseBtn")
            .classList.toggle("active", !isPlaying);
    });

    // Reset view button
    document.getElementById("resetBtn").addEventListener("click", () => {
        camera.position.set(-50, 90, 150);
        controls.target.set(0, 0, 0);
        controls.update();
    });

    // Speed slider
    const speedSlider = document.getElementById("speedSlider");
    const speedValue = document.getElementById("speedValue");
    speedSlider.addEventListener("input", (e) => {
        options.speed = parseFloat(e.target.value);
        speedValue.textContent = options.speed.toFixed(1) + "x";
    });

    // Settings checkboxes
    document
        .getElementById("realViewCheckbox")
        .addEventListener("click", (e) => {
            options.realView = !options.realView;
            e.target.classList.toggle("checked", options.realView);
            ambientLight.intensity = options.realView ? 0 : 0.5;
        });

    document
        .getElementById("showPathCheckbox")
        .addEventListener("click", (e) => {
            options.showPath = !options.showPath;
            e.target.classList.toggle("checked", options.showPath);
            pathLines.forEach((line) => (line.visible = options.showPath));
        });

    document
        .getElementById("showLabelsCheckbox")
        .addEventListener("click", (e) => {
            options.showLabels = !options.showLabels;
            e.target.classList.toggle("checked", options.showLabels);
        });

    // Keyboard controls
    document.addEventListener("keydown", (e) => {
        if (e.code === "Space") {
            e.preventDefault();
            document.getElementById("pauseBtn").click();
        }
    });

    // Mouse events for tooltips
    renderer.domElement.addEventListener("mousemove", onMouseMove);
    renderer.domElement.addEventListener("mouseleave", onMouseLeave);

    // Window resize
    window.addEventListener("resize", onWindowResize);
}

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(scene.children, true);

    let planetFound = false;
    for (let intersect of intersects) {
        if (intersect.object.userData.type === "planet") {
            if (hoveredPlanet !== intersect.object.userData.name) {
                hoveredPlanet = intersect.object.userData.name;
                showTooltip(event, intersect.object.userData.name);
            }
            planetFound = true;
            break;
        }
    }

    if (!planetFound && hoveredPlanet) {
        hideTooltip();
        hoveredPlanet = null;
    }
}

function onMouseLeave() {
    hideTooltip();
    hoveredPlanet = null;
}

function showTooltip(event, planetName) {
    const data = planetData[planetName];
    if (!data) return;

    document.getElementById("tooltipTitle").textContent = data.name;
    document.getElementById("tooltipDistance").textContent = data.distance;
    document.getElementById("tooltipRadius").textContent = data.radius;
    document.getElementById("tooltipPeriod").textContent = data.period;

    tooltip.style.left = event.clientX + 15 + "px";
    tooltip.style.top = event.clientY - 15 + "px";
    tooltip.classList.add("show");
}

function hideTooltip() {
    tooltip.classList.remove("show");
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    animationId = requestAnimationFrame(animate);

    if (isPlaying) {
        // Rotate sun
        sun.rotation.y += options.speed * 0.004;

        // Rotate planets
        planets.forEach((planet) => {
            planet.obj.rotation.y += options.speed * planet.speed;
            planet.mesh.rotation.y += options.speed * planet.selfRotation;
        });
    }

    controls.update();
    renderer.render(scene, camera);
}

init();