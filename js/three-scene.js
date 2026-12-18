import * as THREE from 'https://esm.sh/three@0.169.0';
import { OrbitControls } from 'https://esm.sh/three@0.169.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://esm.sh/three@0.169.0/examples/jsm/loaders/GLTFLoader.js';
import crearGalleta from './Galleta.js';

/**
 * Crea un X-Banner (lona con araña / tripié) usando la imagen que tú pongas.
 * Frente: textura de lona. Reverso: blanco sólido.
 */
const BANNER_TEXTURE_PATH = 'assets/img/lona-ofrenda.png';

function crearBannerArana(texturePath = BANNER_TEXTURE_PATH) {
    const grupo = new THREE.Group();

    const ancho = 1.25;
    const alto = 2.8;
    const inclinacion = -0.14;

    const panel = new THREE.Group();
    panel.rotation.x = inclinacion;
    panel.position.y = alto / 2 + 0.08;
    grupo.add(panel);

    const matNegro = new THREE.MeshStandardMaterial({
        color: 0x18181B,
        metalness: 0.65,
        roughness: 0.35
    });

    const matMetalClaro = new THREE.MeshStandardMaterial({
        color: 0x9CA3AF,
        metalness: 0.85,
        roughness: 0.25
    });

    // Lona con textura SOLO al frente y reverso blanco sólido
    const loader = new THREE.TextureLoader();
    const matLonaFrente = new THREE.MeshStandardMaterial({
        color: 0xF4EFE6,
        roughness: 0.72,
        metalness: 0.05,
        side: THREE.FrontSide
    });

    loader.load(
        texturePath,
        (textura) => {
            textura.colorSpace = THREE.SRGBColorSpace;
            textura.anisotropy = 4;
            matLonaFrente.map = textura;
            matLonaFrente.color.set(0xFFFFFF);
            matLonaFrente.needsUpdate = true;
        },
        undefined,
        () => {
            console.warn(`No se encontró la textura del banner en: ${texturePath}`);
        }
    );

    const geoLona = new THREE.PlaneGeometry(ancho, alto);

    // Cara frontal (tu diseño)
    const lonaFrente = new THREE.Mesh(geoLona, matLonaFrente);
    lonaFrente.position.z = 0.024;
    panel.add(lonaFrente);

    // Cara trasera (blanco sólido, sin textura)
    const matLonaAtras = new THREE.MeshStandardMaterial({
        color: 0xFFFFFF,
        roughness: 0.88,
        metalness: 0.0,
        side: THREE.FrontSide
    });
    const lonaAtras = new THREE.Mesh(geoLona, matLonaAtras);
    lonaAtras.rotation.y = Math.PI;
    lonaAtras.position.z = 0.016;
    panel.add(lonaAtras);

    // Ojillos en las 4 esquinas
    const offsetX = ancho / 2 - 0.07;
    const offsetY = alto / 2 - 0.07;
    const esquinas = [
        [-offsetX,  offsetY],
        [ offsetX,  offsetY],
        [-offsetX, -offsetY],
        [ offsetX, -offsetY]
    ];

    const geoOjillo = new THREE.TorusGeometry(0.032, 0.008, 8, 16);
    esquinas.forEach(([x, y]) => {
        const ojillo = new THREE.Mesh(geoOjillo, matMetalClaro);
        ojillo.position.set(x, y, 0.028);
        panel.add(ojillo);
    });

    // Araña trasera (hub + 4 varillas en X)
    const centroY = -0.15;
    const centroZ = -0.22;

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12), matNegro);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(0, centroY, centroZ);
    panel.add(hub);

    const crearVarilla = (p1, p2, radio = 0.014, material = matNegro) => {
        const inicio = new THREE.Vector3(...p1);
        const fin = new THREE.Vector3(...p2);
        const distancia = inicio.distanceTo(fin);
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, distancia, 10), material);

        mesh.position.copy(inicio).add(fin).multiplyScalar(0.5);
        mesh.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            fin.clone().sub(inicio).normalize()
        );
        return mesh;
    };

    esquinas.forEach(([x, y]) => {
        panel.add(crearVarilla([0, centroY, centroZ], [x, y, -0.01], 0.013, matNegro));
        const gancho = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), matMetalClaro);
        gancho.position.set(x, y, -0.01);
        panel.add(gancho);
    });

    // Patas de apoyo / tripié
    const hubY = alto / 2 + 0.08 + centroY;
    grupo.add(
        crearVarilla([0, hubY, centroZ], [0, 0.02, -1.05], 0.022, matNegro),
        crearVarilla([0, hubY, centroZ], [-0.46, 0.02, -0.05], 0.018, matNegro),
        crearVarilla([0, hubY, centroZ], [0.46, 0.02, -0.05], 0.018, matNegro)
    );

    const gomaTrasera = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.045, 12), matNegro);
    gomaTrasera.position.set(0, 0.022, -1.05);
    grupo.add(gomaTrasera);

    return grupo;
}

