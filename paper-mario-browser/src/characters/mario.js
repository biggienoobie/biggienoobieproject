import * as THREE from 'three';
import { ColladaLoader } from 'three/addons/loaders/ColladaLoader.js';
import { unzipSync, strFromU8 } from 'fflate';

const ARCHIVE_URL = `${import.meta.env.BASE_URL}assets/mario_model_assets.zip`;

function bytesToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function textureDataUrl(bytes, filename) {
  const mime = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'application/octet-stream';
  return `data:${mime};base64,${bytesToBase64(bytes)}`;
}

export function createMario() {
  const group = new THREE.Group();
  group.name = 'Mario (modèle Paper Mario: The Thousand-Year Door)';
  const state = { model: null, pivots: {}, bases: {}, ready: false, failed: false };
  const loader = new ColladaLoader();

  const ready = fetch(ARCHIVE_URL)
    .then(response => {
      if (!response.ok) throw new Error(`Archive Mario introuvable (HTTP ${response.status})`);
      return response.arrayBuffer();
    })
    .then(buffer => {
      const files = unzipSync(new Uint8Array(buffer));
      const daeBytes = files['mario/a_mario_tri.dae'];
      if (!daeBytes) throw new Error('Le fichier a_mario_tri.dae est absent de l’archive.');

      let daeText = strFromU8(daeBytes);
      daeText = daeText.replace(
        /(<library_images>[\s\S]*?<\/library_images>)/,
        block => block.replace(/(<init_from>)([^<]+)(<\/init_from>)/g, (match, before, filename, after) => {
          const cleanName = filename.split('/').pop();
          const texture = files[`mario/${cleanName}`];
          if (!texture) {
            console.warn(`Texture Mario manquante : ${cleanName}`);
            return match;
          }
          return before + textureDataUrl(texture, cleanName) + after;
        })
      );

      const asset = loader.parse(daeText, '');
      const model = asset.scene;
      model.name = 'Mario - modèle GameCube';
      model.traverse(object => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => {
            if (material.map) material.map.colorSpace = THREE.SRGBColorSpace;
            material.side = THREE.DoubleSide;
            material.needsUpdate = true;
          });
        }
        if (object.name) {
          state.pivots[object.name] = object;
          state.bases[object.name] = {
            x: object.rotation.x, y: object.rotation.y, z: object.rotation.z
          };
        }
      });

      // Oriente d'abord le modèle, puis calcule ses dimensions dans son orientation finale.
      // Une hauteur d'environ 1,45 unité correspond à la taille du héros dans le village.
      model.rotation.y = Math.PI / 2;
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const height = Math.max(size.y, 0.001);
      const modelScale = 1.45 / height;
      model.scale.setScalar(modelScale);

      // Centre Mario sur l'axe du chemin et pose précisément ses pieds sur le sol.
      model.position.set(
        -(bounds.min.x + bounds.max.x) * 0.5 * modelScale,
        -bounds.min.y * modelScale,
        -(bounds.min.z + bounds.max.z) * 0.5 * modelScale
      );
      group.add(model);
      state.model = model;
      state.ready = true;
      return model;
    })
    .catch(error => {
      state.failed = true;
      console.error('Impossible de charger le modèle 3D de Mario :', error);
      return null;
    });

  return {
    group,
    ready,
    get failed() { return state.failed; },
    update(time, moving, jumping) {
      if (!state.ready || !state.model) return;
      const swing = moving ? Math.sin(time * 11.5) * 0.16 : 0;
      const leftArm = state.pivots.locator_L_arem;
      const rightArm = state.pivots.locator_R_arem;
      const foot = state.pivots.Foot_anim;
      if (leftArm) leftArm.rotation.z = state.bases.locator_L_arem.z + swing;
      if (rightArm) rightArm.rotation.z = state.bases.locator_R_arem.z - swing;
      if (foot) foot.rotation.x = state.bases.Foot_anim.x + (moving ? swing * 0.35 : 0);
      if (state.pivots.Head) {
        state.pivots.Head.rotation.x = state.bases.Head.x + Math.sin(time * 2.4) * 0.018;
      }
      state.model.position.y = moving ? Math.abs(Math.sin(time * 11.5)) * 0.018 : 0;
      if (jumping) state.model.position.y += 0.025;
    }
  };
}
