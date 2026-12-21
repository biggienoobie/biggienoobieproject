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

function findPoseNode(pivots, names) {
  for (const name of names) {
    const node = pivots[name];
    if (node && !node.isMesh) return node;
  }
  return null;
}

export function createMario() {
  const group = new THREE.Group();
  group.name = 'Mario (modèle Paper Mario: The Thousand-Year Door)';
  const state = { model: null, pivots: {}, bases: {}, handMeshes: [], poseNodes: {}, ready: false, failed: false, baseY: 0 };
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
      model.traverse(object => {
        if (/^(namida|tears?)$/i.test(object.name)) object.visible = false;
        if (/^Hammer$/i.test(object.name)) object.visible = false;
        if (/^Body$/i.test(object.name) && object.isMesh) object.visible = false;
      });

      // On récupère les pivots d'articulation, pas les maillages eux-mêmes :
      // cela évite de faire tourner les textures autour de leur propre centre.
      state.poseNodes.leftArm = findPoseNode(state.pivots, ['locator_L_arem', 'L_Arme']);
      state.poseNodes.rightArm = findPoseNode(state.pivots, ['locator_R_arem', 'R_Arme']);
      state.poseNodes.leftLeg = findPoseNode(state.pivots, ['locator_L_foot', 'L_Foot_anim', 'L_foot_anim']);
      state.poseNodes.rightLeg = findPoseNode(state.pivots, ['locator_R_foot', 'R_Foot_anim', 'R_foot_anim']);
      state.poseNodes.footAnimator = findPoseNode(state.pivots, ['Foot_anim']);

      model.rotation.set(0, 0, 0);
      model.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const height = Math.max(size.y, 0.001);
      const modelScale = 0.05 / height;
      model.scale.setScalar(modelScale);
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

      const walkPhase = time * 10.5;
      const stride = moving ? Math.sin(walkPhase) : 0;
      const armSwing = moving ? 0.42 : 0;
      const legSwing = moving ? 0.34 : 0;

      const setZ = (node, baseName, amount) => {
        if (!node) return;
        const base = state.bases[baseName] || { z: node.rotation.z };
        node.rotation.z = base.z + amount;
      };

      // Bras opposés aux jambes : chaque côté avance pendant que l'autre recule.
      setZ(state.poseNodes.leftArm, state.poseNodes.leftArm?.name, stride * armSwing);
      setZ(state.poseNodes.rightArm, state.poseNodes.rightArm?.name, -stride * armSwing);
      setZ(state.poseNodes.leftLeg, state.poseNodes.leftLeg?.name, -stride * legSwing);
      setZ(state.poseNodes.rightLeg, state.poseNodes.rightLeg?.name, stride * legSwing);

      // Certains exports du modèle regroupent les pieds sous un pivot commun.
      // On ne l'anime que si aucun pivot de jambe séparé n'a été trouvé.
      if (state.poseNodes.footAnimator && !state.poseNodes.leftLeg && !state.poseNodes.rightLeg) {
        const base = state.bases[state.poseNodes.footAnimator.name];
        state.poseNodes.footAnimator.rotation.z = base.z + (moving ? stride * 0.12 : 0);
      }

      // Attente : respiration discrète et petit redressement occasionnel
      // sur la pointe des pieds, puis retour à la pose neutre.
      const idlePulse = Math.pow(Math.max(0, Math.sin(time * 0.78 - 1.1)), 10);
      const idleBreath = moving ? 0 : Math.sin(time * 2.1) * 0.008;
      const toeRise = moving ? 0 : idlePulse * 0.006;
      if (state.pivots.Head) {
        const base = state.bases.Head;
        state.pivots.Head.rotation.x = base.x + Math.sin(time * 2.1) * 0.012;
      }

      const walkBob = moving ? Math.abs(Math.sin(walkPhase)) * 0.003 : 0;
      state.model.position.y = state.baseY + idleBreath + toeRise + walkBob + (jumping ? 0.025 : 0);
    }
  };
}