function createViewport(containerId, { enableControls = false, autoRotate = true, modelPath = null } = {}) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    container.innerHTML = '';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xF4EFE6);

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 360;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.5, 3.6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = enableControls ? 'none' : 'auto';
    container.appendChild(renderer.domElement);

    // Iluminación con matiz azul/morado sutil para tu paleta
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(4, 6, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xA78BFA, 0.7);
    fillLight.position.set(-4, 2, -3);
    scene.add(fillLight);

    const gridHelper = new THREE.GridHelper(6, 12, 0x3B354A, 0xD8D0C3);
    gridHelper.position.y = -0.85;
    scene.add(gridHelper);

    let targetObject = null;
    const gltfLoader = new GLTFLoader();

    function normalizeObjectSize(obj, desiredSize = 1.65) {
        const box = new THREE.Box3().setFromObject(obj);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        obj.scale.multiplyScalar(desiredSize / maxDim);

        const scaledBox = new THREE.Box3().setFromObject(obj);
        scaledBox.getCenter(center);
        obj.position.sub(center);
    }

    function setTarget(newObject) {
        if (targetObject) {
            scene.remove(targetObject);
        }
        targetObject = newObject;
        scene.add(targetObject);
    }

    function loadModel(source) {
        if (source === 'galleta') {
            const galleta = crearGalleta({ x: 0, y: 0, z: 0 });
            normalizeObjectSize(galleta, 1.5);
            setTarget(galleta);
            return;
        }

        if (source === 'banner') {
            const banner = crearBannerArana(BANNER_TEXTURE_PATH);
            normalizeObjectSize(banner, 1.85);
            setTarget(banner);
            return;
        }

        if (source) {
            gltfLoader.load(
                source,
                (gltf) => {
                    const root = gltf.scene;
                    normalizeObjectSize(root, 1.5);
                    setTarget(root);
                },
                undefined,
                () => {
                    setTarget(createFallbackMesh());
                }
            );
            return;
        }

        setTarget(createFallbackMesh());
    }

    loadModel(modelPath);

    let controls = null;
    if (enableControls) {
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.target.set(0, 0, 0);
        controls.update();
    }

    window.addEventListener('resize', () => {
        const newW = container.clientWidth || 400;
        const newH = container.clientHeight || 360;
        camera.aspect = newW / newH;
        camera.updateProjectionMatrix();
        renderer.setSize(newW, newH);
        if (!controls) {
            camera.lookAt(0, 0, 0);
        }
    });

    function animate() {
        requestAnimationFrame(animate);

        if (targetObject && autoRotate) {
            targetObject.rotation.y += 0.008;
        }

        if (controls) {
            controls.update();
        } else {
            camera.lookAt(0, 0, 0);
        }

        renderer.render(scene, camera);
    }

    animate();

    return { loadModel };
}

function createFallbackMesh() {
    const group = new THREE.Group();

    const geometry = new THREE.BoxGeometry(1.2, 1.2, 1.2);
    const material = new THREE.MeshStandardMaterial({
        color: 0x18181B,
        roughness: 0.35,
        metalness: 0.15
    });
    const cube = new THREE.Mesh(geometry, material);

    const edges = new THREE.EdgesGeometry(geometry);
    const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: 0x7C3AED })
    );

    group.add(cube, line);
    group.position.set(0, 0, 0);
    return group;
}

// 1. Escena en portada
createViewport('canvas-hero', { enableControls: false, autoRotate: true });

// 2. Visor interactivo en la sección 03 (Objetos 3D)
const viewer = createViewport('three-viewer', {
    enableControls: true,
    autoRotate: false,
    modelPath: 'galleta'
});

// 3. Visor interactivo del Banner Araña dentro de 01 // PROS & CONTRAS
createViewport('banner-3d-viewer', {
    enableControls: true,
    autoRotate: false,
    modelPath: 'banner'
});

// Conexión con botones .model-btn en #3d
document.querySelectorAll('.model-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.model-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (viewer) {
            viewer.loadModel(btn.dataset.model);
        }
    });
});