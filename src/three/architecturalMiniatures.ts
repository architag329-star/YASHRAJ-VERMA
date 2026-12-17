import * as THREE from 'three';
import { MiniatureArchetype } from '../types/portfolio';
import {
  createBoardConcreteTexture,
  createCenterPastelDialTexture,
  createCurtainMullionTexture,
  createGlassBlockTexture,
  createStripedBeddingTexture,
  createWoodPlankTexture,
} from './proceduralTextures';

export interface MiniatureMaterials {
  museumBoard: THREE.MeshStandardMaterial;
  warmPlaster: THREE.MeshStandardMaterial;
  softWallBlue: THREE.MeshStandardMaterial;
  deepNavyWall: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  boardConcrete: THREE.MeshStandardMaterial;
  oakFloor: THREE.MeshStandardMaterial;
  basswood: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  curtainGlass: THREE.MeshPhysicalMaterial;
  waterPool: THREE.MeshPhysicalMaterial;
  glassBlock: THREE.MeshStandardMaterial;
  bedding: THREE.MeshStandardMaterial;
  upholstery: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  warmLamp: THREE.MeshStandardMaterial;
  accentRoof: THREE.MeshStandardMaterial;
  plinth: THREE.MeshStandardMaterial;
}

export function createMiniatureMaterialSet(isSoftwareGl: boolean): MiniatureMaterials {
  const plankTex = createWoodPlankTexture();
  const glassBlockTex = createGlassBlockTexture();
  const beddingTex = createStripedBeddingTexture();
  const concreteTex = createBoardConcreteTexture();
  const curtainTex = createCurtainMullionTexture();

  return {
    museumBoard: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.68,
      metalness: 0.02,
    }),
    warmPlaster: new THREE.MeshStandardMaterial({
      color: 0xf2ebe1,
      roughness: 0.84,
      metalness: 0.0,
    }),
    softWallBlue: new THREE.MeshStandardMaterial({
      color: 0xe8eff7,
      roughness: 0.78,
      metalness: 0.02,
    }),
    deepNavyWall: new THREE.MeshStandardMaterial({
      color: 0x3b4d63,
      roughness: 0.72,
      metalness: 0.05,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xe4e8ee,
      roughness: 0.84,
      metalness: 0.04,
    }),
    boardConcrete: new THREE.MeshStandardMaterial({
      map: concreteTex,
      roughness: 0.82,
      metalness: 0.05,
    }),
    oakFloor: new THREE.MeshStandardMaterial({
      map: plankTex,
      roughness: 0.58,
      metalness: 0.02,
    }),
    basswood: new THREE.MeshStandardMaterial({
      color: 0xc99664,
      roughness: 0.55,
      metalness: 0.04,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xeef3f0,
      roughness: 0.08,
      metalness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.52 : 0.88,
      ior: 1.5,
      thickness: 0.15,
      clearcoat: 1.0,
    }),
    curtainGlass: new THREE.MeshPhysicalMaterial({
      map: curtainTex,
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.82,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
    }),
    waterPool: new THREE.MeshPhysicalMaterial({
      color: 0x649ab8,
      roughness: 0.06,
      metalness: 0.12,
      transparent: true,
      opacity: 0.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
    glassBlock: new THREE.MeshStandardMaterial({
      map: glassBlockTex,
      emissive: 0xeef6fc,
      emissiveIntensity: 0.22,
      roughness: 0.22,
      metalness: 0.05,
    }),
    bedding: new THREE.MeshStandardMaterial({
      map: beddingTex,
      roughness: 0.88,
      metalness: 0.0,
    }),
    upholstery: new THREE.MeshStandardMaterial({
      color: 0x6f8fb3,
      roughness: 0.82,
      metalness: 0.0,
    }),
    metal: new THREE.MeshStandardMaterial({
      color: 0x2c3846,
      roughness: 0.3,
      metalness: 0.78,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd9ad62,
      roughness: 0.26,
      metalness: 0.85,
    }),
    foliage: new THREE.MeshStandardMaterial({
      color: 0x6d995c,
      roughness: 0.84,
      metalness: 0.0,
    }),
    warmLamp: new THREE.MeshStandardMaterial({
      color: 0xfff3d6,
      emissive: 0xffd28a,
      emissiveIntensity: 0.9,
      roughness: 0.35,
    }),
    accentRoof: new THREE.MeshStandardMaterial({
      color: 0x6342eb,
      roughness: 0.42,
      metalness: 0.18,
    }),
    plinth: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.46,
      metalness: 0.05,
    }),
  };
}

