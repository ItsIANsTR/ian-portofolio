
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
const container = document.getElementById('viewer');

// =====================================
// SCENE
// =====================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0c10);

// =====================================
// CAMERA
// =====================================

const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

camera.position.set(4, 3, 5);

// =====================================
// RENDERER
// =====================================

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(
    container.clientWidth,
    container.clientHeight
);

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

container.appendChild(renderer.domElement);

// =====================================
// STUDIO LIGHTING
// =====================================

// Ambient Light
const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);

// Main Light
const mainLight = new THREE.DirectionalLight(0xffffff, 3);
mainLight.position.set(4, 6, 5);
mainLight.castShadow = true;
scene.add(mainLight);

// Fill Light
const fillLight = new THREE.DirectionalLight(0xaaaaff, 2);
fillLight.position.set(-5, 2, 3);
scene.add(fillLight);

// Rim Light
const rimLight = new THREE.DirectionalLight(0xa477ff, 3);
rimLight.position.set(-3, 4, -5);
scene.add(rimLight);
// Animated Rim Light
const rimLight2 = new THREE.PointLight(
    0xa477ff,
    18,
    10
);

rimLight2.position.set(-3, 2, -3);
scene.add(rimLight2);


 // Cinematic Spotlight
const spotlight = new THREE.SpotLight(
    0xffffff,
    35,
    20,
    Math.PI / 5,
    0.5,
    1
);

spotlight.position.set(2, 7, 4);
spotlight.target.position.set(0, 0, 0);

spotlight.castShadow = true;

scene.add(spotlight);
scene.add(spotlight.target);


// =====================================
// FLOATING PARTICLES SYSTEM
// =====================================

function createParticleLayer(
    count,
    color,
    size,
    opacity,
    minSpeed,
    maxSpeed
) {
    const geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 12;
        positions[i * 3 + 1] = Math.random() * 6 - 2;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 12;

        speeds[i] = minSpeed + Math.random() * (maxSpeed - minSpeed);
    }

    geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3)
    );

    const material = new THREE.PointsMaterial({
        color,
        size,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    return {
        geometry,
        count,
        speeds
    };
}

// Purple Particles
const purpleParticles = createParticleLayer(
    130,
    0xa477ff,
    0.045,
    0.75,
    0.0015,
    0.006
);

// White Particles
const whiteParticles = createParticleLayer(
    70,
    0xffffff,
    0.025,
    0.5,
    0.001,
    0.004
);

// =====================================
// CONTROLS
// =====================================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Camera Animation
let cameraAnimation = null;

// =====================================
// GLB LOADER
// =====================================

const dracoLoader = new DRACOLoader();

dracoLoader.setDecoderPath(
    'https://www.gstatic.com/draco/versioned/decoders/1.5.7/'
);

const loader = new GLTFLoader();

loader.setDRACOLoader(dracoLoader);

loader.load(
    './models/horse%20statue%20optimized.glb',

    function (gltf) {

        const horse = gltf.scene;

        // Calculate Model Size
        const box = new THREE.Box3().setFromObject(horse);
        const size = box.getSize(new THREE.Vector3());

        const maxDimension = Math.max(
            size.x,
            size.y,
            size.z
        );

        // Scale Model
        if (maxDimension > 0) {
            horse.scale.setScalar(3 / maxDimension);
        }

        // Center Model
        const newBox = new THREE.Box3().setFromObject(horse);
        const center = newBox.getCenter(new THREE.Vector3());

        horse.position.sub(center);

        scene.add(horse);
// =====================================
// MATERIAL CUSTOMIZATION
// =====================================

const originalMaterials = [];

horse.traverse((object) => {
    if (object.isMesh) {
        const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

        materials.forEach((material) => {
            originalMaterials.push({
                material,
                color: material.color?.clone(),
                metalness: material.metalness,
                roughness: material.roughness
            });
        });
    }
});

const modelColor = document.getElementById('modelColor');
const metalness = document.getElementById('metalness');
const roughness = document.getElementById('roughness');

const metalnessValue = document.getElementById('metalnessValue');
const roughnessValue = document.getElementById('roughnessValue');

// Change Base Color
modelColor.addEventListener('input', () => {
    originalMaterials.forEach(({ material }) => {
        if (material.color) {
            material.color.set(modelColor.value);
        }
    });
});

// Change Metalness
metalness.addEventListener('input', () => {
    const value = Number(metalness.value);

    originalMaterials.forEach(({ material }) => {
        if ('metalness' in material) {
            material.metalness = value;
        }
    });

    metalnessValue.textContent = value.toFixed(2);
});

// Change Roughness
roughness.addEventListener('input', () => {
    const value = Number(roughness.value);

    originalMaterials.forEach(({ material }) => {
        if ('roughness' in material) {
            material.roughness = value;
        }
    });

    roughnessValue.textContent = value.toFixed(2);
});

// Reset Material
document.getElementById('resetMaterial').addEventListener('click', () => {
    originalMaterials.forEach((item) => {
        if (item.color) {
            item.material.color.copy(item.color);
        }

        if (item.metalness !== undefined) {
            item.material.metalness = item.metalness;
        }

        if (item.roughness !== undefined) {
            item.material.roughness = item.roughness;
        }
    });

    modelColor.value = '#ffffff';
    metalness.value = 0;
    roughness.value = 0.5;

    metalnessValue.textContent = '0.00';
    roughnessValue.textContent = '0.50';
});

        // Loading Screen
        const loadingScreen = document.getElementById('loading');

        setTimeout(() => {

            cameraAnimation = {
                start: performance.now(),
                duration: 1800,
                from: camera.position.clone(),
                to: new THREE.Vector3(4, 3, 5)
            };

            loadingScreen.style.opacity = '0';

            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 400);

        }, 1500);


        // STUDIO GROUND

        const groundGeometry = new THREE.PlaneGeometry(20, 20);

        const ground = new Reflector(groundGeometry, {
            clipBias: 0.003,
            textureWidth: window.innerWidth * window.devicePixelRatio,
            textureHeight: window.innerHeight * window.devicePixelRatio,
            color: 0x777777
        });

        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -1.49;

        scene.add(ground);

        // =====================================
        // EXHIBITION PEDESTAL
        // =====================================

        const pedestalGeometry = new THREE.CylinderGeometry(
            1.2,
            1.35,
            0.35,
            64
        );

        const pedestalMaterial = new THREE.MeshStandardMaterial({
            color: 0x25212f,
            roughness: 0.4,
            metalness: 0.5
        });

        const pedestal = new THREE.Mesh(
            pedestalGeometry,
            pedestalMaterial
        );

        pedestal.position.y = -1.5;
        pedestal.castShadow = true;
        pedestal.receiveShadow = true;

        scene.add(pedestal);

        // =====================================
        // PURPLE ACCENT RING
        // =====================================

        const ringGeometry = new THREE.TorusGeometry(
            1.22,
            0.025,
            12,
            80
        );

        const ringMaterial = new THREE.MeshStandardMaterial({
            color: 0xa477ff,
            emissive: 0x5a24a8,
            emissiveIntensity: 1.5,
            metalness: 0.7,
            roughness: 0.3
        });

        const ring = new THREE.Mesh(
            ringGeometry,
            ringMaterial
        );

        ring.rotation.x = Math.PI / 2;
        ring.position.y = -1.32;

        scene.add(ring);

        // =====================================
        // CAMERA INITIAL SETUP
        // =====================================

        controls.target.set(0, 0, 0);
        camera.position.set(6, 4, 8);
        controls.update();

        cameraAnimation = null;

        // =====================================
        // MODEL SHADOWS
        // =====================================

        horse.traverse((object) => {
            if (object.isMesh) {
                object.castShadow = true;
                object.receiveShadow = true;
            }
        });

        controls.update();

        console.log('Horse GLB loaded successfully!');
    },

    undefined,

    function (error) {
        console.error('Failed to load GLB:', error);
    }
);


