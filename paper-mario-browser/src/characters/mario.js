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
  const state = { model: null, pivots: {}, bases: {}, handMeshes: [], ready: false, failed: false, baseY: 0 };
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
            if (material.map) {
              material.map.colorSpace = THREE.SRGBColorSpace;
              material.map.premultiplyAlpha = false;
              material.map.needsUpdate = true;
            }
            // Textures découpées : les pixels transparents ne doivent jamais
            // écrire dans le depth buffer et provoquer des scintillements.
            material.transparent = false;
            material.alphaTest = 0.08;
            material.depthWrite = true;
            material.polygonOffset = true;
            material.polygonOffsetFactor = -1;
            material.polygonOffsetUnits = -1;
            material.side = THREE.DoubleSide;
            material.needsUpdate = true;
          });
          if (/^(L_Hand|R_Hand)$/i.test(object.name)) {
            object.renderOrder = 20;
            state.handMeshes.push(object);
          }
        }
        if (object.name) {
          state.pivots[object.name] = object;
          state.bases[object.name] = {
            x: object.rotation.x, y: object.rotation.y, z: object.rotation.z
          };
        }
      });

      // Les éléments contextuels ne font pas partie de la pose neutre.
      // Les larmes restent masquées hors de leur animation dédiée ; le modèle
      // de marteau est masqué au repos pour ne pas flotter à côté du personnage.
      model.traverse(object => {
        if (/^(namida|tears?)$/i.test(object.name)) object.visible = false;
        if (/^Hammer$/i.test(object.name)) object.visible = false;
        // Body est le doublon statique complet qui recouvre les pièces articulées.
        if (/^Body$/i.test(object.name) && object.isMesh) object.visible = false;
      });

      // Les plans du modèle original sont déjà orientés vers l'avant.
      // Une rotation de 90° les mettait de profil, donc presque sur la tranche
      // depuis la caméra du jeu. On conserve ici l'orientation native.
      model.rotation.set(0, 0, 0);
      model.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const height = Math.max(size.y, 0.001);
      const modelScale = 0.05 / height;
      model.scale.setScalar(modelScale);

      // Centre le modèle et mémorise sa hauteur de base pour que le cycle de marche
      // ne réinitialise pas son placement au sol.
      model.position.set(
        -(bounds.min.x + bounds.max.x) * 0.5 * modelScale,
        -bounds.min.y * modelScale,
        -(bounds.min.z + bounds.max.z) * 0.5 * modelScale
      );
      state.baseY = model.position.y;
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
      const bob = moving ? Math.abs(Math.sin(time * 11.5)) * 0.018 : 0;
      state.model.position.y = state.baseY + bob + (jumping ? 0.025 : 0);
    }
  };
}