function addBox(
  group: THREE.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addPlant(group: THREE.Group, mats: MiniatureMaterials, x: number, y: number, z: number, scale = 1) {
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055 * scale, 0.042 * scale, 0.09 * scale, 12),
    mats.warmPlaster,
  );
  pot.position.set(x, y + 0.045 * scale, z);
  pot.castShadow = true;
  group.add(pot);

  const bush = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.095 * scale, 1),
    mats.foliage,
  );
  bush.position.set(x, y + 0.14 * scale, z);
  bush.castShadow = true;
  group.add(bush);
}

export function buildArchitecturalMiniature(
  archetype: MiniatureArchetype,
  mats: MiniatureMaterials,
): THREE.Group {
  const group = new THREE.Group();

  // Tactile rounded plinth slab
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 1.42), mats.plinth);
  plinth.position.set(0, 0.04, 0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.025, 1.44), mats.basswood);
  trim.position.set(0, 0.012, 0);
  group.add(trim);

  const baseY = 0.08;

  switch (archetype) {
    // 1. BEDROOM SUITE (Matches reference diorama: curved divider, glass block wall, wood floor, striped bed, pendant globe)
    case 'bedroom_suite': {
      // Warm oak floor & soft cream rug
      addBox(group, 1.36, 0.03, 1.3, 0, baseY, 0, mats.oakFloor, false);
      addBox(group, 0.92, 0.012, 0.86, 0.06, baseY + 0.03, 0.1, mats.warmPlaster, false);

      // Isometric back walls (back-left & back-right)
      addBox(group, 1.36, 0.72, 0.06, 0, baseY + 0.03, -0.62, mats.softWallBlue);
      addBox(group, 0.06, 0.72, 1.3, 0.65, baseY + 0.03, 0, mats.softWallBlue);

      // Recessed reeded glass-block daylight wall section
      addBox(group, 0.64, 0.54, 0.04, -0.22, baseY + 0.12, -0.59, mats.glassBlock, false);

      // Signature curved architectural privacy divider on the left
      const curveShape = new THREE.Shape();
      curveShape.absarc(0, 0, 0.42, Math.PI * 0.55, Math.PI * 1.15, false);
      curveShape.absarc(0, 0, 0.36, Math.PI * 1.15, Math.PI * 0.55, true);
      curveShape.closePath();
      const curvedWall = new THREE.Mesh(
        new THREE.ExtrudeGeometry(curveShape, { depth: 0.68, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01 }),
        mats.softWallBlue,
      );
      curvedWall.rotation.x = -Math.PI / 2;
      curvedWall.position.set(-0.24, baseY + 0.03, 0.05);
      curvedWall.castShadow = true;
      group.add(curvedWall);

      // Bed frame, headboard, striped duvet, pillows & foot bench
      addBox(group, 0.56, 0.34, 0.045, 0.36, baseY + 0.03, -0.22, mats.basswood); // headboard
      addBox(group, 0.54, 0.14, 0.64, 0.14, baseY + 0.04, -0.04, mats.basswood); // bed frame
      addBox(group, 0.5, 0.12, 0.58, 0.14, baseY + 0.16, -0.04, mats.bedding); // striped duvet
      // Twin pillows
      addBox(group, 0.2, 0.07, 0.14, 0.03, baseY + 0.26, -0.22, mats.museumBoard);
      addBox(group, 0.2, 0.07, 0.14, 0.25, baseY + 0.26, -0.22, mats.museumBoard);
      // Upholstered foot bench
      addBox(group, 0.42, 0.12, 0.15, 0.14, baseY + 0.05, 0.39, mats.upholstery);

      // Nightstands & glowing lamps
      addBox(group, 0.14, 0.18, 0.14, -0.24, baseY + 0.03, -0.24, mats.basswood);
      const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.11, 12), mats.warmLamp);
      lampStand.position.set(-0.24, baseY + 0.26, -0.24);
      group.add(lampStand);

      // Hanging pendant globe lamp
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 8), mats.metal);
      cord.position.set(-0.08, baseY + 0.62, 0.06);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.08, 18, 18), mats.warmLamp);
      globe.position.set(-0.08, baseY + 0.48, 0.06);
      group.add(cord, globe);

      // Framed wall art on right wall
      addBox(group, 0.02, 0.24, 0.2, 0.61, baseY + 0.34, -0.1, mats.basswood, false);
      addBox(group, 0.025, 0.18, 0.14, 0.605, baseY + 0.37, -0.1, mats.warmPlaster, false);
      break;
    }

    // 2. ROOFTOP TERRACE (Two-tier indoor/outdoor pavilion with wooden pergola, glass railings, lounge & planters)
    case 'rooftop_terrace': {
      // Ground dining room shell
      addBox(group, 1.32, 0.03, 1.26, 0, baseY, 0, mats.concrete, false);
      addBox(group, 0.9, 0.36, 0.85, 0.15, baseY + 0.03, -0.15, mats.museumBoard);
      addBox(group, 0.82, 0.3, 0.04, 0.15, baseY + 0.06, 0.28, mats.glass, false);
      // Lower dining table inside glass
      addBox(group, 0.32, 0.12, 0.22, 0.15, baseY + 0.03, 0.05, mats.basswood);

      // Upper rooftop terrace deck slab
      const deckY = baseY + 0.4;
      addBox(group, 1.3, 0.05, 1.24, 0, deckY - 0.02, 0, mats.warmPlaster);

      // Timber pergola beams & posts
      for (let px of [-0.54, 0.54]) {
        for (let pz of [-0.5, 0.02]) {
          addBox(group, 0.04, 0.36, 0.04, px, deckY + 0.03, pz, mats.basswood);
        }
      }
      for (let b = -3; b <= 3; b++) {
        addBox(group, 1.16, 0.028, 0.03, 0, deckY + 0.38, -0.24 + b * 0.09, mats.basswood);
      }

      // Frameless glass perimeter balustrades
      addBox(group, 1.24, 0.18, 0.02, 0, deckY + 0.03, 0.58, mats.glass, false);
      addBox(group, 0.02, 0.18, 1.16, -0.61, deckY + 0.03, 0, mats.glass, false);

      // Sun loungers & rooftop café table
      addBox(group, 0.22, 0.08, 0.36, -0.24, deckY + 0.03, -0.18, mats.warmPlaster);
      addBox(group, 0.22, 0.08, 0.36, 0.24, deckY + 0.03, -0.18, mats.warmPlaster);
      addBox(group, 0.24, 0.1, 0.24, 0, deckY + 0.03, 0.24, mats.basswood);

      // Planter foliage corners
      addPlant(group, mats, -0.48, deckY + 0.03, 0.44, 0.9);
      addPlant(group, mats, 0.48, deckY + 0.03, 0.44, 0.9);
      break;
    }

    // 3. LIVING LOUNGE (Curved bouclé sofa, walnut library wall, coffee table, arc floor lamp)
    case 'living_lounge': {
      addBox(group, 1.36, 0.03, 1.3, 0, baseY, 0, mats.oakFloor, false);
      // Area rug
      const rug = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.012, 32), mats.warmPlaster);
      rug.position.set(-0.04, baseY + 0.036, 0.06);
      group.add(rug);

      // Isometric walls
      addBox(group, 1.36, 0.7, 0.06, 0, baseY + 0.03, -0.62, mats.deepNavyWall);
      addBox(group, 0.06, 0.7, 1.3, 0.65, baseY + 0.03, 0, mats.museumBoard);

      // Walnut media & bookshelf unit along back wall
      addBox(group, 0.95, 0.14, 0.18, 0.08, baseY + 0.03, -0.48, mats.basswood);
      addBox(group, 0.56, 0.34, 0.03, 0.08, baseY + 0.24, -0.56, mats.metal, false); // wall TV / media screen
      // Vertical book bays
      for (let s = 0; s < 3; s++) {
        addBox(group, 0.26, 0.025, 0.16, -0.46, baseY + 0.16 + s * 0.16, -0.48, mats.basswood);
      }

      // Curved sofa (approximated cleanly with 3 angled cushioned segments)
      const sofaAngles = [-0.45, 0, 0.45];
      sofaAngles.forEach((ang, i) => {
        const seg = new THREE.Group();
        addBox(seg, 0.32, 0.14, 0.24, 0, 0, 0, mats.warmPlaster);
        addBox(seg, 0.32, 0.22, 0.06, 0, 0.06, 0.1, mats.upholstery);
        seg.position.set(-0.28 + i * 0.26, baseY + 0.04, 0.26 - Math.abs(i - 1) * 0.06);
        seg.rotation.y = ang * 0.5;
        group.add(seg);
      });

      // Round coffee table
      const coffeeTable = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.09, 24), mats.concrete);
      coffeeTable.position.set(0.02, baseY + 0.075, -0.02);
      coffeeTable.castShadow = true;
      group.add(coffeeTable);

      // Warm arc floor lamp
      addBox(group, 0.04, 0.5, 0.04, 0.46, baseY + 0.03, 0.36, mats.brass);
      const lampShade = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), mats.warmLamp);
      lampShade.position.set(0.38, baseY + 0.52, 0.3);
      group.add(lampShade);

      addPlant(group, mats, -0.48, baseY + 0.03, 0.4, 0.95);
      break;
    }

    // 4. KITCHEN & DINING (L-shaped oak cabinetry, quartz counter, refrigerator, circular dining table & 4 chairs)
    case 'kitchen_dining': {
      addBox(group, 1.36, 0.03, 1.3, 0, baseY, 0, mats.concrete, false);
      addBox(group, 1.36, 0.7, 0.06, 0, baseY + 0.03, -0.62, mats.deepNavyWall);
      addBox(group, 0.06, 0.7, 1.3, -0.65, baseY + 0.03, 0, mats.softWallBlue);

      // L-shaped lower cabinetry + quartz worktop
      addBox(group, 1.05, 0.22, 0.24, -0.04, baseY + 0.03, -0.46, mats.basswood);
      addBox(group, 1.06, 0.03, 0.26, -0.04, baseY + 0.25, -0.46, mats.plinth);
      addBox(group, 0.24, 0.22, 0.72, -0.48, baseY + 0.03, -0.1, mats.basswood);
      addBox(group, 0.26, 0.03, 0.73, -0.48, baseY + 0.25, -0.1, mats.plinth);

      // Upper cabinetry + brushed steel fridge
      addBox(group, 0.78, 0.2, 0.16, 0.12, baseY + 0.44, -0.5, mats.basswood);
      addBox(group, 0.24, 0.52, 0.26, -0.48, baseY + 0.03, 0.36, mats.metal);

      // Circular oak dining table & 4 chairs
      const diningTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 24), mats.basswood);
      diningTop.position.set(0.2, baseY + 0.22, 0.18);
      diningTop.castShadow = true;
      const diningLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.19, 12), mats.metal);
      diningLeg.position.set(0.2, baseY + 0.12, 0.18);
      group.add(diningTop, diningLeg);

      for (let c = 0; c < 4; c++) {
        const a = (c / 4) * Math.PI * 2 + Math.PI / 4;
        addBox(
          group,
          0.11,
          0.18,
          0.11,
          0.2 + Math.cos(a) * 0.3,
          baseY + 0.03,
          0.18 + Math.sin(a) * 0.3,
          mats.upholstery,
        );
      }
      break;
    }

    // 5. BATHROOM & SPA (Freestanding soaking tub, glass rain shower, floating oak vanity & mirror)
    case 'bathroom_spa': {
      addBox(group, 1.36, 0.03, 1.3, 0, baseY, 0, mats.concrete, false);
      addBox(group, 1.36, 0.7, 0.06, 0, baseY + 0.03, -0.62, mats.warmPlaster);
      addBox(group, 0.06, 0.7, 1.3, 0.65, baseY + 0.03, 0, mats.softWallBlue);

      // Frameless glass walk-in shower enclosure (back-left)
      addBox(group, 0.54, 0.02, 0.54, -0.36, baseY + 0.03, -0.3, mats.concrete, false);
      addBox(group, 0.025, 0.58, 0.54, -0.09, baseY + 0.03, -0.3, mats.glass, false);
      addBox(group, 0.54, 0.58, 0.025, -0.36, baseY + 0.03, -0.03, mats.glass, false);

      // Sculptural freestanding soaking tub (front-right)
      const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.2, 24), mats.plinth);
      tub.scale.set(1.25, 1, 0.75);
      tub.position.set(0.22, baseY + 0.13, 0.24);
      tub.castShadow = true;
      group.add(tub);

      // Floating oak vanity & backlit circular mirror
      addBox(group, 0.48, 0.16, 0.22, 0.26, baseY + 0.14, -0.46, mats.basswood);
      addBox(group, 0.22, 0.05, 0.16, 0.26, baseY + 0.3, -0.46, mats.plinth);
      const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 24), mats.warmLamp);
      mirror.rotation.x = Math.PI / 2;
      mirror.position.set(0.26, baseY + 0.5, -0.57);
      group.add(mirror);

      // Ceramic sanitary unit
      addBox(group, 0.18, 0.18, 0.22, -0.42, baseY + 0.03, 0.32, mats.plinth);
      break;
    }

    // 6. HOME OFFICE (Library shelving, cantilevered oak drafting desk, task chair, lamp)
    case 'home_office': {
      addBox(group, 1.36, 0.03, 1.3, 0, baseY, 0, mats.oakFloor, false);
      addBox(group, 0.86, 0.012, 0.76, 0, baseY + 0.03, 0.08, mats.softWallBlue, false);
      addBox(group, 1.36, 0.7, 0.06, 0, baseY + 0.03, -0.62, mats.deepNavyWall);
      addBox(group, 0.06, 0.7, 1.3, -0.65, baseY + 0.03, 0, mats.museumBoard);

      // Modular architectural library shelving
      addBox(group, 1.0, 0.62, 0.18, 0.08, baseY + 0.03, -0.48, mats.basswood);
      for (let shelf = 0; shelf < 3; shelf++) {
        addBox(group, 0.92, 0.02, 0.16, 0.08, baseY + 0.18 + shelf * 0.16, -0.46, mats.metal);
      }

      // Cantilevered oak studio desk
      addBox(group, 0.82, 0.04, 0.36, -0.02, baseY + 0.24, 0.08, mats.basswood);
      addBox(group, 0.05, 0.21, 0.34, -0.38, baseY + 0.03, 0.08, mats.metal);
      addBox(group, 0.05, 0.21, 0.34, 0.34, baseY + 0.03, 0.08, mats.metal);
      // Monitor / drawing board
      addBox(group, 0.3, 0.18, 0.025, -0.04, baseY + 0.29, 0.02, mats.metal);
      // Warm desk lamp
      const deskLamp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), mats.warmLamp);
      deskLamp.position.set(0.24, baseY + 0.38, 0.04);
      group.add(deskLamp);

      // Ergonomic task chair
      addBox(group, 0.18, 0.14, 0.18, -0.02, baseY + 0.1, 0.38, mats.upholstery);
      addBox(group, 0.18, 0.2, 0.04, -0.02, baseY + 0.22, 0.45, mats.upholstery);

      addPlant(group, mats, -0.48, baseY + 0.03, 0.42, 0.95);
      break;
    }

    // ACADEMIC ARCHITECTURAL BUILDING ARCHETYPES
    case 'design_college': {
      addBox(group, 1.24, 0.06, 1.04, 0, baseY, 0, mats.concrete);
      addBox(group, 0.46, 0.34, 0.74, -0.34, baseY + 0.06, -0.04, mats.museumBoard);
      addBox(group, 0.46, 0.28, 0.7, 0.32, baseY + 0.06, 0.06, mats.museumBoard);
      addBox(group, 0.28, 0.08, 0.18, -0.01, baseY + 0.24, -0.02, mats.glass);
      for (let i = 0; i < 3; i++) {
        addBox(group, 0.42, 0.1, 0.14, -0.34, baseY + 0.4, -0.24 + i * 0.2, mats.accentRoof);
      }
      addPlant(group, mats, 0.0, baseY + 0.06, -0.34, 0.9);
      break;
    }

    case 'passive_housing': {
      const offsets: [number, number, number][] = [
        [-0.36, -0.24, 0.28],
        [0.36, -0.24, 0.32],
        [-0.36, 0.26, 0.3],
        [0.36, 0.26, 0.24],
      ];
      offsets.forEach(([ox, oz, h]) => {
        addBox(group, 0.44, h, 0.36, ox, baseY, oz, mats.warmPlaster);
        addBox(group, 0.5, 0.03, 0.42, ox, baseY + h, oz, mats.basswood);
      });
      for (let i = -2; i <= 2; i++) {
        addBox(group, 0.4, 0.02, 0.025, 0, baseY + 0.2, i * 0.07, mats.basswood);
      }
      addPlant(group, mats, -0.1, baseY, 0.02, 0.85);
      break;
    }

    case 'architag_library': {
      addBox(group, 1.14, 0.06, 0.88, 0, baseY, 0, mats.concrete);
      addBox(group, 0.86, 0.28, 0.56, 0, baseY + 0.06, -0.04, mats.glass);
      addBox(group, 1.06, 0.045, 0.74, 0, baseY + 0.34, 0.02, mats.museumBoard);
      addBox(group, 0.5, 0.12, 0.28, 0, baseY + 0.385, -0.04, mats.accentRoof);
      for (let i = -4; i <= 4; i++) {
        addBox(group, 0.025, 0.28, 0.07, i * 0.11, baseY + 0.06, 0.29, mats.basswood);
      }
      break;
    }

    case 'residential_villa': {
      addBox(group, 0.78, 0.22, 0.5, -0.18, baseY, -0.16, mats.concrete);
      addBox(group, 0.94, 0.04, 0.56, 0.04, baseY + 0.22, -0.08, mats.museumBoard);
      addBox(group, 0.74, 0.22, 0.48, 0.14, baseY + 0.26, -0.08, mats.museumBoard);
      addBox(group, 0.88, 0.04, 0.58, 0.12, baseY + 0.48, -0.08, mats.concrete);
      for (let i = 0; i < 6; i++) {
        addBox(group, 0.02, 0.22, 0.05, -0.16 + i * 0.06, baseY + 0.26, 0.16, mats.basswood);
      }
      addPlant(group, mats, 0.4, baseY, 0.28, 0.9);
      break;
    }

    case 'sbi_alwar': {
      addBox(group, 1.1, 0.05, 0.86, 0, baseY, 0, mats.concrete);
      addBox(group, 0.94, 0.34, 0.6, 0, baseY + 0.05, -0.05, mats.museumBoard);
      addBox(group, 0.38, 0.36, 0.18, -0.22, baseY + 0.05, 0.24, mats.accentRoof);
      addBox(group, 0.54, 0.3, 0.04, 0.08, baseY + 0.07, 0.25, mats.glass, false);
      addPlant(group, mats, 0.46, baseY + 0.05, 0.26, 0.85);
      break;
    }

    case 'novanta_hospital':
    default: {
      addBox(group, 1.2, 0.04, 0.94, 0, baseY, 0, mats.concrete);
      addBox(group, 1.2, 0.32, 0.04, 0, baseY + 0.04, -0.45, mats.museumBoard);
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24), mats.basswood);
      table.scale.set(1.3, 1, 0.72);
      table.position.set(-0.24, baseY + 0.13, -0.04);
      group.add(table);
      addBox(group, 0.03, 0.24, 0.72, 0.08, baseY + 0.04, -0.04, mats.glass, false);
      addBox(group, 0.34, 0.08, 0.14, 0.34, baseY + 0.04, -0.14, mats.museumBoard);
      addBox(group, 0.34, 0.08, 0.14, 0.34, baseY + 0.04, 0.18, mats.accentRoof);
      break;
    }
  }

  return group;
}