// =====================================
// LIGHTING CONTROL PANEL
// =====================================

const lightIntensity = document.getElementById('lightIntensity');
const rimIntensity = document.getElementById('rimIntensity');

const lightValue = document.getElementById('lightValue');
const rimValue = document.getElementById('rimValue');

lightIntensity.addEventListener('input', () => {
    mainLight.intensity = Number(lightIntensity.value);
    lightValue.textContent = Number(lightIntensity.value).toFixed(1);
});

rimIntensity.addEventListener('input', () => {
    rimLight.intensity = Number(rimIntensity.value);
    rimValue.textContent = Number(rimIntensity.value).toFixed(1);
});



// =====================================
// ENVIRONMENT PRESETS
// =====================================

let lightingTransition = null;

const presets = {
    dark: {
        background: 0x0c0c10,
        ambient: 1.5,
        main: 1,
        fill: 2,
        fillColor: 0xaaaaff,
        rim: 3,
        rimColor: 0xa477ff,
        spotlight: 35,
        rim2: 18
    },

    purple: {
        background: 0x10091f,
        ambient: 1.2,
        main: 1.4,
        fill: 2.5,
        fillColor: 0x8060ff,
        rim: 5,
        rimColor: 0xa477ff,
        spotlight: 28,
        rim2: 25
    },

    clean: {
        background: 0xe8eaf0,
        ambient: 2.2,
        main: 3.5,
        fill: 1.5,
        fillColor: 0xffffff,
        rim: 0.8,
        rimColor: 0xb8c8ff,
        spotlight: 18,
        rim2: 2
    }
};

// Apply Preset
function applyPreset(name) {
    const preset = presets[name];

    if (!preset) return;

    lightingTransition = {
        start: performance.now(),
        duration: 1400,

        from: {
            background: scene.background.clone(),
            ambient: ambientLight.intensity,
            main: mainLight.intensity,
            fill: fillLight.intensity,
            fillColor: fillLight.color.clone(),
            rim: rimLight.intensity,
            rimColor: rimLight.color.clone(),
            spotlight: spotlight.intensity,
            rim2: rimLight2.intensity
        },

        to: {
            background: new THREE.Color(preset.background),
            ambient: preset.ambient,
            main: preset.main,
            fill: preset.fill,
            fillColor: new THREE.Color(preset.fillColor),
            rim: preset.rim,
            rimColor: new THREE.Color(preset.rimColor),
            spotlight: preset.spotlight,
            rim2: preset.rim2
        }
    };
}

