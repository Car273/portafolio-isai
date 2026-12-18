import * as THREE from 'https://esm.sh/three@0.169.0';

export default function crearGalleta({ x = 0, y = 0, z = 0 } = {}) {
    const galletaGrupo = new THREE.Group();

    // COLOR 1 - Base de la galleta
    const material01 = new THREE.MeshStandardMaterial({
        color: 0xf3b056,
        roughness: 0.75,
        metalness: 0.05,
        side: THREE.DoubleSide
    });

    // GALLETA
    const geometry01 = new THREE.CylinderGeometry(5, 5, 0.8, 30);
    const mesh01 = new THREE.Mesh(geometry01, material01);
    mesh01.position.set(0, 3, 0);
    galletaGrupo.add(mesh01);

    // COLOR 2 - Chispas de chocolate
    const material02 = new THREE.MeshStandardMaterial({
        color: 0x7a2c18,
        roughness: 0.45,
        metalness: 0.1,
        side: THREE.DoubleSide
    });

    // CHISPAS
    const geometry02 = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 20);

    const posicionesChispas = [
        [-2, 3.5, -1.5],
        [1.5, 3.5, -2],
        [2, 3.5, 1.8],
        [-0.5, 3.5, 0.2],
        [-1.8, 3.5, 2.2],
        [2.5, 3.5, -0.5],
        [-3, 3.5, 0],
        [0, 3.5, -3],
        [0.8, 3.5, 3.2],
        [-2.5, 3.5, -3]
    ];

    posicionesChispas.forEach(([cx, cy, cz]) => {
        const chispa = new THREE.Mesh(geometry02, material02);
        chispa.position.set(cx, cy, cz);
        galletaGrupo.add(chispa);
    });

    // Escala chica estilo mazapán
    galletaGrupo.scale.set(0.08, 0.08, 0.08);

    // Posición global del grupo
    galletaGrupo.position.set(x, y, z);

    return galletaGrupo;
}