export interface BuildingAnnotationAnchor {
  id: string;
  code: string;
  title: string;
  spec: string;
  position: THREE.Vector3;
}

export interface BuildingDimensionAnchor {
  id: string;
  label: string;
  sublabel: string;
  start: THREE.Vector3;
  end: THREE.Vector3;
}

export interface IsometricBuildingShowcaseResult {
  group: THREE.Group;
  annotations: BuildingAnnotationAnchor[];
  dimensions: BuildingDimensionAnchor[];
}

export function buildIsometricBuildingShowcase(
  mats: MiniatureMaterials,
): IsometricBuildingShowcaseResult {
  const group = new THREE.Group();

  // Circular museum turntable pedestal (echoes transformed project wheel disc)
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.56, 1.66, 0.14, 72),
    mats.plinth,
  );
  baseDisc.position.set(0, 0.07, 0);
  baseDisc.receiveShadow = true;
  baseDisc.castShadow = true;
  group.add(baseDisc);

  const woodTrimRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.6, 0.036, 72),
    mats.basswood,
  );
  woodTrimRing.position.set(0, 0.02, 0);
  group.add(woodTrimRing);

  const accentHalo = new THREE.Mesh(
    new THREE.TorusGeometry(1.58, 0.024, 12, 72),
    mats.accentRoof,
  );
  accentHalo.rotation.x = Math.PI / 2;
  accentHalo.position.y = 0.142;
  group.add(accentHalo);

  const groundY = 0.14;

  // Architectural board-formed concrete stepped podium & landscaped courtyard deck
  addBox(group, 1.98, 0.07, 1.7, 0, groundY, 0, mats.boardConcrete);
  // Courtyard reflecting pool with submerged border coping
  addBox(group, 0.62, 0.024, 0.72, -0.58, groundY + 0.062, 0.42, mats.waterPool, false);
  addBox(group, 0.28, 0.026, 0.09, -0.58, groundY + 0.065, 0.3, mats.warmPlaster, false);
  addBox(group, 0.28, 0.026, 0.09, -0.58, groundY + 0.065, 0.54, mats.warmPlaster, false);

  // Entry stone stair treads
  for (let s = 0; s < 3; s++) {
    addBox(
      group,
      0.66 - s * 0.04,
      0.025,
      0.14,
      0.18,
      groundY + 0.07 + s * 0.022,
      0.74 - s * 0.09,
      mats.warmPlaster,
    );
  }

  // GROUND FLOOR: Double-height glazed atrium lobby with interior staircase & warm lighting
  const podY = groundY + 0.07;
  addBox(group, 1.24, 0.5, 1.0, 0.12, podY, -0.1, mats.curtainGlass, false);
  addBox(group, 0.66, 0.5, 0.62, 0.3, podY, -0.22, mats.boardConcrete);
  addBox(group, 0.92, 0.02, 0.78, 0.1, podY, -0.12, mats.oakFloor, false);

  // Interior architectural stair flights visible through curtain glazing
  for (let st = 0; st < 7; st++) {
    addBox(
      group,
      0.22,
      0.022,
      0.06,
      -0.28,
      podY + 0.05 + st * 0.065,
      0.14 - st * 0.07,
      mats.basswood,
    );
  }
  // Glowing reception ceiling baffle inside ground lobby
  addBox(group, 0.44, 0.03, 0.36, 0.04, podY + 0.4, -0.05, mats.warmLamp, false);

  // Dark steel perimeter pilotis columns with chamfered base plates
  const colPositions: [number, number][] = [
    [-0.48, 0.39],
    [0.02, 0.39],
    [0.48, 0.39],
    [0.72, 0.39],
    [-0.48, -0.59],
    [0.72, -0.59],
  ];
  colPositions.forEach(([cx, cz]) => {
    addBox(group, 0.055, 0.5, 0.055, cx, podY, cz, mats.metal);
  });

  // SECOND LEVEL: Deep cantilevered slab with oak timber soffit & warm recessed strip light
  const lvl2Y = podY + 0.5;
  addBox(group, 1.76, 0.06, 1.32, -0.08, lvl2Y, -0.02, mats.museumBoard);
  addBox(group, 1.7, 0.022, 1.24, -0.08, lvl2Y - 0.012, -0.02, mats.oakFloor, false);
  addBox(group, 1.56, 0.015, 0.03, -0.08, lvl2Y - 0.016, 0.56, mats.warmLamp, false);

  // Second floor cantilevered studio volume + realistic mullioned glazing + interior studio desks
  const floor2Y = lvl2Y + 0.06;
  addBox(group, 1.44, 0.42, 0.9, -0.16, floor2Y, -0.14, mats.warmPlaster);
  addBox(group, 0.92, 0.28, 0.045, -0.26, floor2Y + 0.07, 0.315, mats.curtainGlass, false);
  addBox(group, 0.76, 0.26, 0.045, -0.885, floor2Y + 0.07, -0.14, mats.curtainGlass, false);
  addBox(group, 0.72, 0.03, 0.28, -0.22, floor2Y + 0.14, 0.06, mats.warmLamp, false);

  // Vertical seasoned teak solar louver screens (300mm c/c scale)
  for (let i = 0; i < 9; i++) {
    addBox(group, 0.024, 0.4, 0.065, -0.78 + i * 0.135, floor2Y + 0.01, 0.365, mats.basswood);
  }
  for (let i = 0; i < 6; i++) {
    addBox(group, 0.065, 0.4, 0.024, 0.58, floor2Y + 0.01, -0.5 + i * 0.155, mats.basswood);
  }

  // Timber deck & frameless 12mm glass safety parapet with slim steel posts
  addBox(group, 0.86, 0.018, 0.64, 0.34, floor2Y, 0.28, mats.oakFloor, false);
  addBox(group, 0.84, 0.145, 0.02, 0.34, floor2Y + 0.018, 0.59, mats.glass, false);
  addBox(group, 0.02, 0.145, 0.62, 0.75, floor2Y + 0.018, 0.28, mats.glass, false);
  [
    [-0.06, 0.59],
    [0.34, 0.59],
    [0.75, 0.59],
    [0.75, 0.28],
    [0.75, -0.02],
  ].forEach(([px, pz]) => {
    addBox(group, 0.022, 0.155, 0.022, px, floor2Y + 0.015, pz, mats.metal);
  });

  // THIRD LEVEL: Rooftop gallery penthouse, sawtooth skylight canopy & timber pergola terrace
  const lvl3Y = floor2Y + 0.42;
  addBox(group, 1.54, 0.055, 1.0, -0.1, lvl3Y, -0.12, mats.boardConcrete);
  const floor3Y = lvl3Y + 0.055;

  addBox(group, 0.88, 0.34, 0.66, 0.06, floor3Y, -0.15, mats.curtainGlass, false);
  addBox(group, 0.56, 0.34, 0.46, 0.16, floor3Y, -0.22, mats.warmPlaster);
  addBox(group, 0.44, 0.18, 0.3, 0.04, floor3Y + 0.06, -0.08, mats.warmLamp, false);

  // Sculptural angled north-light sawtooth canopy + skylight clerestory strip
  const roofCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.065, 0.86),
    mats.accentRoof,
  );
  roofCanopy.position.set(0.04, floor3Y + 0.4, -0.15);
  roofCanopy.rotation.z = 0.14;
  roofCanopy.castShadow = true;
  roofCanopy.receiveShadow = true;
  group.add(roofCanopy);

  const skylightGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.05, 0.14),
    mats.glass,
  );
  skylightGlass.position.set(-0.08, floor3Y + 0.34, -0.15);
  group.add(skylightGlass);

  // Cantilevered steel & timber pergola deck
  for (let i = -3; i <= 3; i++) {
    addBox(group, 0.52, 0.028, 0.028, -0.56, floor3Y + 0.29, -0.15 + i * 0.11, mats.basswood);
  }
  addBox(group, 0.54, 0.036, 0.04, -0.56, floor3Y + 0.27, -0.48, mats.metal);
  addBox(group, 0.54, 0.036, 0.04, -0.56, floor3Y + 0.27, 0.18, mats.metal);
  addBox(group, 0.04, 0.29, 0.04, -0.78, floor3Y, -0.48, mats.metal);
  addBox(group, 0.04, 0.29, 0.04, -0.78, floor3Y, 0.18, mats.metal);

  // Realistic multi-canopy architectural trees & planters
  const addLayeredTree = (tx: number, ty: number, tz: number, s = 1) => {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022 * s, 0.03 * s, 0.16 * s, 8),
      mats.basswood,
    );
    trunk.position.set(tx, ty + 0.08 * s, tz);
    group.add(trunk);
    [
      [0, 0.22, 0, 0.11],
      [-0.06, 0.18, 0.04, 0.085],
      [0.06, 0.19, -0.04, 0.08],
    ].forEach(([dx, dy, dz, r]) => {
      const leaf = new THREE.Mesh(
        new THREE.IcosahedronGeometry(r * s, 1),
        mats.foliage,
      );
      leaf.position.set(tx + dx * s, ty + dy * s, tz + dz * s);
      leaf.castShadow = true;
      group.add(leaf);
    });
  };

  addLayeredTree(-0.74, podY, -0.52, 1.35);
  addLayeredTree(0.8, podY, 0.5, 1.15);
  addPlant(group, mats, 0.56, floor2Y + 0.02, 0.44, 0.9);
  addPlant(group, mats, -0.66, floor3Y, -0.02, 0.8);

  // Subtle internal warm atrium point light for realistic architectural illumination
  const atriumLight = new THREE.PointLight(0xffcf88, 1.35, 3.8);
  atriumLight.position.set(0.08, podY + 0.32, 0.05);
  group.add(atriumLight);

  const annotations: BuildingAnnotationAnchor[] = [
    {
      id: 'canopy',
      code: '01',
      title: 'North-Light Sawtooth Canopy',
      spec: 'Angled skylight clerestory · 14° pitch',
      position: new THREE.Vector3(0.04, floor3Y + 0.44, -0.15),
    },
    {
      id: 'pergola',
      code: '02',
      title: 'Teak Pergola Terrace',
      spec: 'Timber rafters @ 300mm c/c on steel I-frame',
      position: new THREE.Vector3(-0.62, floor3Y + 0.3, -0.15),
    },
    {
      id: 'cantilever',
      code: '03',
      title: 'Cantilevered Studio & Louvers',
      spec: '1.80m overhang · vertical solar shading fins',
      position: new THREE.Vector3(-0.44, floor2Y + 0.22, 0.365),
    },
    {
      id: 'atrium',
      code: '04',
      title: 'Double-Height Glazed Atrium',
      spec: 'Mullioned curtain glazing & feature stair core',
      position: new THREE.Vector3(0.08, podY + 0.26, 0.39),
    },
    {
      id: 'balustrade',
      code: '05',
      title: 'Frameless Glass Balustrade',
      spec: '1050mm clear height · 12mm toughened glass',
      position: new THREE.Vector3(0.45, floor2Y + 0.14, 0.59),
    },
    {
      id: 'plinth',
      code: '06',
      title: 'Board-Formed Plinth & Pool',
      spec: '+450mm raised podium · reflecting water court',
      position: new THREE.Vector3(-0.58, groundY + 0.08, 0.48),
    },
  ];

  const dimensions: BuildingDimensionAnchor[] = [
    {
      id: 'total-height',
      label: 'H · 9.60 m',
      sublabel: 'Total Building Elevation',
      start: new THREE.Vector3(0.95, groundY, -0.58),
      end: new THREE.Vector3(0.95, floor3Y + 0.44, -0.58),
    },
    {
      id: 'floor-to-floor',
      label: '3.30 m',
      sublabel: "Standard Floor Height (10'-10\")",
      start: new THREE.Vector3(0.76, lvl2Y, 0.38),
      end: new THREE.Vector3(0.76, lvl3Y, 0.38),
    },
    {
      id: 'cantilever-span',
      label: '1.80 m',
      sublabel: 'Clear Cantilever Overhang',
      start: new THREE.Vector3(-0.48, lvl2Y - 0.05, 0.46),
      end: new THREE.Vector3(-0.96, lvl2Y - 0.05, 0.46),
    },
    {
      id: 'plot-footprint',
      label: '12.0 m × 10.5 m',
      sublabel: 'Standard Podium Grid',
      start: new THREE.Vector3(-0.98, groundY + 0.02, 0.88),
      end: new THREE.Vector3(0.98, groundY + 0.02, 0.88),
    },
  ];

  return { group, annotations, dimensions };
}

export interface CenterPastelDialResult {
  group: THREE.Group;
  disposeTextures: () => void;
}

export function buildCenterPastelDial(
  _mats: MiniatureMaterials,
  maxAnisotropy = 4,
): CenterPastelDialResult {
  const group = new THREE.Group();

  // Clean flat circular line doodle resting flush on the creamy platter surface
  const dialTex = createCenterPastelDialTexture(maxAnisotropy);
  const dialMat = new THREE.MeshBasicMaterial({
    map: dialTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(1.48, 64), dialMat);
  dialFace.renderOrder = 1;
  group.add(dialFace);

  const disposeTextures = () => {
    dialTex.dispose();
    dialMat.dispose();
  };

  return { group, disposeTextures };
}