// Smooth Lighting Transition
function updateLightingTransition() {
    if (!lightingTransition) return;

    const transition = lightingTransition;

    const elapsed = performance.now() - transition.start;

    const progress = Math.min(
        elapsed / transition.duration,
        1
    );

    const eased = progress * progress * (3 - 2 * progress);

    const from = transition.from;
    const to = transition.to;

    scene.background.copy(from.background).lerp(
        to.background,
        eased
    );

    ambientLight.intensity = THREE.MathUtils.lerp(
        from.ambient, to.ambient, eased
    );

    mainLight.intensity = THREE.MathUtils.lerp(
        from.main, to.main, eased
    );

    fillLight.intensity = THREE.MathUtils.lerp(
        from.fill, to.fill, eased
    );

    rimLight.intensity = THREE.MathUtils.lerp(
        from.rim, to.rim, eased
    );

    spotlight.intensity = THREE.MathUtils.lerp(
        from.spotlight, to.spotlight, eased
    );

    rimLight2.intensity = THREE.MathUtils.lerp(
        from.rim2, to.rim2, eased
    );

    fillLight.color.copy(from.fillColor).lerp(
        to.fillColor,
        eased
    );

    rimLight.color.copy(from.rimColor).lerp(
        to.rimColor,
        eased
    );

    // Update Lighting Sliders
    lightIntensity.value = mainLight.intensity;
    rimIntensity.value = rimLight.intensity;

    lightValue.textContent = mainLight.intensity.toFixed(1);
    rimValue.textContent = rimLight.intensity.toFixed(1);

    if (progress >= 1) {
        lightingTransition = null;
    }
}

// Preset Buttons
document.querySelectorAll('[data-preset]').forEach(button => {
    button.addEventListener('click', () => {
        applyPreset(button.dataset.preset);
    });
});

// =====================================
// AUTO ROTATE
// =====================================

const rotateBtn = document.getElementById('rotateBtn');

rotateBtn.addEventListener('click', () => {

    controls.autoRotate = !controls.autoRotate;

    rotateBtn.textContent = controls.autoRotate
        ? 'Auto Rotate: ON'
        : 'Auto Rotate: OFF';

});

// =====================================
// RESET VIEW
// =====================================

const resetBtn = document.getElementById('resetBtn');

resetBtn.addEventListener('click', () => {
    controls.reset();
});

// =====================================
// PARTICLE ANIMATION
// =====================================

function updateParticles(layer) {

    const positions = layer.geometry.attributes.position.array;

    for (let i = 0; i < layer.count; i++) {

        positions[i * 3 + 1] += layer.speeds[i];

        if (positions[i * 3 + 1] > 4) {
            positions[i * 3 + 1] = -2;
        }

    }

    layer.geometry.attributes.position.needsUpdate = true;
}

// =====================================
// MAIN ANIMATION
// =====================================

function animate() {

    requestAnimationFrame(animate);

    // Camera Animation
    if (cameraAnimation) {

        const elapsed = performance.now() - cameraAnimation.start;

        const progress = Math.min(
            elapsed / cameraAnimation.duration,
            1
        );

        const eased = 1 - Math.pow(1 - progress, 3);

        camera.position.lerpVectors(
            cameraAnimation.from,
            cameraAnimation.to,
            eased
        );

        if (progress >= 1) {
            camera.position.copy(cameraAnimation.to);
            cameraAnimation = null;
            controls.saveState();
        }
    }

    // Animate Particle Layers
    updateParticles(purpleParticles);
    updateParticles(whiteParticles);


// Animate Rim Light
const time = performance.now() * 0.0005;

rimLight2.position.x = Math.cos(time) * 3;
rimLight2.position.z = Math.sin(time) * 3;
rimLight2.position.y = 2 + Math.sin(time * 2) * 0.5;
updateLightingTransition();
    controls.update();

    renderer.render(scene, camera);
}

animate();

// =====================================
// RESPONSIVE
// =====================================

window.addEventListener('resize', () => {

    camera.aspect = container.clientWidth / container.clientHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

});

// =====================================
// FULLSCREEN BUTTON
// =====================================

const fullscreenBtn = document.getElementById('fullscreenBtn');

fullscreenBtn.addEventListener('click', () => {

    const viewerContainer = document.querySelector('.viewer-container');

    if (!document.fullscreenElement) {
        viewerContainer.requestFullscreen();
    } else {
        document.exitFullscreen();
    }

});

document.addEventListener('fullscreenchange', () => {

    fullscreenBtn.textContent = document.fullscreenElement
        ? 'Exit Fullscreen'
        : 'Fullscreen';

});
