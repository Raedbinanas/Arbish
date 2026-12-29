import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  createAfricanaFacadeSignTexture,
  createApartmentFacadeTexture,
  createArbishBowlTexture,
  createArbishBladeSignTexture,
  createArbishFacadeSignTexture,
  createArbishPaperBagTexture,
  createArbishSideCupTexture,
  createArbishSignEmissiveTexture,
  createArbishStaffCapCrownTexture,
  createArbishStaffCapLogoTexture,
  createArbishTrayPaperTexture,
  createArchedMirrorTexture,
  createAsphaltPuddleTextures,
  createBackParkingSignTexture,
  createBeefPattyTexture,
  createBrushedMetalTextures,
  createCctvFeedTexture,
  createCentraFridgeSideTexture,
  createColumnBeamTexture,
  createCounterTvScreenTexture,
  createCrateLabelTexture,
  createCrispyBreadingBumpTexture,
  createCrispyBreadingTexture,
  createCustomLicensePlateTexture,
  createDigitalThermostatTexture,
  createDiningTileTexture,
  createDoorDecalTexture,
  createFabricNormalTexture,
  createFlourSackTexture,
  createFrontParkingSignTexture,
  createGeneralFridgeHeaderTexture,
  createGeneralWaterCoolerStickerTexture,
  createGoodsBurgersMuralTextures,
  createGrillBaseGrilleTexture,
  createHairStrandTexture,
  createHandwashChartTexture,
  createHappyBurgerMuralTextures,
  createHighwaySignTexture,
  createHumanFaceTexture,
  createHumanOutfitTexture,
  createHumanPantsTexture,
  createKitchenFloorTexture,
  createLightBeamConeTexture,
  createLightPoolTexture,
  createLionFurTexture,
  createLobbyConcreteWallTexture,
  createMakkahClockDialTexture,
  createMenuBoardTexture,
  createMenuQrPosterTexture,
  createNameplateTexture,
  createNeighborMenuBoardTexture,
  createNeonScriptSignTexture,
  createOreganoSauceTexture,
  createOwnerRoyalCapeTexture,
  createOwnerRoyalCrestTexture,
  createParkingGantryTexture,
  createPepsiCanTexture,
  createPepsiFridgeHeaderTexture,
  createCounterPerforatedMeshTexture,
  createPermitGridTexture,
  createPlazaPaverTextures,
  createPlazaRestaurantSignTexture,
  createRestroomSignTexture,
  createRightDoorMakkahDecalTexture,
  createSecondFloorTileTextures,
  createSesameBunTexture,
  createShemaghTexture,
  createSheruApronTexture,
  createSheruCapTexture,
  createSheruSuitTexture,
  createSidewalkConcreteTextures,
  createSkinNormalTexture,
  createSmashPerfectionTextures,
  createStairMarbleTexture,
  createStorageSignTexture,
  createStuccoBumpTexture,
  createSubwayBumpTexture,
  createSubwayTileTexture,
  createSunTopCartonTexture,
  createTrashBinFrontTexture,
  createUrbanSpiceMenuQrTexture,
  createWallPortraitTexture,
  createWaterCaseTexture,
  createWhiteMarbleWallTileTexture,
  createWhiteSubwayTileTexture,
  createWoodBoardTexture,
  createWoodSlatTexture,
  createWrapPaperStackTexture,
  getOutfitStyleForRole,
  HumanOutfitStyle,
} from './textures';
import {
  APRON_STYLE_LIST,
  ApronStyleId,
  CAP_STYLE_LIST,
  CAR_CALIPER_HEX,
  CAR_UNDERGLOW_HEX,
  CapStyleId,
  DEFAULT_DELIVERY_BIKE_CONFIG,
  DEFAULT_PLAYER_CAR_CONFIG,
  DeliveryBikeConfig,
  FestivalThemeId,
  IngredientId,
  MenuItemId,
  NEIGHBOR_RESTAURANTS,
  NeighborRestaurantDef,
  NeighborRestaurantId,
  PlayerCarConfig,
  PlayerRoleId,
  WorkerRole,
} from './types';

export interface InteractiveTarget {
  id: string;
  kind:
    | 'register'
    | 'serve-pass'
    | 'online-tablet'
    | 'online-dispatch'
    | 'online-courier'
    | 'fridge-patty'
    | 'fridge-bun'
    | 'grill-slot'
    | 'bun-toaster'
    | 'fryer-slot'
    | 'prep-ingredient'
    | 'prep-plate'
    | 'prep-clear'
    | 'soda-cup-stack'
    | 'soda-dispenser'
    | 'water-cooler'
    | 'suntop-cooler'
    | 'kids-box-bin'
    | 'kids-toy-bin'
    | 'supply-market'
    | 'trash'
    | 'customer'
    | 'door'
    | 'counter-gate'
    | 'storage-patty'
    | 'storage-bun'
    | 'storage-cooler'
    | 'storage-exit'
    | 'storage-broom'
    | 'bathroom-sink'
    | 'bathroom-dryer'
    | 'bathroom-toilet'
    | 'bathroom-mirror'
    | 'bathroom-door'
    | 'player-car'
    | 'delivery-bike'
    | 'boss-desk'
    | 'home-door'
    | 'home-bed'
    | 'neighbor-door'
    | 'neighbor-counter'
    | 'table-mess'
    | 'floor-mess';
  slotIndex?: number;
  ingredient?: IngredientId;
  flavor?: 'Cola' | 'Diet' | 'Citrus' | 'Berry';
  customerId?: string;
  orderId?: number;
  neighborId?: NeighborRestaurantId;
  messId?: string;
  label: string;
}

export function tagInteractive(obj: THREE.Object3D, target: InteractiveTarget) {
  obj.userData.interactive = target;
  obj.traverse((child) => {
    child.userData.interactive = target;
  });
}

export interface TrafficCarRef {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  speed: number;
  dir: 1 | -1;
}

export interface DropOffCarRef {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  brakeMat: THREE.MeshStandardMaterial;
  hazardMat: THREE.MeshStandardMaterial;
}

export interface PlayerCarRef {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  brakeMat: THREE.MeshStandardMaterial;
  hazardMat: THREE.MeshStandardMaterial;
  headPool: THREE.Mesh | null;
  tailPool: THREE.Mesh | null;
  beaconGroup: THREE.Group;
  beaconArrow: THREE.Group;
  applyCarConfig: (config: PlayerCarConfig) => void;
}

export interface DeliveryBikeRef {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  taillightMat: THREE.MeshStandardMaterial;
  headPool: THREE.Mesh;
  applyBikeConfig: (config: DeliveryBikeConfig) => void;
}

export interface BuildingRefs {
  group: THREE.Group;
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
  bathroomDoorPivot: THREE.Group;
  storageExitDoorPivot: THREE.Group;
  storageBroomMesh: THREE.Group;
  signMesh: THREE.Mesh;
  skyUniforms: {
    uZenithColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uGroundColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uMoonDir: { value: THREE.Vector3 };
    uTime: { value: number };
    uCloudFactor: { value: number };
    uRainFactor: { value: number };
    uNightFactor: { value: number };
  };
  starsMat: THREE.PointsMaterial;
  sunDisc: THREE.Mesh;
  moonDisc: THREE.Mesh;
  streetLampGlowMat: THREE.MeshStandardMaterial;
  streetLampBeamMat: THREE.MeshBasicMaterial;
  streetLampPoolMat: THREE.MeshBasicMaterial;
  carHeadlightBeamMat: THREE.MeshBasicMaterial;
  carTaillightPoolMat: THREE.MeshBasicMaterial;
  beaconGlowMat: THREE.MeshStandardMaterial;
  skylineWindowMat: THREE.MeshStandardMaterial;
  facadeSignMat: THREE.MeshStandardMaterial;
  bladeSignMat: THREE.MeshStandardMaterial;
  canopyLedMat: THREE.MeshStandardMaterial;
  exteriorRedGlowMat: THREE.MeshStandardMaterial;
  exteriorBlueGlowMat: THREE.MeshStandardMaterial;
  columnBeamMats: THREE.MeshBasicMaterial[];
  lanternMat: THREE.MeshStandardMaterial;
  neighborSignMat: THREE.MeshStandardMaterial;
  fountainGlowMat: THREE.MeshStandardMaterial;
  asphaltMat: THREE.MeshPhysicalMaterial;
  sidewalkMat: THREE.MeshPhysicalMaterial;
  cloudGroup: THREE.Group;
  cloudMat: THREE.MeshStandardMaterial;
  rainSystem: THREE.LineSegments;
  rainPositions: Float32Array;
  trafficCars: TrafficCarRef[];
  dropOffCar: DropOffCarRef;
  playerCar: PlayerCarRef;
  deliveryBikes: DeliveryBikeRef[];
  homeDoorPivot: THREE.Group;
  homeParkingBeacon: THREE.Group;
  homeParkingArrow: THREE.Group;
  homeBedBeacon: THREE.Group;
  homeBedArrow: THREE.Group;
  workParkingBeacon: THREE.Group;
  workParkingArrow: THREE.Group;
  festivalGroups: Record<FestivalThemeId, THREE.Group>;
  festivalParticleSystem: THREE.Points;
  festivalParticlePositions: Float32Array;
  festivalParticleColors: Float32Array;
  festivalParticleMat: THREE.PointsMaterial;
  neighborDoors: Array<{
    id: NeighborRestaurantId;
    bx: number;
    frontZ: number;
    pivot: THREE.Group;
    openAmount: number;
  }>;
  cityColliders: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }>;
}

function buildPlanter(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const potMat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.45, metalness: 0.2 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 });
  const brightLeafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });

  const pot = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.48), potMat);
  pot.position.y = 0.26;
  pot.castShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.52), potMat);
  rim.position.y = 0.52;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), soilMat);
  soil.position.y = 0.51;
  g.add(soil);

  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.42, 6),
      i % 2 === 0 ? leafMat : brightLeafMat
    );
    leaf.position.set(Math.cos(angle) * 0.1, 0.72 + (i % 2) * 0.08, Math.sin(angle) * 0.1);
    leaf.rotation.z = Math.cos(angle) * -0.45;
    leaf.rotation.x = Math.sin(angle) * 0.45;
    g.add(leaf);
  }
  return g;
}

function buildDeliveryScooter(
  x: number,
  z: number,
  anisotropy: number,
  bikeIndex: number,
  initialConfig: DeliveryBikeConfig = DEFAULT_DELIVERY_BIKE_CONFIG
): DeliveryBikeRef {
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  root.rotation.y = Math.PI * 0.34;

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: initialConfig.paintColor,
    metalness: 0.42,
    roughness: 0.24,
    clearcoat: 0.85,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.86,
    roughness: 0.22,
  });
  const caliperMat = new THREE.MeshStandardMaterial({
    color: CAR_CALIPER_HEX[initialConfig.caliperColor],
    metalness: 0.35,
    roughness: 0.35,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    transparent: true,
    opacity: 0.62,
    roughness: 0.12,
    metalness: 0.2,
  });
  const underglowMat = new THREE.MeshBasicMaterial({
    color: CAR_UNDERGLOW_HEX[initialConfig.underglowColor],
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.86 });
  const blackTrim = new THREE.MeshStandardMaterial({ color: 0x1f2024, roughness: 0.5 });
  const chromeExhaustMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.9,
    roughness: 0.18,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfde68a,
    emissiveIntensity: 2.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: 0xef4444,
    emissiveIntensity: 2.0,
  });

  let plateTex = createCustomLicensePlateTexture(initialConfig.plateText, anisotropy);
  let currentPlateApplied = initialConfig.plateText;
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.38, metalness: 0.15 });

  // Ground neon underglow pad
  const underglowPad = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.7), underglowMat);
  underglowPad.rotation.x = -Math.PI / 2;
  underglowPad.position.set(0, 0.035, 0);
  underglowPad.visible = initialConfig.underglowColor !== 'off';
  root.add(underglowPad);

  // Rear Plate Assembly (shared across frames)
  const plateBacking = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.025), blackTrim);
  plateBacking.position.set(0, 0.48, -0.82);
  plateBacking.rotation.x = 0.22;
  root.add(plateBacking);
  const plateFace = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.095), plateMat);
  plateFace.position.set(0, 0.48, -0.835);
  plateFace.rotation.y = Math.PI;
  plateFace.rotation.x = -0.22;
  root.add(plateFace);

  // Rear Box / Rack / Aero Wing Assembly (shared, toggled by spoiler option)
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.44), blackTrim);
  rackFrame.position.set(0, 0.86, -0.58);
  root.add(rackFrame);

  // Scannable Urban Spice Menu QR Code decal texture on back of the rider's bike
  const urbanSpiceQrTex = createUrbanSpiceMenuQrTexture(anisotropy);
  const urbanSpiceQrMat = new THREE.MeshStandardMaterial({
    map: urbanSpiceQrTex,
    roughness: 0.34,
    metalness: 0.08,
    emissive: 0xffffff,
    emissiveMap: urbanSpiceQrTex,
    emissiveIntensity: 0.18,
  });

  const deliveryBoxGroup = new THREE.Group();
  const deliveryBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.46), paintMat);
  deliveryBox.position.set(0, 1.08, -0.58);
  deliveryBox.castShadow = true;
  deliveryBoxGroup.add(deliveryBox);
  const boxBand = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.11, 0.48), blackTrim);
  boxBand.position.set(0, 1.08, -0.58);
  deliveryBoxGroup.add(boxBand);
  // Large Urban Spice Menu QR code mounted flat on the REAR of the insulated delivery box
  const boxQrBacking = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.38, 0.016), blackTrim);
  boxQrBacking.position.set(0, 1.08, -0.816);
  deliveryBoxGroup.add(boxQrBacking);
  const boxQrFace = new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.35), urbanSpiceQrMat);
  boxQrFace.position.set(0, 1.08, -0.826);
  boxQrFace.rotation.y = Math.PI;
  deliveryBoxGroup.add(boxQrFace);
  root.add(deliveryBoxGroup);

  // Compact Urban Spice Menu QR plate when using Open Rack (no box)
  const rackQrGroup = new THREE.Group();
  const rackQrBacking = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.018), blackTrim);
  rackQrBacking.position.set(0, 0.99, -0.8);
  rackQrGroup.add(rackQrBacking);
  const rackQrFace = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.25), urbanSpiceQrMat);
  rackQrFace.position.set(0, 0.99, -0.812);
  rackQrFace.rotation.y = Math.PI;
  rackQrGroup.add(rackQrFace);
  root.add(rackQrGroup);

  // Headlight road pool cone (toggled on/off while riding with U)
  const headPoolMat = new THREE.MeshBasicMaterial({
    color: 0xfef9c3,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const headPool = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 6.2), headPoolMat);
  headPool.rotation.x = -Math.PI / 2;
  headPool.position.set(0, 0.04, 3.6);
  headPool.visible = false;
  root.add(headPool);

  const aeroWingGroup = new THREE.Group();
  [-0.14, 0.14].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.06), blackTrim);
    strut.position.set(sx, 1.35, -0.74);
    aeroWingGroup.add(strut);
  });
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.035, 0.16), paintMat);
  wingBlade.position.set(0, 1.42, -0.76);
  wingBlade.rotation.x = 0.2;
  aeroWingGroup.add(wingBlade);
  root.add(aeroWingGroup);

  const wheels: THREE.Object3D[] = [];
  // Helper to build front & rear wheels with rim finish + visible brake caliper
  const addWheels = (zFront: number, zRear: number, radius: number, tube: number, y: number) => {
    const wheelGroup = new THREE.Group();
    [zRear, zFront].forEach((wz) => {
      const spinPivot = new THREE.Group();
      spinPivot.position.set(0, y, wz);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 22), tireMat);
      tire.rotation.y = Math.PI / 2;
      tire.castShadow = true;
      spinPivot.add(tire);

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, 0.06, 12),
        rimMat
      );
      rim.rotation.z = Math.PI / 2;
      spinPivot.add(rim);

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, 0.075, 10),
        chromeExhaustMat
      );
      disc.rotation.z = Math.PI / 2;
      spinPivot.add(disc);
      wheelGroup.add(spinPivot);
      wheels.push(spinPivot);

      // Visible painted brake caliper
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.08), caliperMat);
      caliper.position.set(0.05, y + radius * 0.34, wz - radius * 0.18);
      wheelGroup.add(caliper);
    });
    return wheelGroup;
  };

  // Frame 1: Classic Delivery Moped
  const mopedGroup = new THREE.Group();
  mopedGroup.add(addWheels(0.58, -0.58, 0.22, 0.075, 0.29));
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.76), blackTrim);
  deck.position.set(0, 0.32, 0);
  mopedGroup.add(deck);
  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.38, 0.72), paintMat);
  rearBody.position.set(0, 0.55, -0.35);
  rearBody.castShadow = true;
  mopedGroup.add(rearBody);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.52), blackTrim);
  seat.position.set(0, 0.78, -0.18);
  mopedGroup.add(seat);
  const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.65, 0.24), paintMat);
  frontShield.position.set(0, 0.68, 0.45);
  frontShield.rotation.x = -0.2;
  frontShield.castShadow = true;
  mopedGroup.add(frontShield);
  const mopedVisor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.03), visorMat);
  mopedVisor.position.set(0, 1.18, 0.44);
  mopedVisor.rotation.x = -0.28;
  mopedGroup.add(mopedVisor);
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 10), rimMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.06, 0.38);
  mopedGroup.add(handlebar);
  const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), headlightMat);
  headlight.position.set(0, 0.92, 0.55);
  mopedGroup.add(headlight);
  const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.04), taillightMat);
  taillight.position.set(0, 0.65, -0.72);
  mopedGroup.add(taillight);
  root.add(mopedGroup);

  // Frame 2: Sport Delivery Bike
  const sportGroup = new THREE.Group();
  sportGroup.add(addWheels(0.68, -0.66, 0.26, 0.085, 0.34));
  const chassisCore = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.96), blackTrim);
  chassisCore.position.set(0, 0.5, 0.0);
  sportGroup.add(chassisCore);
  const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.62), paintMat);
  fuelTank.position.set(0, 0.78, 0.12);
  fuelTank.rotation.x = -0.14;
  fuelTank.castShadow = true;
  sportGroup.add(fuelTank);
  const sideFairing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.58), paintMat);
  sideFairing.position.set(0, 0.56, 0.34);
  sideFairing.rotation.x = -0.25;
  sideFairing.castShadow = true;
  sportGroup.add(sideFairing);
  const frontCowl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.34), paintMat);
  frontCowl.position.set(0, 0.86, 0.56);
  frontCowl.rotation.x = 0.28;
  sportGroup.add(frontCowl);
  const sportVisor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.03), visorMat);
  sportVisor.position.set(0, 1.06, 0.52);
  sportVisor.rotation.x = -0.62;
  sportGroup.add(sportVisor);
  const sportTail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.52), paintMat);
  sportTail.position.set(0, 0.74, -0.48);
  sportTail.rotation.x = 0.18;
  sportGroup.add(sportTail);
  const sportSeat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.46), blackTrim);
  sportSeat.position.set(0, 0.74, -0.24);
  sportGroup.add(sportSeat);
  const clipBars = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.64, 10), rimMat);
  clipBars.rotation.z = Math.PI / 2;
  clipBars.position.set(0, 0.94, 0.42);
  sportGroup.add(clipBars);
  // Exhaust pipe
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.58, 10), chromeExhaustMat);
  exhaust.rotation.x = Math.PI / 2 - 0.18;
  exhaust.position.set(0.24, 0.44, -0.44);
  sportGroup.add(exhaust);
  // Twin LED headlights
  [-0.1, 0.1].forEach((hx) => {
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.04), headlightMat);
    bulb.position.set(hx, 0.84, 0.72);
    sportGroup.add(bulb);
  });
  const sportTailLight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.04), taillightMat);
  sportTailLight.position.set(0, 0.78, -0.74);
  sportGroup.add(sportTailLight);
  root.add(sportGroup);

  const applyBikeConfig = (cfg: DeliveryBikeConfig) => {
    const isSport = cfg.bodyStyle === 'sport-bike';
    mopedGroup.visible = !isSport;
    sportGroup.visible = isSport;

    // Exterior paint & finish
    paintMat.color.setHex(cfg.paintColor);
    if (cfg.paintFinish === 'matte') {
      paintMat.metalness = 0.08;
      paintMat.roughness = 0.82;
      paintMat.clearcoat = 0.05;
    } else if (cfg.paintFinish === 'chrome') {
      paintMat.metalness = 0.96;
      paintMat.roughness = 0.08;
      paintMat.clearcoat = 1.0;
    } else {
      paintMat.metalness = 0.42;
      paintMat.roughness = 0.24;
      paintMat.clearcoat = 0.85;
    }

    // Rim finish
    if (cfg.rimFinish === 'dark') {
      rimMat.color.setHex(0x1f2937);
      rimMat.metalness = 0.45;
      rimMat.roughness = 0.42;
    } else if (cfg.rimFinish === 'gold') {
      rimMat.color.setHex(0xd97706);
      rimMat.metalness = 0.88;
      rimMat.roughness = 0.22;
    } else if (cfg.rimFinish === 'chrome') {
      rimMat.color.setHex(0xf8fafc);
      rimMat.metalness = 0.98;
      rimMat.roughness = 0.06;
    } else {
      rimMat.color.setHex(0xd4d4d8);
      rimMat.metalness = 0.84;
      rimMat.roughness = 0.25;
    }

    // Brake calipers
    caliperMat.color.setHex(CAR_CALIPER_HEX[cfg.caliperColor]);

    // Visor tint
    visorMat.opacity = cfg.tintLevel === 'light' ? 0.34 : cfg.tintLevel === 'limo' ? 0.94 : 0.65;

    // Rear Box / Rack / Wing (spoiler field)
    const showBox = cfg.spoiler !== 'none';
    const showWing = cfg.spoiler === 'gt-wing';
    deliveryBoxGroup.visible = showBox;
    rackQrGroup.visible = !showBox;
    aeroWingGroup.visible = showWing;
    rackFrame.position.y = isSport ? 0.84 : 0.86;
    deliveryBoxGroup.position.y = isSport ? -0.02 : 0.0;
    rackQrGroup.position.y = isSport ? -0.02 : 0.0;
    aeroWingGroup.position.y = isSport ? -0.02 : 0.0;

    // Neon Underglow
    const hasGlow = cfg.underglowColor !== 'off';
    underglowPad.visible = hasGlow;
    if (hasGlow) {
      underglowMat.color.setHex(CAR_UNDERGLOW_HEX[cfg.underglowColor]);
    }

    // Custom license plate
    if (cfg.plateText !== currentPlateApplied) {
      currentPlateApplied = cfg.plateText;
      const nextTex = createCustomLicensePlateTexture(cfg.plateText, anisotropy);
      plateMat.map = nextTex;
      plateMat.needsUpdate = true;
      plateTex.dispose();
      plateTex = nextTex;
    }

    plateBacking.position.y = isSport ? 0.56 : 0.48;
    plateFace.position.y = isSport ? 0.56 : 0.48;
    plateBacking.position.z = isSport ? -0.78 : -0.82;
    plateFace.position.z = isSport ? -0.795 : -0.835;
  };

  applyBikeConfig(initialConfig);
  tagInteractive(root, {
    id: `delivery-bike-${bikeIndex}`,
    kind: 'delivery-bike',
    label: 'Delivery Rider Bike (E Ride)',
  });

  return { group: root, wheels, taillightMat, headPool, applyBikeConfig };
}

function mergeGeoParts(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const normalized = geos.map((src) => {
    const g = src.index ? src.toNonIndexed() : src.clone();
    src.dispose();
    if (!g.getAttribute('uv')) {
      const count = g.getAttribute('position').count;
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    return g;
  });
  const merged = mergeGeometries(normalized, false);
  normalized.forEach((g) => g.dispose());
  if (!merged) {
    return new THREE.BoxGeometry(0.01, 0.01, 0.01);
  }
  merged.computeBoundingSphere();
  return merged;
}

export function buildArbishEnvironment(
  anisotropy: number,
  isSoftwareGl: boolean,
  isLightweight = false
): BuildingRefs {
  const group = new THREE.Group();

  // Photorealistic GTA 6 Atmospheric Sky Dome Shader (Rayleigh/Mie scattering, fBM drifting clouds, night city horizon haze)
  const skyUniforms = {
    uZenithColor: { value: new THREE.Color(0x0b1528) },
    uHorizonColor: { value: new THREE.Color(0x282136) },
    uGroundColor: { value: new THREE.Color(0x0d0f17) },
    uSunDir: { value: new THREE.Vector3(0.18, 0.34, -0.92).normalize() },
    uMoonDir: { value: new THREE.Vector3(-0.22, 0.31, -0.92).normalize() },
    uTime: { value: 0 },
    uCloudFactor: { value: 0.45 },
    uRainFactor: { value: 0 },
    uNightFactor: { value: 0.6 },
  };
  const skyFragmentShader = isLightweight
    ? `
        uniform vec3 uZenithColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uGroundColor;
        uniform vec3 uSunDir;
        uniform vec3 uMoonDir;
        uniform float uRainFactor;
        uniform float uNightFactor;
        varying vec3 vDir;

        void main() {
          vec3 dir = normalize(vDir);
          float up = clamp(dir.y, 0.0, 1.0);
          float down = clamp(-dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uZenithColor, pow(up, 0.6));
          float horizonBand = exp(-abs(dir.y) * 9.0);
          vec3 cityBounce = mix(vec3(0.95, 0.56, 0.32), vec3(0.45, 0.24, 0.16), uNightFactor);
          col += cityBounce * horizonBand * (0.26 + 0.1 * (1.0 - uRainFactor));
          float sunAlign = max(dot(dir, normalize(uSunDir)), 0.0);
          float sunVisibility = clamp(uSunDir.y * 4.0 + 0.25, 0.0, 1.0) * (1.0 - uRainFactor * 0.72);
          col += vec3(1.0, 0.78, 0.48) * pow(sunAlign, 16.0) * 0.52 * sunVisibility;
          float moonAlign = max(dot(dir, normalize(uMoonDir)), 0.0);
          float moonVis = clamp(uMoonDir.y * 3.5 + 0.15, 0.0, 1.0) * uNightFactor * (1.0 - uRainFactor * 0.65);
          col += vec3(0.42, 0.60, 0.88) * pow(moonAlign, 20.0) * 0.24 * moonVis;
          col = mix(col, uGroundColor, smoothstep(0.0, 0.22, down));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    : `
        uniform vec3 uZenithColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uGroundColor;
        uniform vec3 uSunDir;
        uniform vec3 uMoonDir;
        uniform float uTime;
        uniform float uCloudFactor;
        uniform float uRainFactor;
        uniform float uNightFactor;
        varying vec3 vDir;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float fbm3(vec2 p) {
          float v = 0.0;
          v += 0.55 * noise2(p);
          v += 0.30 * noise2(p * 2.07 + 1.3);
          v += 0.15 * noise2(p * 4.19 - 2.7);
          return v;
        }

        void main() {
          vec3 dir = normalize(vDir);
          float up = clamp(dir.y, 0.0, 1.0);
          float down = clamp(-dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uZenithColor, pow(up, 0.58));

          // Warm twilight / desert horizon city-glow band
          float horizonBand = exp(-abs(dir.y) * 9.5);
          vec3 cityBounce = mix(vec3(0.95, 0.56, 0.32), vec3(0.45, 0.24, 0.16), uNightFactor);
          col += cityBounce * horizonBand * (0.28 + 0.12 * (1.0 - uRainFactor));

          // Mie atmospheric sun glow & golden halo
          float sunAlign = max(dot(dir, normalize(uSunDir)), 0.0);
          float sunVisibility = clamp(uSunDir.y * 4.0 + 0.25, 0.0, 1.0) * (1.0 - uRainFactor * 0.72);
          col += vec3(1.0, 0.78, 0.48) * pow(sunAlign, 18.0) * 0.52 * sunVisibility;
          col += vec3(1.0, 0.92, 0.76) * pow(sunAlign, 140.0) * 0.85 * sunVisibility;

          // Cool atmospheric moonlight scatter
          float moonAlign = max(dot(dir, normalize(uMoonDir)), 0.0);
          float moonVis = clamp(uMoonDir.y * 3.5 + 0.15, 0.0, 1.0) * uNightFactor * (1.0 - uRainFactor * 0.65);
          col += vec3(0.42, 0.60, 0.88) * pow(moonAlign, 22.0) * 0.24 * moonVis;

          // Procedural wispy cumulus clouds lit by sun/horizon
          if (dir.y > 0.025) {
            vec2 uv = dir.xz / (dir.y + 0.18);
            uv += vec2(uTime * 0.012, uTime * 0.005);
            float n = fbm3(uv * 1.45);
            float threshold = mix(0.66, 0.34, clamp(uCloudFactor, 0.0, 1.0));
            float cloudAlpha = smoothstep(threshold, threshold + 0.22, n) * smoothstep(0.025, 0.24, dir.y);
            vec3 cloudLit = mix(vec3(0.96, 0.94, 0.92), vec3(0.22, 0.25, 0.34), uNightFactor);
            cloudLit += vec3(1.0, 0.72, 0.42) * pow(sunAlign, 6.0) * 0.42 * sunVisibility;
            cloudLit = mix(cloudLit, vec3(0.20, 0.24, 0.30), uRainFactor * 0.65);
            col = mix(col, cloudLit, cloudAlpha * (0.48 + uRainFactor * 0.28));
          }

          col = mix(col, uGroundColor, smoothstep(0.0, 0.22, down));
          gl_FragColor = vec4(col, 1.0);
        }
      `;

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(460, isLightweight ? 22 : 36, isLightweight ? 14 : 22),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: skyFragmentShader,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    })
  );
  group.add(skyDome);

  const starPositions: number[] = [];
  const starCount = isLightweight ? 200 : 540;
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.12 + Math.random() * 0.88);
    const r = 410;
    starPositions.push(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  const starsMat = new THREE.PointsMaterial({
    color: 0xe8f1ff,
    size: 0.95,
    transparent: true,
    opacity: 0.7,
    fog: false,
    depthWrite: false,
  });
  const starPoints = new THREE.Points(starGeo, starsMat);
  group.add(starPoints);

  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(5.2, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false })
  );
  sunDisc.position.set(28, 52, -140);
  group.add(sunDisc);

  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(3.8, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false })
  );
  moonDisc.position.set(-32, 46, -140);
  group.add(moonDisc);

  // Dynamic Sky Clouds & Exterior Weather Rain System
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.94,
    metalness: 0.0,
    transparent: true,
    opacity: 0.16,
    fog: false,
  });
  const puffGeo = new THREE.SphereGeometry(1, isLightweight ? 7 : 10, isLightweight ? 6 : 8);
  const cloudCount = isLightweight ? 10 : 22;
  for (let i = 0; i < cloudCount; i++) {
    const cloud = new THREE.Group();
    const cx = -105 + (i / Math.max(1, cloudCount - 1)) * 210 + ((i % 3) - 1) * 6;
    const cy = 27 + (i % 4) * 2.8;
    const cz = -35 + ((i * 29) % 135);
    cloud.position.set(cx, cy, cz);
    cloud.userData.speed = 1.1 + (i % 5) * 0.35;

    const puffSpecs: Array<[number, number, number, number, number, number]> = isLightweight
      ? [
          [0, 0, 0, 5.2, 2.2, 3.6],
          [3.2, -0.3, -0.3, 4.0, 1.9, 2.9],
        ]
      : [
          [0, 0, 0, 5.2, 2.2, 3.6],
          [-3.8, -0.4, 0.6, 3.8, 1.8, 2.8],
          [3.9, -0.3, -0.5, 4.0, 1.9, 2.9],
          [1.2, 0.8, 0.4, 3.4, 1.8, 2.6],
        ];
    puffSpecs.forEach(([px, py, pz, sx, sy, sz]) => {
      const puff = new THREE.Mesh(puffGeo, cloudMat);
      puff.position.set(px, py, pz);
      puff.scale.set(sx, sy, sz);
      cloud.add(puff);
    });
    cloudGroup.add(cloud);
  }
  group.add(cloudGroup);

  const rainCount = isLightweight ? 130 : isSoftwareGl ? 320 : 760;
  const rainPositions = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 74;
    const ry = Math.random() * 22;
    const rz = 9.0 + Math.random() * 36;
    const idx = i * 6;
    rainPositions[idx] = rx;
    rainPositions[idx + 1] = ry;
    rainPositions[idx + 2] = rz;
    rainPositions[idx + 3] = rx + 0.14;
    rainPositions[idx + 4] = ry - 0.85;
    rainPositions[idx + 5] = rz + 0.04;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const rainSystem = new THREE.LineSegments(rainGeo, rainMat);
  rainSystem.frustumCulled = false;
  rainSystem.visible = false;
  group.add(rainSystem);

  const festPartCount = isLightweight ? 140 : isSoftwareGl ? 220 : 340;
  const festivalParticlePositions = new Float32Array(festPartCount * 3);
  const festivalParticleColors = new Float32Array(festPartCount * 3);
  for (let i = 0; i < festPartCount; i++) {
    const idx = i * 3;
    festivalParticlePositions[idx] = (Math.random() - 0.5) * 62;
    festivalParticlePositions[idx + 1] = 0.5 + Math.random() * 19;
    festivalParticlePositions[idx + 2] = 8.9 + Math.random() * 34;
    festivalParticleColors[idx] = 1;
    festivalParticleColors[idx + 1] = 1;
    festivalParticleColors[idx + 2] = 1;
  }
  const festGeo = new THREE.BufferGeometry();
  festGeo.setAttribute('position', new THREE.BufferAttribute(festivalParticlePositions, 3));
  festGeo.setAttribute('color', new THREE.BufferAttribute(festivalParticleColors, 3));
  const festivalParticleMat = new THREE.PointsMaterial({
    size: isLightweight ? 0.24 : 0.2,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const festivalParticleSystem = new THREE.Points(festGeo, festivalParticleMat);
  festivalParticleSystem.frustumCulled = false;
  festivalParticleSystem.visible = false;
  group.add(festivalParticleSystem);

  // Realistic PBR Materials
  const whiteFacadeMat = new THREE.MeshStandardMaterial({
    color: 0xf4f4f1,
    bumpMap: createStuccoBumpTexture(anisotropy),
    bumpScale: 0.012,
    roughness: 0.78,
    metalness: 0.03,
  });
  const blackFrameMat = new THREE.MeshStandardMaterial({
    color: 0x151619,
    roughness: 0.32,
    metalness: 0.72,
    envMapIntensity: 1.2,
  });
  const subwayWallMat = new THREE.MeshPhysicalMaterial({
    map: createSubwayTileTexture(anisotropy),
    bumpMap: createSubwayBumpTexture(anisotropy),
    bumpScale: 0.024,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.35,
    clearcoatRoughness: 0.2,
  });
  const kitchenSubwayMat = new THREE.MeshPhysicalMaterial({
    map: createWhiteSubwayTileTexture(anisotropy),
    bumpMap: createSubwayBumpTexture(anisotropy),
    bumpScale: 0.02,
    roughness: 0.16,
    metalness: 0.05,
    clearcoat: 0.58,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.15,
  });
  const kitchenMarbleMat = new THREE.MeshPhysicalMaterial({
    map: createWhiteMarbleWallTileTexture(anisotropy),
    roughness: 0.2,
    metalness: 0.04,
    clearcoat: 0.45,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.1,
  });
  const lobbyConcreteMat = new THREE.MeshStandardMaterial({
    map: createLobbyConcreteWallTexture(anisotropy),
    roughness: 0.78,
    metalness: 0.04,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.06,
    metalness: 0.08,
    transparent: true,
    opacity: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.9,
    envMapIntensity: 1.4,
    depthWrite: false,
  });

  // =========================================================================
  // FLOORS (Polished Checkered Diner Floor + Commercial Kitchen Floor)
  // =========================================================================
  const diningTex = createDiningTileTexture(anisotropy);
  const diningFloorMat = new THREE.MeshPhysicalMaterial({
    map: diningTex.map,
    normalMap: diningTex.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: diningTex.roughnessMap,
    roughness: 0.26,
    metalness: 0.08,
    clearcoat: 0.48,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.15,
  });
  const diningFloor = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 7.6), diningFloorMat);
  diningFloor.rotation.x = -Math.PI / 2;
  diningFloor.position.set(0, 0, 4.45);
  diningFloor.receiveShadow = true;
  group.add(diningFloor);

  const kitchenFloorMat = new THREE.MeshPhysicalMaterial({
    map: createKitchenFloorTexture(anisotropy),
    roughness: 0.36,
    metalness: 0.06,
    clearcoat: 0.2,
    clearcoatRoughness: 0.26,
  });
  const kitchenFloor = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 6.2), kitchenFloorMat);
  kitchenFloor.rotation.x = -Math.PI / 2;
  kitchenFloor.position.set(0, 0.004, -2.3);
  kitchenFloor.receiveShadow = true;
  group.add(kitchenFloor);

  // Expanded Sleek Dark Charcoal Plaza Promenade (220m wide across the expanded Naseem district)
  const sidewalkTex = createSidewalkConcreteTextures(anisotropy);
  const sidewalkMat = new THREE.MeshPhysicalMaterial({
    map: sidewalkTex.map,
    bumpMap: sidewalkTex.bumpMap,
    normalMap: sidewalkTex.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: sidewalkTex.roughnessMap,
    bumpScale: 0.012,
    roughness: 0.34,
    metalness: 0.14,
    clearcoat: 0.56,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.35,
  });
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(220, 0.14, 5.4), sidewalkMat);
  sidewalk.position.set(0, -0.07, 10.9);
  sidewalk.receiveShadow = true;
  group.add(sidewalk);

  const curbMat = new THREE.MeshStandardMaterial({ color: 0x2d3038, roughness: 0.72 });
  const curb = new THREE.Mesh(new THREE.BoxGeometry(220, 0.16, 0.28), curbMat);
  curb.position.set(0, -0.06, 13.7);
  curb.receiveShadow = true;
  group.add(curb);

  const asphaltTex = createAsphaltPuddleTextures(anisotropy);
  const asphaltMat = new THREE.MeshPhysicalMaterial({
    map: asphaltTex.map,
    bumpMap: asphaltTex.bumpMap,
    normalMap: asphaltTex.normalMap,
    normalScale: new THREE.Vector2(0.68, 0.68),
    roughnessMap: asphaltTex.roughnessMap,
    bumpScale: 0.014,
    roughness: 0.86,
    metalness: 0.14,
    clearcoat: 0.36,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.55,
  });
  const street = new THREE.Mesh(new THREE.PlaneGeometry(1280, 380), asphaltMat);
  street.rotation.x = -Math.PI / 2;
  street.position.set(80, -0.14, 110.0);
  street.receiveShadow = true;
  group.add(street);

  const stripeDummy = new THREE.Object3D();

  const groundExtend = new THREE.Mesh(
    new THREE.PlaneGeometry(2200, 1600),
    new THREE.MeshStandardMaterial({ color: 0x13161f, roughness: 0.95 })
  );
  groundExtend.rotation.x = -Math.PI / 2;
  groundExtend.position.set(80, -0.17, 90);
  group.add(groundExtend);

  // Shared solid world colliders (parked cars + apartments + commercial towers)
  const cityColliders: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }> = [];
  const registerBoxCollider = (cx: number, cz: number, widthX: number, depthZ: number) => {
    cityColliders.push({
      minX: cx - widthX * 0.5,
      maxX: cx + widthX * 0.5,
      minZ: cz - depthZ * 0.5,
      maxZ: cz + depthZ * 0.5,
    });
  };

  // =========================================================================
  // INTERIOR ARCHITECTURAL WALLS, CAD-FAITHFUL BACK OFFICE (مكتب) &
  // REAR-RIGHT 1.50m EMERGENCY EXIT CORRIDOR (مخرج طوارئ)
  // =========================================================================
  const jambMat = new THREE.MeshStandardMaterial({ color: 0x3b3f47, metalness: 0.78, roughness: 0.3 });
  const storageWallMat = new THREE.MeshStandardMaterial({ color: 0xf0e7de, roughness: 0.78 });

  // Dividing Wall separating Kitchen (Z > -5.30) from Back-Left Office (مكتب, Z = -8.60..-5.30)
  // Leaves Rear-Right Corridor (X = +2.82..+4.60) open straight through to Emergency Exit!
  const officeFrontWall = new THREE.Mesh(new THREE.BoxGeometry(7.55, 4.02, 0.22), kitchenMarbleMat);
  officeFrontWall.position.set(-0.945, 2.01, -5.3);
  officeFrontWall.receiveShadow = true;
  group.add(officeFrontWall);

  // Office Right Partition Wall at X = +2.82 (split for open doorway Z = -6.70..-5.55)
  const officeDoorBackWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.02, 1.95), storageWallMat);
  officeDoorBackWall.position.set(2.82, 2.01, -7.675);
  group.add(officeDoorBackWall);
  const officeDoorFrontStub = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.02, 0.28), storageWallMat);
  officeDoorFrontStub.position.set(2.82, 2.01, -5.44);
  group.add(officeDoorFrontStub);
  const officeDoorLintel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.62, 1.15), storageWallMat);
  officeDoorLintel.position.set(2.82, 3.21, -6.125);
  group.add(officeDoorLintel);
  [-6.7, -5.55].forEach((jz) => {
    const j = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.4, 0.08), jambMat);
    j.position.set(2.82, 1.2, jz);
    group.add(j);
  });
  const officeDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 1.23), jambMat);
  officeDoorHeader.position.set(2.82, 2.42, -6.125);
  group.add(officeDoorHeader);

  const storageSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.32),
    new THREE.MeshStandardMaterial({
      map: createStorageSignTexture(anisotropy),
      emissive: 0xffffff,
      emissiveMap: createStorageSignTexture(anisotropy),
      emissiveIntensity: 0.25,
      roughness: 0.35,
    })
  );
  storageSign.rotation.y = Math.PI / 2;
  storageSign.position.set(2.94, 2.74, -6.125);
  group.add(storageSign);

  // Open Heavy Dark-Charcoal Office/Storage Door Leaf swung inward into مكتب
  const storageDoorPivot = new THREE.Group();
  storageDoorPivot.position.set(2.76, 0, -5.58);
  storageDoorPivot.rotation.y = Math.PI * 0.56;
  const storageDoorSlab = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 2.34, 1.06),
    new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.52, metalness: 0.38 })
  );
  storageDoorSlab.position.set(0, 1.17, -0.53);
  storageDoorSlab.castShadow = true;
  storageDoorPivot.add(storageDoorSlab);
  const sDoorHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.03, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.2 })
  );
  sDoorHandle.position.set(0, 1.05, -0.94);
  storageDoorPivot.add(sDoorHandle);
  group.add(storageDoorPivot);

  // Back Kitchen Partition Wall (مطبخ خلفي, X = +2.36, Z = -3.45..+0.72 closing flush to counter gate) + Front Alcove Return (Z = -0.35)
  const backKitchenDivider = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.02, 4.18), kitchenSubwayMat);
  backKitchenDivider.position.set(2.36, 2.01, -1.365);
  backKitchenDivider.castShadow = true;
  backKitchenDivider.receiveShadow = true;
  group.add(backKitchenDivider);

  const backKitchenAlcoveWall = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.02, 0.18), kitchenSubwayMat);
  backKitchenAlcoveWall.position.set(2.92, 2.01, -0.35);
  backKitchenAlcoveWall.castShadow = true;
  backKitchenAlcoveWall.receiveShadow = true;
  group.add(backKitchenAlcoveWall);

  // Walkable Office & Storage Floor (X: -4.60..+4.60, Z: -8.60..-5.30)
  const storageFloorMat = new THREE.MeshPhysicalMaterial({
    map: createKitchenFloorTexture(anisotropy),
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.22,
    clearcoatRoughness: 0.24,
  });
  const storageFloor = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 3.4), storageFloorMat);
  storageFloor.rotation.x = -Math.PI / 2;
  storageFloor.position.set(0, 0.005, -7.0);
  storageFloor.receiveShadow = true;
  group.add(storageFloor);

  // Exterior Ground-Floor Back Wall (Z = -8.60) split for Back-Right Emergency Exit (X = +3.05..+4.35)
  const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(7.8, 4.02, 0.25), storageWallMat);
  backWallLeft.position.set(-0.85, 2.01, -8.6);
  backWallLeft.receiveShadow = true;
  group.add(backWallLeft);

  const backWallRightStub = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.02, 0.25), storageWallMat);
  backWallRightStub.position.set(4.575, 2.01, -8.6);
  group.add(backWallRightStub);

  const storageExitLintel = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.62, 0.25), storageWallMat);
  storageExitLintel.position.set(3.7, 3.21, -8.6);
  group.add(storageExitLintel);

  // Exterior dark architectural backing along rear office wall (X = -4.72..+3.05, Z = -8.76)
  const kitchenBackExterior = new THREE.Mesh(
    new THREE.BoxGeometry(7.85, 4.02, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.86 })
  );
  kitchenBackExterior.position.set(-0.85, 2.01, -8.76);
  group.add(kitchenBackExterior);

  // Brushed-Steel Emergency Exit Jambs + Header + Illuminated EXIT · مخرج طوارئ Sign (Top-Right Corner)
  [3.05, 4.35].forEach((ex) => {
    const eJamb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.3), jambMat);
    eJamb.position.set(ex, 1.2, -8.6);
    group.add(eJamb);
  });
  const eHeader = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 0.3), jambMat);
  eHeader.position.set(3.7, 2.42, -8.6);
  group.add(eHeader);

  const exitThreshold = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.018, 0.38), jambMat);
  exitThreshold.position.set(3.7, 0.009, -8.6);
  group.add(exitThreshold);

  const exitSignCanvas = document.createElement('canvas');
  exitSignCanvas.width = 256;
  exitSignCanvas.height = 96;
  const exCtx = exitSignCanvas.getContext('2d')!;
  exCtx.fillStyle = '#052e16';
  exCtx.fillRect(0, 0, 256, 96);
  exCtx.strokeStyle = '#22c55e';
  exCtx.lineWidth = 6;
  exCtx.strokeRect(4, 4, 248, 88);
  exCtx.fillStyle = '#dcfce7';
  exCtx.font = '900 38px "Outfit", sans-serif';
  exCtx.textAlign = 'center';
  exCtx.fillText('EXIT  مخرج', 128, 62);
  const exitSignTex = new THREE.CanvasTexture(exitSignCanvas);
  exitSignTex.colorSpace = THREE.SRGBColorSpace;
  const exitSignMat = new THREE.MeshStandardMaterial({
    map: exitSignTex,
    emissive: 0x22c55e,
    emissiveMap: exitSignTex,
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });
  const storageExitSignBox = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.28, 0.1), [
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    exitSignMat,
    exitSignMat,
  ]);
  storageExitSignBox.position.set(3.7, 2.66, -8.6);
  group.add(storageExitSignBox);

  // Outward-Swinging Heavy Steel Fire Exit Door at Back-Right (hinged at X = +3.05, Z = -8.60)
  const storageExitDoorPivot = new THREE.Group();
  storageExitDoorPivot.position.set(3.05, 0, -8.6);
  const exitDoorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 2.34, 0.075),
    new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.65, roughness: 0.36 })
  );
  exitDoorPanel.position.set(0.62, 1.17, 0);
  exitDoorPanel.castShadow = true;
  storageExitDoorPivot.add(exitDoorPanel);

  const exitVisionGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.56, 0.085),
    new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, roughness: 0.14, transparent: true, opacity: 0.45 })
  );
  exitVisionGlass.position.set(0.95, 1.62, 0);
  storageExitDoorPivot.add(exitVisionGlass);

  const panicBarMount = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.1, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
  );
  panicBarMount.position.set(0.62, 1.02, 0.055);
  storageExitDoorPivot.add(panicBarMount);

  const panicPushBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.055, 0.055),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.22 })
  );
  panicPushBar.position.set(0.62, 1.02, 0.09);
  storageExitDoorPivot.add(panicPushBar);

  const extPullHandle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.32, 0.06), jambMat);
  extPullHandle.position.set(1.06, 1.06, -0.065);
  storageExitDoorPivot.add(extPullHandle);

  tagInteractive(storageExitDoorPivot, {
    id: 'storage-exit',
    kind: 'storage-exit',
    label: 'Emergency Exit (مخرج طوارئ — Open Door)',
  });
  group.add(storageExitDoorPivot);

  // Exterior Concrete Rear Loading Apron, Flanking Safety Bollards & Bulkhead Sconce outside Back-Right Exit
  const rearLoadingPad = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 0.12, 2.55),
    new THREE.MeshStandardMaterial({ color: 0x3f444e, roughness: 0.85 })
  );
  rearLoadingPad.position.set(0.3, -0.055, -9.88);
  rearLoadingPad.receiveShadow = true;
  group.add(rearLoadingPad);

  const rearExitLamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.14, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xfbbf24, emissiveIntensity: 1.5 })
  );
  rearExitLamp.position.set(3.7, 2.38, -8.76);
  group.add(rearExitLamp);

  [
    [2.45, -10.85],
    [4.95, -10.85],
  ].forEach(([bx, bz]) => {
    const rBollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.1, 0.82, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
    );
    rBollard.position.set(bx, 0.41, bz);
    rBollard.castShadow = true;
    group.add(rBollard);
  });

  // Back Office Ceiling Lights
  const storageSpotMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfde68a,
    emissiveIntensity: 2.2,
  });
  [
    [-3.2, -6.95],
    [-0.4, -6.95],
    [3.7, -6.95],
  ].forEach(([sx, sz]) => {
    const spotRing = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 14), storageSpotMat);
    spotRing.position.set(sx, 3.98, sz);
    group.add(spotRing);
  });

  // Office (مكتب) Furniture matching CAD Floor Plan:
  // 1.60m x 0.85m Office Desk + Rolling Chair (left) + 0.60m Round Table + Chair (right)
  const officeWoodMat = new THREE.MeshStandardMaterial({ color: 0x785032, roughness: 0.52 });
  const officeChairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58 });
  const officeDeskGroup = new THREE.Group();
  officeDeskGroup.position.set(-3.25, 0, -7.05);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 1.6), officeWoodMat);
  deskTop.position.y = 0.76;
  deskTop.castShadow = true;
  officeDeskGroup.add(deskTop);
  [
    [-0.36, -0.72],
    [0.36, -0.72],
    [-0.36, 0.72],
    [0.36, 0.72],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), blackFrameMat);
    leg.position.set(lx, 0.375, lz);
    officeDeskGroup.add(leg);
  });
  // Laptop & paperwork on desk
  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.34), jambMat);
  laptopBase.position.set(0.05, 0.795, -0.15);
  officeDeskGroup.add(laptopBase);
  const laptopLid = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.24, 0.34), jambMat);
  laptopLid.position.set(0.18, 0.91, -0.15);
  laptopLid.rotation.z = -0.22;
  officeDeskGroup.add(laptopLid);

  // Executive Boss Contract Portfolio & Gold Plaque on Desk (Become Boss for 100,000 SAR)
  const bossFolio = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.024, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.25 })
  );
  bossFolio.position.set(-0.06, 0.797, 0.38);
  bossFolio.rotation.y = 0.14;
  officeDeskGroup.add(bossFolio);
  const bossGoldSeal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.012, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.55,
      metalness: 0.88,
      roughness: 0.18,
    })
  );
  bossGoldSeal.position.set(-0.04, 0.814, 0.38);
  officeDeskGroup.add(bossGoldSeal);
  const bossNameplate = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.075, 0.24),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.45,
      metalness: 0.78,
      roughness: 0.22,
    })
  );
  bossNameplate.position.set(0.24, 0.822, 0.36);
  bossNameplate.rotation.z = 0.26;
  officeDeskGroup.add(bossNameplate);

  tagInteractive(officeDeskGroup, {
    id: 'storage-boss-desk',
    kind: 'boss-desk',
    label: 'Executive Boss Desk — Become Boss (100,000 SAR)',
  });
  group.add(officeDeskGroup);

  // Rolling Swivel Chair behind desk (facing +X)
  const officeChair = new THREE.Group();
  officeChair.position.set(-3.98, 0, -7.05);
  const ocPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.44, 10), blackFrameMat);
  ocPole.position.y = 0.22;
  officeChair.add(ocPole);
  const ocBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 10), blackFrameMat);
  ocBase.position.y = 0.04;
  officeChair.add(ocBase);
  const ocSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.48), officeChairMat);
  ocSeat.position.y = 0.46;
  officeChair.add(ocSeat);
  const ocBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.46), officeChairMat);
  ocBack.position.set(-0.2, 0.76, 0);
  officeChair.add(ocBack);
  group.add(officeChair);

  // Small Round Office Table (0.60m dia) + Chair (0.50m) per CAD plan
  const roundOfficeTable = new THREE.Group();
  roundOfficeTable.position.set(-2.12, 0, -7.05);
  const rTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 18), officeWoodMat);
  rTop.position.y = 0.74;
  roundOfficeTable.add(rTop);
  const rLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.72, 10), blackFrameMat);
  rLeg.position.y = 0.36;
  roundOfficeTable.add(rLeg);
  const rBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 14), blackFrameMat);
  rBase.position.y = 0.015;
  roundOfficeTable.add(rBase);
  group.add(roundOfficeTable);

  const guestOfficeChair = new THREE.Group();
  guestOfficeChair.position.set(-2.12, 0, -6.32);
  const gcSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.06, 14), officeChairMat);
  gcSeat.position.y = 0.45;
  guestOfficeChair.add(gcSeat);
  const gcBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.21, 0.36, 14, 1, true, Math.PI * 0.6, Math.PI * 0.8),
    officeChairMat
  );
  gcBack.position.y = 0.64;
  gcBack.rotation.y = Math.PI;
  guestOfficeChair.add(gcBack);
  const gcLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 8), blackFrameMat);
  gcLeg.position.y = 0.22;
  guestOfficeChair.add(gcLeg);
  group.add(guestOfficeChair);

  // Interactive Supply Market Tablet mounted on Office Left Wall above Desk (X = -4.45, Y = 1.48, Z = -7.05)
  const supplyTabletGroup = new THREE.Group();
  supplyTabletGroup.position.set(-4.45, 1.48, -7.05);
  supplyTabletGroup.rotation.y = Math.PI / 2;
  const stFrame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.04), blackFrameMat);
  supplyTabletGroup.add(stFrame);
  const stScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.26),
    new THREE.MeshStandardMaterial({
      color: 0x052e16,
      emissive: 0x10b981,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    })
  );
  stScreen.position.z = 0.022;
  supplyTabletGroup.add(stScreen);
  tagInteractive(supplyTabletGroup, {
    id: 'storage-supply-market',
    kind: 'supply-market',
    label: 'Supply Order Tablet (Order Buns, Cheese & More)',
  });
  group.add(supplyTabletGroup);

  // Walk-In Freezer / Cooler Unit on Back Wall of Office/Storage Wing (X = +1.65, Z = -8.42, facing +Z)
  const coolerGroup = new THREE.Group();
  coolerGroup.position.set(1.65, 0, -8.42);
  coolerGroup.rotation.y = -Math.PI / 2;
  const coolerDoorMat = new THREE.MeshStandardMaterial({
    color: 0xb8bec7,
    metalness: 0.82,
    roughness: 0.34,
  });
  const coolerDoor = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 1.35), coolerDoorMat);
  coolerDoor.position.set(0, 1.1, 0);
  coolerGroup.add(coolerDoor);
  const coolerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.32, 1.5), jambMat);
  coolerFrame.position.set(-0.03, 1.16, 0);
  coolerGroup.add(coolerFrame);
  const coolerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.05), jambMat);
  coolerHandle.position.set(0.08, 1.08, 0.42);
  coolerGroup.add(coolerHandle);
  const coolerWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.46),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.28 })
  );
  coolerWindow.rotation.y = Math.PI / 2;
  coolerWindow.position.set(0.06, 1.56, 0);
  coolerGroup.add(coolerWindow);
  const tempDisplay = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.1, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x052e16, emissive: 0x22c55e, emissiveIntensity: 0.85 })
  );
  tempDisplay.position.set(0.04, 2.06, 0.55);
  coolerGroup.add(tempDisplay);
  tagInteractive(coolerGroup, {
    id: 'storage-cooler',
    kind: 'storage-cooler',
    label: 'Walk-In Freezer (-18°C)',
  });
  group.add(coolerGroup);

  // Storage Wire Shelving Rack along Office Back Wall (X = -0.85, Z = -8.15) with Patty & Bun Crates
  const crateFriesTex = createCrateLabelTexture(anisotropy, 'BUCKET FRIES', '#DC2626');
  const crateBunsTex = createCrateLabelTexture(anisotropy, 'BRIOCHE BUNS', '#D97706');
  const crateSauceTex = createCrateLabelTexture(anisotropy, 'ARBISH SAUCES', '#1F2937');
  const rackMetalMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.82, roughness: 0.35 });

  const buildStorageRack = (rx: number, rz: number, rotY = 0) => {
    const rack = new THREE.Group();
    rack.position.set(rx, 0, rz);
    rack.rotation.y = rotY;
    const w = 1.65;
    const d = 0.56;
    [
      [-w / 2 + 0.03, -d / 2 + 0.03],
      [w / 2 - 0.03, -d / 2 + 0.03],
      [-w / 2 + 0.03, d / 2 - 0.03],
      [w / 2 - 0.03, d / 2 - 0.03],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.15, 8), rackMetalMat);
      post.position.set(px, 1.075, pz);
      rack.add(post);
    });
    [0.2, 0.82, 1.44, 2.05].forEach((sy) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), rackMetalMat);
      shelf.position.set(0, sy, 0);
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      rack.add(shelf);
    });
    group.add(rack);
    return rack;
  };

  const rack1 = buildStorageRack(-1.65, -8.15, 0);
  const storagePattyCrate = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.34, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 })
  );
  storagePattyCrate.position.set(-0.42, 1.01, 0);
  tagInteractive(storagePattyCrate, {
    id: 'storage-patty',
    kind: 'storage-patty',
    label: 'Restock Beef Patty Crate',
  });
  rack1.add(storagePattyCrate);

  const storageBunCrate = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.32, 0.42),
    new THREE.MeshStandardMaterial({ map: crateBunsTex, roughness: 0.68 })
  );
  storageBunCrate.position.set(0.38, 1.0, 0);
  tagInteractive(storageBunCrate, {
    id: 'storage-bun',
    kind: 'storage-bun',
    label: 'Restock Brioche Bun Crate',
  });
  rack1.add(storageBunCrate);

  const friesCase1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.34, 0.42),
    new THREE.MeshStandardMaterial({ map: crateFriesTex, roughness: 0.72 })
  );
  friesCase1.position.set(-0.38, 1.63, 0);
  rack1.add(friesCase1);
  const sauceCase = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.34, 0.42),
    new THREE.MeshStandardMaterial({ map: crateSauceTex, roughness: 0.72 })
  );
  sauceCase.position.set(0.38, 1.63, 0);
  rack1.add(sauceCase);

  const flourSackMat = new THREE.MeshStandardMaterial({
    map: createFlourSackTexture(anisotropy),
    roughness: 0.88,
  });
  const dunnageRack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.56), rackMetalMat);
  dunnageRack.position.set(-3.35, 0.08, -8.15);
  group.add(dunnageRack);
  const sack1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.44), flourSackMat);
  sack1.position.set(-3.35, 0.24, -8.15);
  group.add(sack1);

  const storeWaterJug = new THREE.Group();
  storeWaterJug.position.set(-4.1, 0, -8.1);
  const jugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.42, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, transparent: true, opacity: 0.82, roughness: 0.15 })
  );
  jugBody.position.y = 0.21;
  storeWaterJug.add(jugBody);
  const jugNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.06, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35 })
  );
  jugNeck.position.y = 0.46;
  storeWaterJug.add(jugNeck);
  group.add(storeWaterJug);

  // Storage Room Cleaning Station & Broom Rack (X = +0.10, Z = -8.35, between shelving rack & cooler)
  const broomStationGroup = new THREE.Group();
  broomStationGroup.position.set(0.1, 0, -8.34);

  const broomMountBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.09, 0.06),
    jambMat
  );
  broomMountBar.position.set(0, 1.38, -0.04);
  broomStationGroup.add(broomMountBar);

  const broomClip = new THREE.Mesh(
    new THREE.TorusGeometry(0.026, 0.009, 8, 14, Math.PI * 1.45),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.4 })
  );
  broomClip.rotation.x = Math.PI / 2;
  broomClip.rotation.z = -Math.PI * 0.22;
  broomClip.position.set(-0.1, 1.38, 0.02);
  broomStationGroup.add(broomClip);

  const broomSignCanvas = document.createElement('canvas');
  broomSignCanvas.width = 256;
  broomSignCanvas.height = 96;
  const brCtx = broomSignCanvas.getContext('2d')!;
  brCtx.fillStyle = '#18181b';
  brCtx.fillRect(0, 0, 256, 96);
  brCtx.strokeStyle = '#f59e0b';
  brCtx.lineWidth = 6;
  brCtx.strokeRect(4, 4, 248, 88);
  brCtx.fillStyle = '#fde68a';
  brCtx.font = '900 30px "Outfit", sans-serif';
  brCtx.textAlign = 'center';
  brCtx.fillText('BROOM · مكنسة', 128, 44);
  brCtx.fillStyle = '#a1a1aa';
  brCtx.font = '700 20px "Outfit", sans-serif';
  brCtx.fillText('SWEEP DUST', 128, 74);
  const broomSignTex = new THREE.CanvasTexture(broomSignCanvas);
  broomSignTex.colorSpace = THREE.SRGBColorSpace;
  const broomSignMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.24, 0.03),
    new THREE.MeshStandardMaterial({
      map: broomSignTex,
      emissive: 0xf59e0b,
      emissiveMap: broomSignTex,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    })
  );
  broomSignMesh.position.set(0, 1.66, -0.05);
  broomStationGroup.add(broomSignMesh);

  // Yellow janitorial bucket beside the broom rack
  const janBucketMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36 });
  const janBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 16), janBucketMat);
  janBucket.position.set(0.24, 0.16, 0.16);
  janBucket.castShadow = true;
  broomStationGroup.add(janBucket);
  const janWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.02, 14),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      roughness: 0.08,
    })
  );
  janWater.position.set(0.24, 0.24, 0.16);
  broomStationGroup.add(janWater);

  // Removable 3D Broom hanging on the rack (hidden when player picks it up)
  const storageBroomMesh = buildBroomMesh();
  storageBroomMesh.position.set(-0.1, 0.08, 0.05);
  storageBroomMesh.rotation.z = -0.05;
  broomStationGroup.add(storageBroomMesh);

  tagInteractive(broomStationGroup, {
    id: 'storage-broom',
    kind: 'storage-broom',
    label: 'Storage Broom (Clean Dust)',
  });
  group.add(broomStationGroup);

  const breakerPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.64, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.35, roughness: 0.4 })
  );
  breakerPanel.position.set(4.52, 2.08, -5.85);
  group.add(breakerPanel);

  // Left & Right side walls at X = ±4.72 (clear interior width 9.20m)
  const leftRearWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.02, 9.3), kitchenMarbleMat);
  leftRearWall.position.set(-4.72, 2.01, -4.0);
  group.add(leftRearWall);
  const leftLobbyWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.25, 7.75), lobbyConcreteMat);
  leftLobbyWall.position.set(-4.72, 2.125, 4.525);
  group.add(leftLobbyWall);

  const rightRearWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.02, 9.3), kitchenSubwayMat);
  rightRearWall.position.set(4.72, 2.01, -4.0);
  group.add(rightRearWall);
  const rightLobbyWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.25, 7.75), lobbyConcreteMat);
  rightLobbyWall.position.set(4.72, 2.125, 4.525);
  group.add(rightLobbyWall);

  // Clean vertical matte-black steel reveal trim hiding kitchen-to-lobby wall transition
  [-4.72, 4.72].forEach((wx) => {
    const wallSeamTrim = new THREE.Mesh(new THREE.BoxGeometry(0.275, 4.04, 0.045), blackFrameMat);
    wallSeamTrim.position.set(wx, 2.02, 0.65);
    group.add(wallSeamTrim);
  });

  // Left Lobby Feature Wall Mural: "Have a Burger and be Happy" above concrete bar
  const happyMural = createHappyBurgerMuralTextures(anisotropy);
  const muralFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 2.25),
    new THREE.MeshStandardMaterial({
      map: happyMural.map,
      emissive: 0xffffff,
      emissiveMap: happyMural.emissiveMap,
      emissiveIntensity: 1.45,
      transparent: true,
      depthWrite: false,
      roughness: 0.65,
    })
  );
  muralFace.position.set(-4.58, 2.25, 2.75);
  muralFace.rotation.y = Math.PI / 2;
  group.add(muralFace);

  // Glowing Red Cursive "Arbish" Neon Sign & Framed Portrait above Left Bar
  const leftWallNeonTex = createNeonScriptSignTexture(anisotropy, 'Arbish', '#EF4444', true);
  const leftWallNeon = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.44),
    new THREE.MeshBasicMaterial({ map: leftWallNeonTex, transparent: true, side: THREE.DoubleSide })
  );
  leftWallNeon.position.set(-4.56, 3.32, 4.55);
  leftWallNeon.rotation.y = Math.PI / 2;
  group.add(leftWallNeon);

  const leftPortraitFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.75, 1.1), blackFrameMat);
  leftPortraitFrame.position.set(-4.57, 2.18, 4.55);
  leftPortraitFrame.castShadow = true;
  group.add(leftPortraitFrame);

  const leftPortraitTex = createWallPortraitTexture(anisotropy);
  const leftPortraitMat = new THREE.MeshPhysicalMaterial({
    map: leftPortraitTex,
    emissive: 0xffffff,
    emissiveMap: leftPortraitTex,
    emissiveIntensity: 0.26,
    roughness: 0.24,
    metalness: 0.02,
    clearcoat: 0.35,
    clearcoatRoughness: 0.18,
  });
  const leftPortraitArt = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.66), leftPortraitMat);
  leftPortraitArt.position.set(-4.535, 2.18, 4.55);
  leftPortraitArt.rotation.y = Math.PI / 2;
  group.add(leftPortraitArt);

  // Subtle white frame corner protectors & sleek gallery picture light above portrait
  const cornerTabMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  [
    [2.99, 5.04],
    [1.37, 4.06],
  ].forEach(([ty, tz]) => {
    const cornerTab = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.1, 0.1), cornerTabMat);
    cornerTab.position.set(-4.568, ty, tz);
    group.add(cornerTab);
  });
  const picLightArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 0.04), blackFrameMat);
  picLightArm.position.set(-4.48, 3.09, 4.55);
  group.add(picLightArm);
  const picLightHood = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.036, 0.72), blackFrameMat);
  picLightHood.position.set(-4.38, 3.07, 4.55);
  group.add(picLightHood);
  const picLightGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.05),
    new THREE.MeshBasicMaterial({ color: 0xfff3d1 })
  );
  picLightGlow.position.set(-4.38, 3.05, 4.55);
  picLightGlow.rotation.x = Math.PI / 2;
  group.add(picLightGlow);

  const permitGridTex = createPermitGridTexture(anisotropy);
  const permitGrid = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 1.08),
    new THREE.MeshStandardMaterial({ map: permitGridTex, roughness: 0.35 })
  );
  permitGrid.position.set(-4.57, 2.35, 1.35);
  permitGrid.rotation.y = Math.PI / 2;
  group.add(permitGrid);

  // Inner-End Dracaena Plant beside Front Order Counter (X = -4.24, Z = 1.38)
  const cornerPlant = new THREE.Group();
  cornerPlant.position.set(-4.24, 0, 1.38);
  const cpPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.42 })
  );
  cpPot.position.y = 0.17;
  cpPot.castShadow = true;
  cornerPlant.add(cpPot);
  const cpLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, side: THREE.DoubleSide });
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.62, 5), cpLeafMat);
    spike.position.set(Math.cos(ang) * 0.09, 0.6 + (i % 3) * 0.1, Math.sin(ang) * 0.09);
    spike.rotation.z = -Math.cos(ang) * (0.45 + (i % 2) * 0.22);
    spike.rotation.x = Math.sin(ang) * (0.45 + (i % 2) * 0.22);
    cornerPlant.add(spike);
  }
  group.add(cornerPlant);

  // Extended Left-Wall Concrete High Bar (6.00m long, Z = 1.65..7.65) + 6 Alternating Silver & Red Stools starting right inside entrance
  const leftBarCounter = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.04, 6.0), lobbyConcreteMat);
  leftBarCounter.position.set(-4.34, 0.52, 4.65);
  leftBarCounter.castShadow = true;
  leftBarCounter.receiveShadow = true;
  group.add(leftBarCounter);

  const silverTolixMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.82, roughness: 0.28 });
  const redTolixMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.45, roughness: 0.34 });
  [2.15, 3.17, 4.19, 5.21, 6.23, 7.25].forEach((sz, idx) => {
    const stoolMat = idx % 2 === 0 ? silverTolixMat : redTolixMat;
    const stoolGroup = new THREE.Group();
    stoolGroup.position.set(-3.82, 0, sz);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.32), stoolMat);
    seat.position.y = 0.74;
    seat.castShadow = true;
    stoolGroup.add(seat);

    const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.32), stoolMat);
    backRest.position.set(0.15, 0.86, 0);
    stoolGroup.add(backRest);

    [
      [-0.13, -0.13],
      [0.13, -0.13],
      [-0.13, 0.13],
      [0.13, 0.13],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.74, 0.03), stoolMat);
      leg.position.set(lx, 0.37, lz);
      stoolGroup.add(leg);
    });

    const footBrace = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.025, 0.27), stoolMat);
    footBrace.position.y = 0.26;
    stoolGroup.add(footBrace);
    group.add(stoolGroup);
  });

  // Underside Ceiling Beams, Exposed HVAC Duct & Navy Kitchen Ceiling (below Floor 2 slab Y=4.03)
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x1f2128, roughness: 0.6, metalness: 0.3 });
  [-4.2, -1.6, 1.0].forEach((bz) => {
    const isStairTrimmed = bz === 1.0;
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(isStairTrimmed ? 7.8 : 9.2, 0.14, 0.2),
      beamMat
    );
    beam.position.set(isStairTrimmed ? -0.7 : 0, 3.96, bz);
    group.add(beam);
  });
  const expandedDeckBeam = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 0.2), beamMat);
  expandedDeckBeam.position.set(-0.7, 3.96, 3.05);
  group.add(expandedDeckBeam);

  const blackDuctMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, metalness: 0.35, roughness: 0.55 });
  const hvacDuct = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 8.6, 16), blackDuctMat);
  hvacDuct.rotation.z = Math.PI / 2;
  hvacDuct.position.set(0, 3.74, -2.0);
  group.add(hvacDuct);

  const kitchenBlackDuct = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 6.2, 16), blackDuctMat);
  kitchenBlackDuct.rotation.x = Math.PI / 2;
  kitchenBlackDuct.position.set(0.85, 3.74, -2.5);
  group.add(kitchenBlackDuct);

  const galvDuctMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.82, roughness: 0.3 });
  const galvDarkSeamMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.4 });
  const corridorDuctGroup = new THREE.Group();
  corridorDuctGroup.position.set(3.55, 3.48, -0.95);
  // Square sheet-metal plenum box + bolted flange + tapered transition + round branch duct
  const ductPlenum = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.54, 0.76), galvDuctMat);
  corridorDuctGroup.add(ductPlenum);
  const ductFlange = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.6, 0.05), galvDarkSeamMat);
  ductFlange.position.set(0, 0, -0.38);
  corridorDuctGroup.add(ductFlange);
  const ductTaper = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.44, 14), galvDuctMat);
  ductTaper.rotation.x = Math.PI / 2;
  ductTaper.position.set(0.08, 0.04, 0.56);
  corridorDuctGroup.add(ductTaper);
  const ductRoundOut = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.65, 16), galvDuctMat);
  ductRoundOut.rotation.z = Math.PI / 2;
  ductRoundOut.position.set(0.45, 0.04, 0.56);
  corridorDuctGroup.add(ductRoundOut);
  group.add(corridorDuctGroup);

  // Twin Continuous Cool-White Linear LED Batten Strips down Back Kitchen Hallway Ceiling
  const corridorLedHousingMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
  const corridorLedGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 2.35,
    roughness: 0.15,
  });
  [-2.15, -3.95].forEach((lz) => {
    const ledHousing = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 1.45), corridorLedHousingMat);
    ledHousing.position.set(3.55, 3.98, lz);
    group.add(ledHousing);
    const ledTube = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.025, 1.4), corridorLedGlowMat);
    ledTube.position.set(3.55, 3.955, lz);
    group.add(ledTube);
  });

  const kitchenNavyCeiling = new THREE.Mesh(
    new THREE.PlaneGeometry(9.25, 5.95),
    new THREE.MeshStandardMaterial({ color: 0x10182b, roughness: 0.72, metalness: 0.08 })
  );
  kitchenNavyCeiling.rotation.x = Math.PI / 2;
  kitchenNavyCeiling.position.set(0, 4.01, -2.35);
  group.add(kitchenNavyCeiling);

  const diffuserMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const diffuserShadowMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
  [
    [-2.0, -1.8],
    [3.1, -2.8],
    [0.2, 0.2],
  ].forEach(([vx, vz]) => {
    const ventGroup = new THREE.Group();
    ventGroup.position.set(vx, 3.98, vz);
    ventGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.04, 18), diffuserMat));
    ventGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.046, 16), diffuserShadowMat));
    ventGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.054, 14), diffuserMat));
    group.add(ventGroup);
  });

  const pendantDomeMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.78,
    roughness: 0.24,
    side: THREE.DoubleSide,
  });
  const pendantBulbMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfffbeb,
    emissiveIntensity: 1.75,
  });
  [
    [-2.2, -1.6],
    [3.1, -2.2],
  ].forEach(([px, pz]) => {
    const kPendant = new THREE.Group();
    kPendant.position.set(px, 3.99, pz);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.15, 8), blackFrameMat);
    cord.position.y = -0.575;
    kPendant.add(cord);
    const dome = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.16, 18, 1, true), pendantDomeMat);
    dome.position.y = -1.24;
    kPendant.add(dome);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), pendantBulbMat);
    bulb.position.y = -1.28;
    kPendant.add(bulb);
    group.add(kPendant);
  });

  // =========================================================================
  // SECOND FLOOR MEZZANINE DECK (ميزانين, Y = 4.25), RIGHT-FRONT STAIRCASE & ATRIUM
  // =========================================================================
  const ceilingUnderMat = new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.85 });

  // Mezzanine Deck matching CAD plan (widened +2.00m to 9.20m clear interior):
  // Full rear section (X: -4.60..+4.60, Z: -8.60..+0.55) + Front-Left balcony overlook (X: -4.60..+3.18, Z: +0.55..+3.10)
  // Front-Right stairwell void (X: +3.18..+4.60, Z: +0.55..+4.85) + Front Atrium Void (Z: +3.10..+8.20)
  const deckSegments: Array<[number, number, number, number]> = [
    [0, -4.025, 9.2, 9.15],
    [-0.71, 1.825, 7.78, 2.55],
  ];
  // 2x2 large-format porcelain tiles per texture repeat -> 0.915m square tiles across both slabs
  const tileRepeatUnit = 1.83;
  deckSegments.forEach(([sx, sz, sw, sd]) => {
    const floor2Tiles = createSecondFloorTileTextures(
      anisotropy,
      sw / tileRepeatUnit,
      sd / tileRepeatUnit
    );
    const loftFloorMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: floor2Tiles.map,
      normalMap: floor2Tiles.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: floor2Tiles.roughnessMap,
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.34,
      clearcoatRoughness: 0.28,
      envMapIntensity: 1.05,
    });
    const deckSlabMaterials = [
      beamMat,
      beamMat,
      loftFloorMat,
      ceilingUnderMat,
      beamMat,
      beamMat,
    ];
    const slab = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.22, sd), deckSlabMaterials);
    slab.position.set(sx, 4.14, sz);
    slab.receiveShadow = true;
    slab.castShadow = true;
    group.add(slab);
  });

  // Walkable Veined Cream-Marble Staircase with Black Anti-Slip Nosing & Wall Handrail (Z = +4.85 at Y=0 up to Z = +0.55 at Y=4.25)
  const stairX = 3.88;
  const stepCount = 16;
  const stairMarbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: createStairMarbleTexture(anisotropy),
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.34,
    clearcoatRoughness: 0.22,
  });
  for (let i = 0; i < stepCount; i++) {
    const t = (i + 0.5) / stepCount;
    const stepY = t * 4.25;
    const stepZ = 4.85 - t * 4.3;
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.09, 0.3), stairMarbleMat);
    tread.position.set(stairX, stepY - 0.045, stepZ);
    tread.castShadow = true;
    tread.receiveShadow = true;
    group.add(tread);

    // Matte-black anti-slip nosing strip along the front edge of every tread
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.018, 0.026), blackFrameMat);
    nosing.position.set(stairX, stepY - 0.002, stepZ + 0.142);
    group.add(nosing);

    const riser = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.24, 0.04), stairMarbleMat);
    riser.position.set(stairX, stepY - 0.14, stepZ + 0.12);
    riser.receiveShadow = true;
    group.add(riser);
  }
  [3.24, 4.52].forEach((sx) => {
    const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 6.15), blackFrameMat);
    stringer.position.set(sx, 2.05, 2.7);
    stringer.rotation.x = Math.atan2(4.25, 4.3);
    stringer.castShadow = true;
    group.add(stringer);
  });
  const stairHandrail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 6.05, 10), blackFrameMat);
  stairHandrail.position.set(3.24, 2.98, 2.7);
  stairHandrail.rotation.x = Math.PI / 2 + Math.atan2(4.25, 4.3);
  group.add(stairHandrail);

  // Wall-mounted matte-black handrail & brackets along rightLobbyWall (X = 4.53)
  const wallHandrail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 5.95), blackFrameMat);
  wallHandrail.position.set(4.53, 2.96, 2.7);
  wallHandrail.rotation.x = Math.atan2(4.25, 4.3);
  group.add(wallHandrail);
  [0.18, 0.44, 0.7, 0.92].forEach((bf) => {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.055), blackFrameMat);
    bracket.position.set(4.565, 0.9 + bf * 4.18, 4.85 - bf * 4.3);
    group.add(bracket);
  });

  // Solid Matte-Concrete Under-Stair Divider Wall behind stair top, sealed flush to backKitchenDivider (X = +2.45..+4.60, Y = 0..4.035, Z = +0.55)
  const underStairDividerWall = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 4.035, 0.2),
    [
      lobbyConcreteMat,
      lobbyConcreteMat,
      lobbyConcreteMat,
      lobbyConcreteMat,
      lobbyConcreteMat,
      kitchenSubwayMat,
    ]
  );
  underStairDividerWall.position.set(3.525, 2.0175, 0.55);
  underStairDividerWall.castShadow = true;
  underStairDividerWall.receiveShadow = true;
  group.add(underStairDividerWall);

  // Tall Black-Framed Arched "Arbish" Floor Mirror facing lobby (+Z) on Under-Stair Wall
  const archedMirrorGroup = new THREE.Group();
  archedMirrorGroup.position.set(3.88, 0, 0.67);
  const archedGlassMat = new THREE.MeshPhysicalMaterial({
    map: createArchedMirrorTexture(anisotropy),
    roughness: 0.08,
    metalness: 0.55,
    clearcoat: 0.9,
  });
  const archW = 0.92;
  const archStraightH = 1.48;
  const archR = archW / 2;
  const mirrorShape = new THREE.Shape();
  mirrorShape.moveTo(-archR, 0);
  mirrorShape.lineTo(archR, 0);
  mirrorShape.lineTo(archR, archStraightH);
  mirrorShape.absarc(0, archStraightH, archR, 0, Math.PI, false);
  mirrorShape.closePath();

  const mirrorFaceMesh = new THREE.Mesh(new THREE.ShapeGeometry(mirrorShape, 24), archedGlassMat);
  mirrorFaceMesh.position.z = 0.03;
  const mUv = mirrorFaceMesh.geometry.attributes.uv;
  const mPos = mirrorFaceMesh.geometry.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    mUv.setXY(i, (mPos.getX(i) + archR) / archW, mPos.getY(i) / (archStraightH + archR));
  }
  mUv.needsUpdate = true;
  archedMirrorGroup.add(mirrorFaceMesh);

  [-archR - 0.02, archR + 0.02].forEach((fx) => {
    const sideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, archStraightH, 0.055), blackFrameMat);
    sideFrame.position.set(fx, archStraightH / 2, 0.02);
    archedMirrorGroup.add(sideFrame);
  });
  const topArchFrame = new THREE.Mesh(new THREE.TorusGeometry(archR + 0.02, 0.026, 8, 24, Math.PI), blackFrameMat);
  topArchFrame.position.set(0, archStraightH, 0.02);
  archedMirrorGroup.add(topArchFrame);
  group.add(archedMirrorGroup);

  // Burgundy "SCAN TO VIEW MENU" QR Poster mounted on Under-Stair Wall beside mirror (X = 2.95, Z = 0.66)
  const menuQrFaceMat = new THREE.MeshStandardMaterial({
    map: createMenuQrPosterTexture(anisotropy),
    roughness: 0.35,
  });
  const wallQrPosterFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.03), blackFrameMat);
  wallQrPosterFrame.position.set(2.95, 1.62, 0.665);
  wallQrPosterFrame.castShadow = true;
  group.add(wallQrPosterFrame);
  const wallQrPosterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.66), menuQrFaceMat);
  wallQrPosterFace.position.set(2.95, 1.62, 0.682);
  group.add(wallQrPosterFace);

  // Wall-Mounted Glossy Red Fire Extinguisher on Right Lobby Wall (X = 4.52, Z = 5.45)
  const extinguisherGroup = new THREE.Group();
  extinguisherGroup.position.set(4.52, 1.15, 5.45);
  const extCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.44, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.2, clearcoat: 0.85 })
  );
  extCylinder.castShadow = true;
  extinguisherGroup.add(extCylinder);
  const extNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.08, 10), blackFrameMat);
  extNeck.position.y = 0.25;
  extinguisherGroup.add(extNeck);
  group.add(extinguisherGroup);

  // Mezzanine Balcony Balustrade Railings (Front overlook Z = +3.10 & Stairwell Guard X = +3.18)
  const meshRailMat = new THREE.MeshPhysicalMaterial({
    color: 0x16181f,
    roughness: 0.45,
    metalness: 0.6,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const addBalustrade = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, len + 0.06), blackFrameMat);
    topRail.position.set(cx, 5.27, cz);
    topRail.rotation.y = angle;
    group.add(topRail);

    const meshPanel = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.9), meshRailMat);
    meshPanel.position.set(cx, 4.78, cz);
    meshPanel.rotation.y = angle + Math.PI / 2;
    group.add(meshPanel);

    const posts = Math.max(2, Math.round(len / 1.4) + 1);
    for (let i = 0; i < posts; i++) {
      const f = i / (posts - 1);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.02, 0.055), blackFrameMat);
      post.position.set(x1 + dx * f, 4.76, z1 + dz * f);
      group.add(post);
    }
  };
  addBalustrade(-4.55, 3.1, 3.18, 3.1);
  addBalustrade(3.18, 0.55, 3.18, 3.1);

  // Concrete Mezzanine Balcony Fascia & Glowing Neon-Red "SMASH TO PERFECTION" Sign facing lobby (+Z)
  const balconyConcreteFascia = new THREE.Mesh(
    new THREE.BoxGeometry(7.78, 0.36, 0.14),
    lobbyConcreteMat
  );
  balconyConcreteFascia.position.set(-0.71, 4.07, 3.07);
  balconyConcreteFascia.castShadow = true;
  balconyConcreteFascia.receiveShadow = true;
  group.add(balconyConcreteFascia);

  const smashNeonTex = createSmashPerfectionTextures(anisotropy);
  const smashNeonSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.05, 0.34),
    new THREE.MeshStandardMaterial({
      map: smashNeonTex.map,
      emissive: 0xffffff,
      emissiveMap: smashNeonTex.emissiveMap,
      emissiveIntensity: 1.9,
      transparent: true,
      alphaTest: 0.02,
      depthWrite: false,
      roughness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  smashNeonSign.position.set(-0.71, 4.075, 3.146);
  group.add(smashNeonSign);

  // Second Floor Perimeter Walls (Y = 4.25 to 8.55): match Floor 1 warm light architectural concrete
  const upperConcreteWallMat = lobbyConcreteMat;
  const upperBackWall = new THREE.Mesh(new THREE.BoxGeometry(9.68, 4.3, 0.25), upperConcreteWallMat);
  upperBackWall.position.set(0, 6.4, -8.6);
  upperBackWall.receiveShadow = true;
  group.add(upperBackWall);

  // Top-Right Restroom Enclosure Partition Walls (X = +2.82, Z = -8.55..-4.66) + Front Entrance Doorway (Z = -4.66, X = 2.95..3.93)
  const bathroomPrivacyWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.3, 3.92), upperConcreteWallMat);
  bathroomPrivacyWall.position.set(2.82, 6.4, -6.62);
  bathroomPrivacyWall.receiveShadow = true;
  group.add(bathroomPrivacyWall);

  // Front Concrete Wall Pier right of open washroom doorway (X = 3.93..4.68, Z = -4.66) + Lintel above doorway
  const bathroomFrontWall = new THREE.Mesh(new THREE.BoxGeometry(0.76, 4.3, 0.18), upperConcreteWallMat);
  bathroomFrontWall.position.set(4.3, 6.4, -4.66);
  bathroomFrontWall.receiveShadow = true;
  group.add(bathroomFrontWall);

  const bathroomDoorLintel = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.85, 0.18), upperConcreteWallMat);
  bathroomDoorLintel.position.set(3.44, 7.62, -4.66);
  group.add(bathroomDoorLintel);

  // Matte-Black Architectural Cased Trim around Open Front Washroom Entrance (Z = -4.66)
  [2.94, 3.94].forEach((jx) => {
    const bJamb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.46, 0.23), jambMat);
    bJamb.position.set(jx, 5.48, -4.66);
    group.add(bJamb);
  });
  const bHeaderBar = new THREE.Mesh(new THREE.BoxGeometry(1.07, 0.07, 0.23), jambMat);
  bHeaderBar.position.set(3.44, 6.72, -4.66);
  group.add(bHeaderBar);

  const bathThreshold = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.016, 0.22), jambMat);
  bathThreshold.position.set(3.44, 4.254, -4.66);
  group.add(bathThreshold);

  // Wall-Mounted White Dome CCTV Camera above Washroom Front Wall + Black Conduit
  const bathCamGroup = new THREE.Group();
  bathCamGroup.position.set(4.12, 7.82, -4.53);
  const bathCamStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.72, 8), blackFrameMat);
  bathCamStem.position.set(0, 0.36, -0.02);
  bathCamGroup.add(bathCamStem);
  const bathCamBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.06, 12), whiteFacadeMat);
  bathCamGroup.add(bathCamBase);
  const bathCamLens = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), blackFrameMat);
  bathCamLens.position.set(0, -0.02, 0.02);
  bathCamGroup.add(bathCamLens);
  group.add(bathCamGroup);

  const restroomSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.28),
    new THREE.MeshStandardMaterial({
      map: createRestroomSignTexture(anisotropy),
      emissive: 0xffffff,
      emissiveMap: createRestroomSignTexture(anisotropy),
      emissiveIntensity: 0.85,
      roughness: 0.28,
    })
  );
  restroomSign.position.set(3.44, 7.04, -4.55);
  group.add(restroomSign);

  // Inner Matte-Black Restroom Door at end of Washroom Entry Corridor (hinged at X = 2.94, Z = -6.95)
  const bathroomDoorPivot = new THREE.Group();
  bathroomDoorPivot.position.set(2.94, 4.25, -6.95);
  group.add(bathroomDoorPivot);

  const bathroomDoorLeaf = new THREE.Group();
  const bathDoorMat = new THREE.MeshPhysicalMaterial({
    color: 0x18191e,
    roughness: 0.38,
    metalness: 0.14,
    clearcoat: 0.24,
  });
  const bathDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.38, 0.055), bathDoorMat);
  bathDoorPanel.position.set(0.48, 1.19, 0);
  bathDoorPanel.castShadow = true;
  bathDoorPanel.receiveShadow = true;
  bathroomDoorLeaf.add(bathDoorPanel);

  const bathDoorKick = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.24, 0.062),
    new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.85, roughness: 0.28 })
  );
  bathDoorKick.position.set(0.48, 0.13, 0);
  bathroomDoorLeaf.add(bathDoorKick);

  const chromeHandleMat = new THREE.MeshStandardMaterial({
    color: 0xe4e4e7,
    metalness: 0.92,
    roughness: 0.18,
  });
  [-0.045, 0.045].forEach((hz) => {
    const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), chromeHandleMat);
    rose.rotation.x = Math.PI / 2;
    rose.position.set(0.84, 1.04, hz * 0.75);
    bathroomDoorLeaf.add(rose);

    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.024, 0.024), chromeHandleMat);
    lever.position.set(0.79, 1.04, hz * 1.15);
    bathroomDoorLeaf.add(lever);
  });

  [0.42, 1.25, 2.08].forEach((hy) => {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 8), chromeHandleMat);
    hinge.position.set(0.01, hy, 0.028);
    bathroomDoorLeaf.add(hinge);
  });

  tagInteractive(bathroomDoorLeaf, {
    id: 'bathroom-door',
    kind: 'bathroom-door',
    label: 'Restroom Door (Open / Close)',
  });
  bathroomDoorPivot.add(bathroomDoorLeaf);

  // =========================================================================
  // WASHROOM FRONT ENTRANCE PROPS (Mat, 3-Tier Towel Cart, Palm Pot, Woven Screen, Step Ladder & UV Bug Zapper)
  // =========================================================================
  const bathFrontProps = new THREE.Group();
  bathFrontProps.position.set(0, 4.25, 0);

  // Charcoal Slatted Rubber Entry Mat in front of Washroom Doorway
  const bathMatBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.94, 0.016, 0.44),
    new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.92 })
  );
  bathMatBase.position.set(3.44, 0.008, -4.38);
  bathFrontProps.add(bathMatBase);
  for (let mz = -4.55; mz <= -4.21; mz += 0.055) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.02, 0.02), blackFrameMat);
    slat.position.set(3.44, 0.011, mz);
    bathFrontProps.add(slat);
  }

  // Light-Grey 3-Tier Rolling Bussing / Utility Cart with Folded Striped Towels (X = 2.34, Z = -4.96)
  const cartGroup = new THREE.Group();
  cartGroup.position.set(2.34, 0, -4.96);
  const cartPlasticMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.52 });
  const cartWheelMat = new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.72 });
  [
    [-0.22, -0.34],
    [0.22, -0.34],
    [-0.22, 0.34],
    [0.22, 0.34],
  ].forEach(([cx, cz]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.032, 10), cartWheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(cx, 0.042, cz);
    cartGroup.add(wheel);

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.84, 0.036), cartPlasticMat);
    post.position.set(cx, 0.5, cz);
    post.castShadow = true;
    cartGroup.add(post);
  });
  [0.14, 0.5, 0.86].forEach((sy) => {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.035, 0.72), cartPlasticMat);
    tray.position.set(0, sy, 0);
    tray.castShadow = true;
    cartGroup.add(tray);
  });
  // Top push handles
  [-0.36, 0.36].forEach((hz) => {
    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.46, 8), cartPlasticMat);
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(0, 0.96, hz);
    cartGroup.add(handleBar);
  });
  // Folded striped bussing towels on bottom & middle trays
  [
    { y: 0.2, c: 0x991b1b, w: 0.34, d: 0.42 },
    { y: 0.26, c: 0xe7e5e4, w: 0.32, d: 0.38 },
    { y: 0.54, c: 0x78716c, w: 0.28, d: 0.26 },
  ].forEach((towel) => {
    const tMesh = new THREE.Mesh(
      new THREE.BoxGeometry(towel.w, 0.055, towel.d),
      new THREE.MeshStandardMaterial({ color: towel.c, roughness: 0.88 })
    );
    tMesh.position.set(0, towel.y, 0.04);
    cartGroup.add(tMesh);
  });
  bathFrontProps.add(cartGroup);

  // Dark Charcoal Ceramic Pot with White Pebbles & Lush Tropical Palm beside Right Jamb (X = 3.98, Z = -4.22)
  const palmPotGroup = new THREE.Group();
  palmPotGroup.position.set(3.98, 0, -4.22);
  const darkPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.16, 0.42, 18),
    new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.38, metalness: 0.12 })
  );
  darkPot.position.y = 0.21;
  darkPot.castShadow = true;
  palmPotGroup.add(darkPot);
  const pebbleBed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.82 })
  );
  pebbleBed.position.y = 0.41;
  palmPotGroup.add(pebbleBed);
  const palmLeafMat = new THREE.MeshStandardMaterial({
    color: 0x4d9e38,
    roughness: 0.48,
    side: THREE.DoubleSide,
  });
  [
    { rx: 0.22, rz: 0.34, h: 1.25 },
    { rx: -0.28, rz: 0.16, h: 1.42 },
    { rx: 0.14, rz: -0.32, h: 1.32 },
    { rx: -0.18, rz: -0.26, h: 1.18 },
    { rx: 0.04, rz: 0.08, h: 1.54 },
  ].forEach((frond, idx) => {
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.02, frond.h, 6),
      palmLeafMat
    );
    stalk.position.set(0, 0.38 + frond.h * 0.42, 0);
    stalk.rotation.set(frond.rx, idx * 0.9, frond.rz);
    palmPotGroup.add(stalk);

    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.62, 5), palmLeafMat);
    blade.scale.set(1.2, 1.0, 0.18);
    blade.position.set(
      -Math.sin(frond.rz) * (frond.h * 0.72),
      0.38 + frond.h * 0.82,
      Math.sin(frond.rx) * (frond.h * 0.72)
    );
    blade.rotation.set(frond.rx * 1.4, idx * 0.9, frond.rz * 1.4);
    blade.castShadow = true;
    palmPotGroup.add(blade);
  });
  bathFrontProps.add(palmPotGroup);

  // Dark Woven-Rattan Folding Privacy Screen leaning against Right Concrete Wall (X = 4.44, Z = -3.35)
  const rattanMat = new THREE.MeshStandardMaterial({
    color: 0x2c2a29,
    roughness: 0.85,
  });
  for (let p = 0; p < 3; p++) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.02, 0.58), rattanMat);
    panel.position.set(4.42 - p * 0.03, 0.98, -3.45 + p * 0.16);
    panel.rotation.z = -0.14;
    panel.castShadow = true;
    bathFrontProps.add(panel);
  }

  // Red Step-Ladder & Black Round Janitorial Bin + Mop tucked behind the Screen (X = 4.26, Z = -4.25)
  const redLadderMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.25 });
  const ladderFrame = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.08, 0.05), redLadderMat);
  ladderFrame.position.set(4.32, 0.54, -4.34);
  ladderFrame.rotation.x = 0.14;
  bathFrontProps.add(ladderFrame);
  const janBin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.15, 0.66, 14),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55 })
  );
  janBin.position.set(4.24, 0.33, -4.06);
  janBin.castShadow = true;
  bathFrontProps.add(janBin);
  const mopStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.013, 1.35, 6),
    whiteFacadeMat
  );
  mopStick.position.set(4.34, 0.68, -4.02);
  mopStick.rotation.z = 0.06;
  bathFrontProps.add(mopStick);

  // High Wall-Mounted Metallic UV Bug Zapper / Air Unit with Blue Glow on Right Wall (X = 4.50, Y = 6.22, Z = -3.72)
  const zapperMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.28 });
  const zapperBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.44), zapperMat);
  zapperBox.position.set(4.5, 2.0, -3.72);
  bathFrontProps.add(zapperBox);
  const zapperGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.14, 0.36),
    new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x2563eb,
      emissiveIntensity: 2.2,
    })
  );
  zapperGlow.position.set(4.42, 2.02, -3.72);
  bathFrontProps.add(zapperGlow);

  group.add(bathFrontProps);

  const upperLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.3, 17.0), upperConcreteWallMat);
  upperLeftWall.position.set(-4.72, 6.4, -0.15);
  group.add(upperLeftWall);

  const upperRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.3, 17.0), upperConcreteWallMat);
  upperRightWall.position.set(4.72, 6.4, -0.15);
  group.add(upperRightWall);

  const upperCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(9.7, 0.24, 17.15),
    new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.88 })
  );
  upperCeiling.position.set(0, 8.55, -0.15);
  group.add(upperCeiling);

  // =========================================================================
  // 2ND FLOOR TOP-RIGHT RESTROOM WING (X: +2.82..+4.60, Z: -8.55..-4.66, Y = 4.25)
  // =========================================================================
  const bathroomGroup = new THREE.Group();
  const bathFloorMat = new THREE.MeshPhysicalMaterial({
    map: diningTex.map,
    roughnessMap: diningTex.roughnessMap,
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.06,
    clearcoat: 0.55,
  });
  const bathFloor = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.014, 3.85), bathFloorMat);
  bathFloor.position.set(3.71, 4.256, -6.62);
  bathFloor.receiveShadow = true;
  bathroomGroup.add(bathFloor);

  const bathBackTile = new THREE.Mesh(new THREE.BoxGeometry(1.78, 4.25, 0.05), subwayWallMat);
  bathBackTile.position.set(3.71, 6.38, -8.46);
  bathroomGroup.add(bathBackTile);

  const bathRightTile = new THREE.Mesh(new THREE.BoxGeometry(0.05, 4.25, 3.85), subwayWallMat);
  bathRightTile.position.set(4.58, 6.38, -6.62);
  bathroomGroup.add(bathRightTile);

  const bathLedMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef3c7,
    emissiveIntensity: 1.85,
  });
  [-7.55, -5.75].forEach((lz) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.18), bathLedMat);
    strip.position.set(3.72, 8.38, lz);
    bathroomGroup.add(strip);
  });

  // 3-Basin Quartz Vanity Counter along Right Wall (X = 4.26, Z = -6.70..-5.00)
  const quartzBathMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.16,
    metalness: 0.04,
    clearcoat: 0.6,
  });
  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.12,
    clearcoat: 0.8,
  });
  const chromeBathMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.16,
    envMapIntensity: 1.4,
  });

  const vanityCabinet = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.82, 1.7),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 })
  );
  vanityCabinet.position.set(4.28, 4.66, -5.85);
  vanityCabinet.castShadow = true;
  bathroomGroup.add(vanityCabinet);

  const vanityTop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 1.76), quartzBathMat);
  vanityTop.position.set(4.26, 5.1, -5.85);
  bathroomGroup.add(vanityTop);

  // 3 Vessel Sinks along Right Wall matching CAD Plan
  [-6.4, -5.85, -5.3].forEach((sz, idx) => {
    const sinkGroup = new THREE.Group();
    sinkGroup.position.set(4.22, 5.13, sz);
    sinkGroup.rotation.y = -Math.PI / 2;

    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.13, 18), porcelainMat);
    basin.position.y = 0.065;
    sinkGroup.add(basin);

    const bowlInside = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.13, 0.02, 16),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.2 })
    );
    bowlInside.position.y = 0.125;
    sinkGroup.add(bowlInside);

    const spoutStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.2, 10), chromeBathMat);
    spoutStem.position.set(0, 0.1, -0.19);
    sinkGroup.add(spoutStem);

    const spoutNeck = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.14), chromeBathMat);
    spoutNeck.position.set(0, 0.19, -0.13);
    sinkGroup.add(spoutNeck);

    const soapBottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.036, 0.12, 10),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25 })
    );
    soapBottle.position.set(0.23, 0.06, -0.13);
    sinkGroup.add(soapBottle);

    tagInteractive(sinkGroup, {
      id: `bathroom-sink-${idx}`,
      kind: 'bathroom-sink',
      label: 'Wash Hands at Marble Sink',
    });
    bathroomGroup.add(sinkGroup);
  });

  // Backlit LED Vanity Mirror on Right Bathroom Wall
  const mirrorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 1.2, 1.72),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef3c7,
      emissiveIntensity: 0.75,
    })
  );
  mirrorFrame.position.set(4.55, 6.08, -5.85);
  bathroomGroup.add(mirrorFrame);

  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.62, 1.08),
    new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      metalness: 0.94,
      roughness: 0.06,
      envMapIntensity: 1.6,
    })
  );
  mirrorGlass.rotation.y = -Math.PI / 2;
  mirrorGlass.position.set(4.52, 6.08, -5.85);
  tagInteractive(mirrorGlass, {
    id: 'bathroom-mirror',
    kind: 'bathroom-mirror',
    label: 'Check Uniform in Vanity Mirror',
  });
  bathroomGroup.add(mirrorGlass);

  // Wall-Mounted Jet Hand Dryer + Stainless Waste Bin on Inner Left Bathroom Wall
  const dryerGroup = new THREE.Group();
  dryerGroup.position.set(2.98, 5.55, -6.28);
  dryerGroup.rotation.y = Math.PI / 2;
  const dryerBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.4, 0.16), chromeBathMat);
  dryerGroup.add(dryerBody);
  const dryerLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.03, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.5 })
  );
  dryerLed.position.set(0, -0.13, 0.075);
  dryerGroup.add(dryerLed);
  tagInteractive(dryerGroup, {
    id: 'bathroom-dryer',
    kind: 'bathroom-dryer',
    label: 'Use Jet Hand Dryer',
  });
  bathroomGroup.add(dryerGroup);

  const bathBin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.52, 14), chromeBathMat);
  bathBin.position.set(3.04, 4.51, -6.62);
  bathroomGroup.add(bathBin);

  // Enclosed Rear WC Stall Partition (Right Wall beside Matte-Black Restroom Door at Z = -6.95)
  const stallWall = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.45, 0.08), upperConcreteWallMat);
  stallWall.position.set(4.24, 5.48, -6.95);
  stallWall.castShadow = true;
  bathroomGroup.add(stallWall);

  const stallLintel = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.85, 0.08), upperConcreteWallMat);
  stallLintel.position.set(3.72, 7.62, -6.95);
  bathroomGroup.add(stallLintel);

  const toiletGroup = new THREE.Group();
  toiletGroup.position.set(3.42, 4.25, -8.1);
  const basePed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.4, 14), porcelainMat);
  basePed.position.set(0, 0.2, 0.1);
  toiletGroup.add(basePed);
  const bowlSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.08, 16), porcelainMat);
  bowlSeat.position.set(0, 0.43, 0.14);
  toiletGroup.add(bowlSeat);
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.2), porcelainMat);
  tank.position.set(0, 0.64, -0.22);
  toiletGroup.add(tank);
  const flushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 12), chromeBathMat);
  flushBtn.position.set(0, 0.87, -0.22);
  toiletGroup.add(flushBtn);
  tagInteractive(toiletGroup, {
    id: 'bathroom-toilet-0',
    kind: 'bathroom-toilet',
    label: 'Flush Restroom Toilet',
  });
  bathroomGroup.add(toiletGroup);

  const bathPlant = buildPlanter(4.26, -8.14);
  bathPlant.position.y = 4.25;
  bathPlant.scale.setScalar(0.8);
  bathroomGroup.add(bathPlant);

  group.add(bathroomGroup);

  // Twin Suspended Cobalt-Blue Linear LED Tubes over Double-Height Front Lobby Atrium
  const atriumBlueLedMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    emissive: 0x1d4ed8,
    emissiveIntensity: 1.85,
  });
  [4.85, 5.95].forEach((bz) => {
    const tubeGroup = new THREE.Group();
    tubeGroup.position.set(0, 6.92, bz);
    tubeGroup.rotation.y = -0.1;
    const blueTube = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.075, 0.095), atriumBlueLedMat);
    tubeGroup.add(blueTube);
    [-2.4, 2.4].forEach((rx) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.52, 8), blackFrameMat);
      rod.position.set(rx, 0.78, 0);
      tubeGroup.add(rod);
    });
    group.add(tubeGroup);
  });

  // Recessed Architectural Ceiling Downlights (Floor 1 Kitchen & Counter only; Floor 2 uses suspended linear LEDs & track spots)
  const downlightGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff7ed,
    emissive: 0xffd28a,
    emissiveIntensity: 0.7,
  });
  [
    [-3.0, 4.02, -3.2],
    [0.0, 4.02, -3.2],
    [3.0, 4.02, -3.2],
    [-3.0, 4.02, 1.2],
    [0.0, 4.02, 1.2],
    [2.8, 4.02, 1.2],
  ].forEach(([dx, dy, dz]) => {
    const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 14), blackFrameMat);
    trim.position.set(dx, dy, dz);
    group.add(trim);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.034, 14), downlightGlowMat);
    lens.position.set(dx, dy, dz);
    group.add(lens);
  });

  // 2nd Floor Industrial Exposed Matte-Black HVAC Ductwork & White Circular Ceiling Air Diffusers
  const upperDuctMat = new THREE.MeshStandardMaterial({ color: 0x18191f, metalness: 0.38, roughness: 0.52 });
  const upperSpineDuct = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 9.8, 16), upperDuctMat);
  upperSpineDuct.rotation.x = Math.PI / 2;
  upperSpineDuct.position.set(-0.95, 8.16, -2.7);
  group.add(upperSpineDuct);

  [-5.35, -1.65].forEach((dz) => {
    const crossDuct = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 6.4, 16), upperDuctMat);
    crossDuct.rotation.z = Math.PI / 2;
    crossDuct.position.set(-1.1, 8.16, dz);
    group.add(crossDuct);
  });

  // White Multi-Ring Circular Ceiling Air Diffusers mounted on black vertical branch necks
  const upperDiffWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.08 });
  const upperDiffDarkMat = new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.85 });
  [
    [-3.35, -5.35],
    [1.15, -5.35],
    [-3.35, -1.65],
    [1.35, -1.65],
  ].forEach(([vx, vz]) => {
    const diffGrp = new THREE.Group();
    diffGrp.position.set(vx, 7.82, vz);
    const dropCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.34, 14), upperDuctMat);
    dropCollar.position.y = 0.17;
    diffGrp.add(dropCollar);
    diffGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.045, 20), upperDiffWhiteMat));
    diffGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.052, 18), upperDiffDarkMat));
    diffGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.11, 0.06, 16), upperDiffWhiteMat));
    diffGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.064, 14), upperDiffDarkMat));
    group.add(diffGrp);
  });

  // Twin Suspended Orange-Red Linear LED Tube Bar Pendants + Compact White Accent Strip (real Arbish Bites 2F rig)
  const orangeRedTubeMat = new THREE.MeshStandardMaterial({
    color: 0xff8a3d,
    emissive: 0xff2a00,
    emissiveIntensity: 2.65,
    roughness: 0.2,
  });
  const orangeRedHaloMat = new THREE.MeshBasicMaterial({
    color: 0xff3b00,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tubeHousingMat = new THREE.MeshStandardMaterial({ color: 0x111217, metalness: 0.55, roughness: 0.38 });

  [-2.55, 0.45].forEach((lx) => {
    const barGrp = new THREE.Group();
    barGrp.position.set(lx, 7.18, -3.55);

    const profile = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.045, 6.2), tubeHousingMat);
    profile.position.y = 0.016;
    barGrp.add(profile);

    const glowRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 6.16, 12), orangeRedTubeMat);
    glowRod.rotation.x = Math.PI / 2;
    glowRod.position.y = -0.008;
    barGrp.add(glowRod);

    const glowAura = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 6.18, 12), orangeRedHaloMat);
    glowAura.rotation.x = Math.PI / 2;
    glowAura.position.y = -0.008;
    barGrp.add(glowAura);

    [-2.75, 0, 2.75].forEach((cz) => {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1.28, 6), tubeHousingMat);
      cable.position.set(0, 0.66, cz);
      barGrp.add(cable);
    });

    group.add(barGrp);
  });

  // Compact Suspended Cool-White Linear Accent Bar on Right Mezzanine Ceiling
  const coolBarGrp = new THREE.Group();
  coolBarGrp.position.set(1.92, 7.42, -5.85);
  const coolProfile = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.036, 1.35), tubeHousingMat);
  coolProfile.position.y = 0.012;
  coolBarGrp.add(coolProfile);
  const coolStrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 1.32, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe2e8f0, emissiveIntensity: 1.9 })
  );
  coolStrip.rotation.x = Math.PI / 2;
  coolStrip.position.y = -0.008;
  coolBarGrp.add(coolStrip);
  [-0.55, 0.55].forEach((cz) => {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.04, 6), tubeHousingMat);
    wire.position.set(0, 0.54, cz);
    coolBarGrp.add(wire);
  });
  group.add(coolBarGrp);

  // Black Ceiling Track Rails & Cylindrical Track Spotlights aimed toward Rear Mural & Seating
  const spotLensMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff3d1,
    emissiveIntensity: 2.0,
  });
  const addTrackSpot = (sx: number, sy: number, sz: number, tiltX: number, tiltZ: number) => {
    const spotGrp = new THREE.Group();
    spotGrp.position.set(sx, sy, sz);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), tubeHousingMat);
    stem.position.y = -0.05;
    spotGrp.add(stem);
    const head = new THREE.Group();
    head.position.y = -0.11;
    head.rotation.set(tiltX, 0, tiltZ);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.14, 12), tubeHousingMat);
    can.rotation.x = Math.PI / 2;
    head.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), spotLensMat);
    lens.position.z = 0.072;
    head.add(lens);
    spotGrp.add(head);
    group.add(spotGrp);
  };

  const rearTrackRail = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.04, 0.05), tubeHousingMat);
  rearTrackRail.position.set(-0.95, 8.41, -7.25);
  group.add(rearTrackRail);
  [-3.45, -2.15, -0.95, 0.35, 1.65].forEach((sx) => {
    addTrackSpot(sx, 8.39, -7.25, 0.55, 0);
  });

  const leftTrackRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 8.6), tubeHousingMat);
  leftTrackRail.position.set(-4.05, 8.41, -2.55);
  group.add(leftTrackRail);
  [-5.8, -3.8, -1.6, 0.8].forEach((sz) => {
    addTrackSpot(-4.05, 8.39, sz, 0.2, -0.45);
  });

  // 2nd Floor Feature Mural: Burger Line-Art + Neon "Goods Burgers Takes Time" above Rear Booths
  const goodsMural = createGoodsBurgersMuralTextures(anisotropy);
  const goodsFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 2.4),
    new THREE.MeshStandardMaterial({
      map: goodsMural.map,
      emissive: 0xffffff,
      emissiveMap: goodsMural.emissiveMap,
      emissiveIntensity: 1.65,
      transparent: true,
      depthWrite: false,
      roughness: 0.65,
    })
  );
  goodsFace.position.set(-0.95, 6.22, -8.45);
  group.add(goodsFace);

  // =========================================================================
  // 2ND FLOOR LOUNGE UPGRADE: CAD-FAITHFUL BOOTHS + 4 DIAGONAL SQUARE TABLES
  // =========================================================================
  const trayPaperMat = new THREE.MeshStandardMaterial({
    map: createArbishTrayPaperTexture(anisotropy),
    roughness: 0.78,
  });

  const leftRibTrim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.25, 0.14), blackFrameMat);
  leftRibTrim.position.set(-4.55, 6.38, -8.42);
  group.add(leftRibTrim);

  const burgundyLeatherMat = new THREE.MeshPhysicalMaterial({
    color: 0x6f2329,
    roughness: 0.42,
    metalness: 0.06,
    clearcoat: 0.25,
    clearcoatRoughness: 0.42,
  });
  const burgundySeamMat = new THREE.MeshStandardMaterial({
    color: 0x451216,
    roughness: 0.62,
  });
  const centerWallStrip = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.94, 0.14), burgundyLeatherMat);
  centerWallStrip.position.set(-0.95, 5.14, -8.38);
  group.add(centerWallStrip);

  const upperAcBody = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.34, 1.35), blackFrameMat);
  upperAcBody.position.set(-0.95, 8.26, -7.8);
  group.add(upperAcBody);
  const upperAcPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.85, 8), blackFrameMat);
  upperAcPipe.rotation.z = Math.PI / 2;
  upperAcPipe.position.set(0.68, 8.32, -8.15);
  group.add(upperAcPipe);

  const upperCctvGroup = new THREE.Group();
  upperCctvGroup.position.set(2.35, 7.95, -8.38);
  const cctvBracket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.05), blackFrameMat);
  cctvBracket.position.set(0.12, 0.04, 0);
  upperCctvGroup.add(cctvBracket);
  const cctvBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.2), whiteFacadeMat);
  cctvBody.rotation.y = -0.35;
  cctvBody.rotation.x = 0.28;
  upperCctvGroup.add(cctvBody);
  group.add(upperCctvGroup);

  // Left & Right Concrete-Plinth Vertical-Channel Burgundy Leather Banquette Sofas (Z = -8.12)
  [
    { bx: -2.95, bw: 2.95 },
    { bx: 1.05, bw: 2.95 },
  ].forEach(({ bx, bw }) => {
    const bench = new THREE.Group();
    bench.position.set(bx, 4.25, -8.12);

    // Concrete plinth recessed slightly behind seat lip
    const concretePlinth = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.38, 0.62), lobbyConcreteMat);
    concretePlinth.position.set(0, 0.19, -0.02);
    concretePlinth.castShadow = true;
    concretePlinth.receiveShadow = true;
    bench.add(concretePlinth);

    // Thick tailored burgundy leather seat cushion
    const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.02, 0.13, 0.68), burgundyLeatherMat);
    seatCushion.position.set(0, 0.445, 0.02);
    seatCushion.castShadow = true;
    seatCushion.receiveShadow = true;
    bench.add(seatCushion);

    // Back mounting backing plate
    const backSpine = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.02, 0.9, 0.08), burgundySeamMat);
    backSpine.position.set(0, 0.94, -0.27);
    bench.add(backSpine);

    // Vertical Channel-Tufted Padded Ribs matching the photo
    const channelCount = 12;
    const chanWidth = (bw - 0.06) / channelCount;
    for (let c = 0; c < channelCount; c++) {
      const cx = -bw * 0.5 + 0.03 + chanWidth * (c + 0.5);
      const rib = new THREE.Mesh(new THREE.BoxGeometry(chanWidth - 0.018, 0.88, 0.12), burgundyLeatherMat);
      rib.position.set(cx, 0.94, -0.21);
      rib.castShadow = true;
      bench.add(rib);

      const bolsterTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.056, 0.056, chanWidth - 0.02, 8),
        burgundyLeatherMat
      );
      bolsterTop.rotation.z = Math.PI / 2;
      bolsterTop.position.set(cx, 1.38, -0.21);
      bench.add(bolsterTop);
    }

    group.add(bench);
  });

  // Centered Off-White Cylindrical Planter + Woody Branching Flowering Tree between the Sofas
  const centerTreeGroup = new THREE.Group();
  centerTreeGroup.position.set(-0.95, 4.25, -8.04);
  const treePot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.2, 0.42, 20),
    new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.42 })
  );
  treePot.position.y = 0.21;
  treePot.castShadow = true;
  centerTreeGroup.add(treePot);
  const treeSoil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.04, 16),
    new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.95 })
  );
  treeSoil.position.y = 0.41;
  centerTreeGroup.add(treeSoil);
  const woodStemMat = new THREE.MeshStandardMaterial({ color: 0x6b5344, roughness: 0.85 });
  [
    { x: 0, z: 0, h: 1.08, rz: 0.06, rx: 0.04 },
    { x: -0.05, z: 0.04, h: 0.94, rz: 0.24, rx: -0.08 },
    { x: 0.06, z: -0.02, h: 0.88, rz: -0.22, rx: 0.1 },
  ].forEach((b) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, b.h, 8), woodStemMat);
    stem.position.set(b.x, 0.4 + b.h / 2, b.z);
    stem.rotation.set(b.rx, 0, b.rz);
    centerTreeGroup.add(stem);
  });
  const blossomLeafMat = new THREE.MeshStandardMaterial({ color: 0x26532b, roughness: 0.52 });
  const blossomFlowerMat = new THREE.MeshStandardMaterial({
    color: 0xffedd5,
    emissive: 0xfecdd3,
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2;
    const r = 0.11 + (i % 4) * 0.09;
    const ly = 1.12 + (i % 5) * 0.15;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), blossomLeafMat);
    leaf.position.set(Math.cos(ang) * r, ly, Math.sin(ang) * r);
    leaf.rotation.z = -Math.cos(ang) * 0.65;
    leaf.rotation.x = Math.sin(ang) * 0.65;
    centerTreeGroup.add(leaf);
  }
  [
    [-0.14, 1.32, 0.12],
    [0.18, 1.56, 0.08],
    [-0.08, 1.62, -0.06],
    [0.06, 1.28, 0.18],
    [0.2, 1.4, -0.08],
    [-0.22, 1.46, 0.04],
    [0.02, 1.7, 0.1],
  ].forEach(([fx, fy, fz]) => {
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), blossomFlowerMat);
    flower.position.set(fx, fy, fz);
    centerTreeGroup.add(flower);
  });
  group.add(centerTreeGroup);

  // Reusable Molded Diamond-Lattice Bucket Chair matching Photo (Yellow + Blush Pink)
  const buildLatticeBucketChair = (colorHex: number) => {
    const chair = new THREE.Group();
    const shellMat = new THREE.MeshPhysicalMaterial({ color: colorHex, roughness: 0.42, sheen: 0.3 });

    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.205, 0.055, 16), shellMat);
    seat.position.y = 0.44;
    seat.castShadow = true;
    chair.add(seat);

    // Top rim band & side armrest ribs framing the perforated diamond-lattice backrest
    const topRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.245, 0.075, 16, 1, true, Math.PI * 0.46, Math.PI * 1.08),
      shellMat
    );
    topRim.position.y = 0.78;
    chair.add(topRim);

    const botRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.22, 0.05, 16, 1, true, Math.PI * 0.48, Math.PI * 1.04),
      shellMat
    );
    botRim.position.y = 0.48;
    chair.add(botRim);

    // Crisscross diagonal lattice ribs across the curved bucket backrest
    for (let r = -4; r <= 4; r++) {
      const ang = Math.PI + r * 0.32;
      const sx = Math.sin(ang) * 0.235;
      const sz = Math.cos(ang) * 0.235;
      [-0.48, 0.48].forEach((tilt) => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.31, 0.016), shellMat);
        rib.position.set(sx, 0.63, sz);
        rib.rotation.y = ang;
        rib.rotation.z = tilt;
        chair.add(rib);
      });
    }

    // 4 Angled Matte-Black Tapered Steel Legs
    [
      [-0.14, -0.14, 0.09, 0.09],
      [0.14, -0.14, 0.09, -0.09],
      [-0.14, 0.14, -0.09, 0.09],
      [0.14, 0.14, -0.09, -0.09],
    ].forEach(([lx, lz, rx, rz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.43, 6), blackFrameMat);
      leg.position.set(lx, 0.215, lz);
      leg.rotation.set(rx, 0, rz);
      chair.add(leg);
    });

    return chair;
  };

  // Two Concrete-Top Banquette Tables + Yellow (Left) & Blush-Pink (Right) Lattice Chairs (Z = -7.22)
  const banquetteTableTopMat = new THREE.MeshStandardMaterial({
    map: createLobbyConcreteWallTexture(anisotropy),
    roughness: 0.62,
  });
  const napkinMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });

  [-2.95, 1.05].forEach((tx) => {
    const bTable = new THREE.Group();
    bTable.position.set(tx, 4.25, -7.22);

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.045, 0.68), banquetteTableTopMat);
    top.position.y = 0.74;
    top.castShadow = true;
    top.receiveShadow = true;
    bTable.add(top);

    [
      [-0.64, -0.25, 0.14, 0.1],
      [0.64, -0.25, -0.14, 0.1],
      [-0.64, 0.25, 0.14, -0.1],
      [0.64, 0.25, -0.14, -0.1],
    ].forEach(([lx, lz, rz, rx]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.74, 8), blackFrameMat);
      leg.position.set(lx, 0.37, lz);
      leg.rotation.set(rx, 0, rz);
      bTable.add(leg);
    });

    const napkinHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 3), napkinMat);
    napkinHolder.position.set(0, 0.81, 0);
    napkinHolder.rotation.z = Math.PI / 2;
    bTable.add(napkinHolder);

    [
      { cx: -0.44, color: 0xfacc15 },
      { cx: 0.44, color: 0xe09a9c },
    ].forEach((ch) => {
      const chair = buildLatticeBucketChair(ch.color);
      chair.position.set(ch.cx, 0, 0.58);
      chair.rotation.y = Math.PI;
      bTable.add(chair);
    });

    group.add(bTable);
  });

  // 4 Diagonal (45°) Square 0.98m x 0.98m 4-Seat Dining Tables matching Mezzanine CAD Plan
  const buildSquareCafeTable = (
    x: number,
    yBase: number,
    z: number,
    chairColors: [number, number, number, number],
    rotY = Math.PI / 4
  ) => {
    const cafeSet = new THREE.Group();
    cafeSet.position.set(x, yBase, z);
    cafeSet.rotation.y = rotY;

    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.035, 0.5), blackFrameMat);
    basePlate.position.y = 0.0175;
    cafeSet.add(basePlate);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.72, 12), blackFrameMat);
    pole.position.y = 0.36;
    cafeSet.add(pole);

    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.045, 0.98), whiteFacadeMat);
    tableTop.position.y = 0.74;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    cafeSet.add(tableTop);

    const miniTray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.014, 0.22), blackFrameMat);
    miniTray.position.set(-0.18, 0.77, 0.12);
    miniTray.rotation.y = 0.14;
    cafeSet.add(miniTray);
    const miniLiner = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.19), trayPaperMat);
    miniLiner.rotation.x = -Math.PI / 2;
    miniLiner.rotation.z = 0.14;
    miniLiner.position.set(-0.18, 0.779, 0.12);
    cafeSet.add(miniLiner);

    const miniLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.035, 0.14, 10), blackFrameMat);
    miniLampStem.position.set(0.0, 0.83, 0.0);
    cafeSet.add(miniLampStem);
    const miniLampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.075, 0.09, 12),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xffc864,
        emissiveIntensity: 1.2,
        roughness: 0.25,
      })
    );
    miniLampShade.position.set(0.0, 0.92, 0.0);
    cafeSet.add(miniLampShade);

    // Tabletop Acrylic "SCAN TO VIEW MENU" QR Tent Stand
    const qrMiniStand = new THREE.Group();
    qrMiniStand.position.set(0.26, 0.765, -0.18);
    qrMiniStand.rotation.y = -0.35;
    const qrMiniBase = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.015, 0.075), blackFrameMat);
    qrMiniBase.position.y = 0.0075;
    qrMiniStand.add(qrMiniBase);
    const qrMiniCard = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.128, 0.012), blackFrameMat);
    qrMiniCard.position.set(0, 0.075, 0);
    qrMiniCard.rotation.x = -0.16;
    qrMiniStand.add(qrMiniCard);
    const qrMiniFront = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.118), menuQrFaceMat);
    qrMiniFront.position.set(0, 0.075, 0.007);
    qrMiniFront.rotation.x = -0.16;
    qrMiniStand.add(qrMiniFront);
    const qrMiniBack = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.118), menuQrFaceMat);
    qrMiniBack.position.set(0, 0.075, -0.007);
    qrMiniBack.rotation.y = Math.PI;
    qrMiniBack.rotation.x = -0.16;
    qrMiniStand.add(qrMiniBack);
    cafeSet.add(qrMiniStand);

    const chairDefs = [
      { cx: 0, cz: 0.68, rot: Math.PI, color: chairColors[0] },
      { cx: 0, cz: -0.68, rot: 0, color: chairColors[1] },
      { cx: -0.68, cz: 0, rot: Math.PI / 2, color: chairColors[2] },
      { cx: 0.68, cz: 0, rot: -Math.PI / 2, color: chairColors[3] },
    ];
    chairDefs.forEach((ch) => {
      const chair = buildLatticeBucketChair(ch.color);
      chair.position.set(ch.cx, 0, ch.cz);
      chair.rotation.y = ch.rot;
      cafeSet.add(chair);
    });

    group.add(cafeSet);
  };

  buildSquareCafeTable(-2.65, 4.25, -4.15, [0xf472b6, 0xfacc15, 0x27272a, 0xfacc15]);
  buildSquareCafeTable(-2.65, 4.25, -1.45, [0xfacc15, 0xf472b6, 0xfacc15, 0x27272a]);
  buildSquareCafeTable(-2.65, 4.25, 1.35, [0x27272a, 0xfacc15, 0xf472b6, 0xfacc15]);
  buildSquareCafeTable(1.15, 4.25, 1.35, [0xf472b6, 0x27272a, 0xfacc15, 0xf472b6]);

  // 2nd Floor Greenery Planters along Mezzanine Balcony Corners
  [
    [-4.22, 2.68],
    [2.72, 2.68],
  ].forEach(([px, pz]) => {
    const uPlant = buildPlanter(px, pz);
    uPlant.position.y = 4.25;
    uPlant.scale.setScalar(0.85);
    group.add(uPlant);
  });

  // =========================================================================
  // DOWN-FLOOR LOBBY ARCHITECTURE & INTERIOR FURNITURE (9.20m CAD Layout)
  // =========================================================================
  const storefrontZ = 8.2;

  // Interior Concrete Structural Pillar beside Right Staircase (X = 3.16, Z = 2.85)
  const rightStairPillar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 8.52, 0.36), lobbyConcreteMat);
  rightStairPillar.position.set(3.16, 4.26, 2.85);
  rightStairPillar.castShadow = true;
  rightStairPillar.receiveShadow = true;
  group.add(rightStairPillar);

  const trackRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 3.0), blackFrameMat);
  trackRail.position.set(3.35, 5.15, 3.05);
  group.add(trackRail);

  // White Wall-Mounted Air Curtain above Central Glass Entrance Doors (X = -0.30)
  const airCurtainGroup = new THREE.Group();
  airCurtainGroup.position.set(-0.3, 2.38, storefrontZ - 0.14);
  const acBox = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 0.22), whiteFacadeMat);
  airCurtainGroup.add(acBox);
  const acGrille = new THREE.Mesh(
    new THREE.BoxGeometry(1.66, 0.08, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.5 })
  );
  acGrille.position.set(0, -0.05, -0.1);
  airCurtainGroup.add(acGrille);
  group.add(airCurtainGroup);

  // Sculpted Organic Wavy Frameless Floor Mirror on Front-Right Lobby Wall (X = 4.56, Z = 6.05)
  const wavyMirrorGroup = new THREE.Group();
  wavyMirrorGroup.position.set(4.56, 0, 6.05);
  wavyMirrorGroup.rotation.y = -Math.PI / 2;
  const wavyMirrorShape = new THREE.Shape();
  wavyMirrorShape.moveTo(-0.36, 0.04);
  wavyMirrorShape.lineTo(0.36, 0.04);
  wavyMirrorShape.bezierCurveTo(0.45, 0.48, 0.28, 0.92, 0.42, 1.38);
  wavyMirrorShape.bezierCurveTo(0.46, 1.72, 0.24, 1.98, 0.0, 2.02);
  wavyMirrorShape.bezierCurveTo(-0.26, 1.98, -0.44, 1.66, -0.34, 1.24);
  wavyMirrorShape.bezierCurveTo(-0.24, 0.84, -0.44, 0.42, -0.36, 0.04);
  const wavyMirrorGeo = new THREE.ExtrudeGeometry(wavyMirrorShape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  const wavyMirrorMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.05,
    metalness: 0.88,
    clearcoat: 1.0,
  });
  const wavyMirrorMesh = new THREE.Mesh(wavyMirrorGeo, wavyMirrorMat);
  wavyMirrorMesh.castShadow = true;
  wavyMirrorGroup.add(wavyMirrorMesh);
  group.add(wavyMirrorGroup);

  // Potted Indoor Ficus Tree in Rounded Cream Ceramic Pot near Front-Right Window (X = 3.86, Z = 7.15)
  const lobbyTree = new THREE.Group();
  lobbyTree.position.set(3.86, 0, 7.15);
  const ltPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.19, 0.44, 20),
    new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.35 })
  );
  ltPot.position.y = 0.22;
  ltPot.castShadow = true;
  lobbyTree.add(ltPot);
  const ltTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.054, 1.68, 8), woodStemMat);
  ltTrunk.position.y = 1.12;
  lobbyTree.add(ltTrunk);
  const ficusMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.52, side: THREE.DoubleSide });
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2;
    const r = 0.14 + (i % 4) * 0.085;
    const leafCluster = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + (i % 3) * 0.04, 1), ficusMat);
    leafCluster.scale.set(1.15, 0.72, 1.0);
    leafCluster.position.set(Math.cos(ang) * r, 1.46 + (i % 5) * 0.16, Math.sin(ang) * r);
    leafCluster.castShadow = true;
    lobbyTree.add(leafCluster);
  }
  group.add(lobbyTree);


  // =========================================================================
  // MAKKAH PLAZA EXTERIOR FACADE: CLASSICAL FLUTED COLUMNS, BLACK FASCIA,
  // PANORAMIC GLASS WITH WARM FAIRY LIGHTS, BLUE/RED WASH & SIDEWALK BISTRO
  // =========================================================================
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xe3d8c8,
    bumpMap: createStuccoBumpTexture(anisotropy),
    bumpScale: 0.015,
    roughness: 0.72,
    metalness: 0.04,
  });

  // Flanking Classical Limestone Columns/Pilasters (Left Blue-lit, Right Crimson-lit)
  [-4.65, 4.65].forEach((cx) => {
    const colGroup = new THREE.Group();
    colGroup.position.set(cx, 0, storefrontZ + 0.12);

    // Stepped Pedestal Base
    const footing = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.16, 0.78), stoneMat);
    footing.position.y = 0.08;
    footing.receiveShadow = true;
    colGroup.add(footing);

    const dado = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.74, 0.68), stoneMat);
    dado.position.y = 0.53;
    dado.castShadow = true;
    dado.receiveShadow = true;
    colGroup.add(dado);

    const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.78), stoneMat);
    plinthCap.position.y = 0.97;
    plinthCap.castShadow = true;
    colGroup.add(plinthCap);

    // Tall Fluted Pilaster Shaft
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.76, 6.51, 0.5), stoneMat);
    shaft.position.y = 4.295;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    colGroup.add(shaft);

    // 5 Sculpted Vertical Stone Flutes along Front Face
    for (let f = -2; f <= 2; f++) {
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.075, 6.38, 0.075), stoneMat);
      flute.position.set(f * 0.14, 4.295, 0.275);
      flute.castShadow = true;
      flute.receiveShadow = true;
      colGroup.add(flute);
    }

    // Classical Corinthian Capital & Stepped Crown
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.62), stoneMat);
    neck.position.y = 7.6;
    colGroup.add(neck);

    const bell = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.42, 0.64), stoneMat);
    bell.position.y = 7.86;
    colGroup.add(bell);

    [-0.36, 0.36].forEach((vx) => {
      const volute = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.18), stoneMat);
      volute.position.set(vx, 7.98, 0.28);
      colGroup.add(volute);
    });

    const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 0.76), stoneMat);
    abacus.position.y = 8.14;
    colGroup.add(abacus);

    group.add(colGroup);
  });

  // Continuous Classical Stepped Entablature Cornice across Top of Building (Y = 8.21..8.86)
  const architrave = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.16, 0.62), stoneMat);
  architrave.position.set(0, 8.29, storefrontZ + 0.15);
  architrave.castShadow = true;
  group.add(architrave);

  const friezeBand = new THREE.Mesh(new THREE.BoxGeometry(10.55, 0.26, 0.7), stoneMat);
  friezeBand.position.set(0, 8.5, storefrontZ + 0.18);
  friezeBand.castShadow = true;
  group.add(friezeBand);

  const crownCornice = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.22, 0.9), stoneMat);
  crownCornice.position.set(0, 8.74, storefrontZ + 0.26);
  crownCornice.castShadow = true;
  group.add(crownCornice);

  // Exterior Glow Materials (kept on BuildingRefs for smooth day/night lighting control)
  const exteriorRedGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffb4b4,
    emissive: 0xff1e1e,
    emissiveIntensity: 2.0,
  });
  const exteriorBlueGlowMat = new THREE.MeshStandardMaterial({
    color: 0xc7d2fe,
    emissive: 0x3b48ff,
    emissiveIntensity: 2.0,
  });
  const canopyLedMat = new THREE.MeshStandardMaterial({
    color: 0xbfdbfe,
    emissive: 0x2563eb,
    emissiveIntensity: 1.45,
  });

  // Left Blue & Right Red Pedestal-Mounted Architectural Column Uplight Floodlights + Vertical Beam Washes
  const blueBeamTex = createColumnBeamTexture([70, 145, 255]);
  const redBeamTex = createColumnBeamTexture([255, 55, 55]);
  const columnBeamMats: THREE.MeshBasicMaterial[] = [];

  (
    [
      {
        cx: -4.65,
        lensMat: exteriorBlueGlowMat,
        beamTex: blueBeamTex,
        haloColor: 0x3b82f6,
      },
      {
        cx: 4.65,
        lensMat: exteriorRedGlowMat,
        beamTex: redBeamTex,
        haloColor: 0xef4444,
      },
    ] as const
  ).forEach(({ cx, lensMat, beamTex, haloColor }) => {
    const floodGroup = new THREE.Group();
    floodGroup.position.set(cx, 1.04, storefrontZ + 0.46);

    // Mounting pedestal plate & yoke arms
    const mountBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.2), blackFrameMat);
    mountBase.position.set(0, 0.018, 0);
    floodGroup.add(mountBase);

    // Tapered matte-black architectural spotlight cup aimed straight up the fluted column
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.09, 0.18, 18),
      blackFrameMat
    );
    cup.position.set(0, 0.11, 0);
    cup.rotation.x = -0.14;
    cup.castShadow = true;
    floodGroup.add(cup);

    // Glowing upward floodlight lens
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.115, 20), lensMat);
    lens.position.set(0, 0.2, -0.012);
    lens.rotation.x = -Math.PI / 2 - 0.14;
    floodGroup.add(lens);

    // Soft additive halo ring right at the floodlight bezel
    const lensHalo = new THREE.Mesh(
      new THREE.CircleGeometry(0.22, 20),
      new THREE.MeshBasicMaterial({
        color: haloColor,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    lensHalo.position.set(0, 0.205, -0.014);
    lensHalo.rotation.x = -Math.PI / 2 - 0.14;
    floodGroup.add(lensHalo);
    group.add(floodGroup);

    // Vertical Additive Light Beam Wash rising cleanly up the fluted stone shaft (Y = 1.24 .. 8.22)
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    columnBeamMats.push(beamMat);

    const beamFront = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 7.05), beamMat);
    beamFront.position.set(cx, 4.72, storefrontZ + 0.43);
    group.add(beamFront);

    const beamSide = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 7.05), beamMat);
    beamSide.position.set(cx, 4.72, storefrontZ + 0.45);
    beamSide.rotation.y = Math.PI / 2;
    group.add(beamSide);
  });

  // Right Column Tall Vertical Glowing Red LED Light Tube (below the round burger blade sign)
  const vertRedChannel = new THREE.Mesh(new THREE.BoxGeometry(0.065, 2.74, 0.045), blackFrameMat);
  vertRedChannel.position.set(4.24, 2.82, storefrontZ + 0.24);
  group.add(vertRedChannel);

  const vertRedTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 2.68, 14),
    exteriorRedGlowMat
  );
  vertRedTube.position.set(4.24, 2.82, storefrontZ + 0.28);
  group.add(vertRedTube);

  const vertRedHalo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.072, 2.7, 14),
    new THREE.MeshBasicMaterial({
      color: 0xff2222,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  vertRedHalo.position.set(4.24, 2.82, storefrontZ + 0.28);
  group.add(vertRedHalo);

  // Subtle Red Entablature Accent Diffuser tucked under Right Capital Crown
  const rightCorniceRedStrip = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.045, 0.08),
    exteriorRedGlowMat
  );
  rightCorniceRedStrip.position.set(4.45, 8.21, storefrontZ + 0.38);
  group.add(rightCorniceRedStrip);

  // Upper 2nd-Floor Interior Cobalt Blue LED Ceiling Edge (shining through left mezzanine window)
  const upperLeftBlueEdge = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.04, 0.05), canopyLedMat);
  upperLeftBlueEdge.position.set(-2.15, 5.46, storefrontZ - 0.16);
  group.add(upperLeftBlueEdge);

  // 2nd Floor Exterior Panoramic Glass Curtain Wall (Y = 4.62 to 8.21, full height above black fascia)
  [-4.18, -2.1, 0, 2.1, 4.18].forEach((mx) => {
    const mPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 3.6, 0.15), blackFrameMat);
    mPost.position.set(mx, 6.41, storefrontZ);
    group.add(mPost);
  });
  const upperTransomBar = new THREE.Mesh(new THREE.BoxGeometry(8.45, 0.09, 0.15), blackFrameMat);
  upperTransomBar.position.set(0, 6.55, storefrontZ);
  group.add(upperTransomBar);

  const loftGlass = new THREE.Mesh(new THREE.PlaneGeometry(8.36, 3.55), glassMat);
  loftGlass.position.set(0, 6.41, storefrontZ);
  group.add(loftGlass);

  // Backlit Wall Menu Board (Mounted cleanly on Front Kitchen Back Wall right of Exhaust Hood at Z = -5.15)
  const menuBoardFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.32, 0.1), blackFrameMat);
  menuBoardFrame.position.set(1.58, 3.05, -5.15);
  group.add(menuBoardFrame);

  const menuTex = createMenuBoardTexture(anisotropy);
  const menuBoardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 1.18),
    new THREE.MeshStandardMaterial({
      map: menuTex,
      emissive: 0xffffff,
      emissiveMap: menuTex,
      emissiveIntensity: 0.22,
      roughness: 0.3,
    })
  );
  menuBoardFace.position.set(1.58, 3.05, -5.09);
  group.add(menuBoardFace);

  // Matte-Black Storefront Fascia Band ("Arbish Bites", Y = 2.95..4.61)
  const signTex = createArbishFacadeSignTexture(anisotropy);
  const signEmissiveTex = createArbishSignEmissiveTexture(anisotropy);
  const facadeSignMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: 0xffffff,
    emissiveMap: signEmissiveTex,
    emissiveIntensity: 0.92,
    roughness: 0.45,
    metalness: 0.12,
  });
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(8.52, 1.72, 0.32),
    [
      blackFrameMat,
      blackFrameMat,
      blackFrameMat,
      blackFrameMat,
      facadeSignMat,
      new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.72 }),
    ]
  );
  signMesh.position.set(0, 3.8, storefrontZ + 0.03);
  signMesh.castShadow = true;
  signMesh.receiveShadow = true;
  group.add(signMesh);

  // Small Black Security Dome Camera mounted at Top-Left under Fascia
  const camBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.08, 12), blackFrameMat);
  camBase.position.set(-4.02, 3.06, storefrontZ + 0.18);
  camBase.rotation.x = Math.PI * 0.28;
  group.add(camBase);

  // Projecting Round Red Burger Lightbox Blade Sign (above right vertical red LED bar)
  const bladeTex = createArbishBladeSignTexture(anisotropy);
  const bladeSignMat = new THREE.MeshStandardMaterial({
    map: bladeTex,
    emissive: 0xffffff,
    emissiveMap: bladeTex,
    emissiveIntensity: 1.05,
    roughness: 0.28,
    metalness: 0.05,
  });
  const bladeBracketMount = new THREE.Group();
  bladeBracketMount.position.set(4.24, 4.52, storefrontZ + 0.26);
  bladeBracketMount.rotation.y = -0.52;

  [-0.18, 0.18].forEach((by) => {
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.1), blackFrameMat);
    flange.position.set(0.02, by, 0);
    bladeBracketMount.add(flange);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 10), blackFrameMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(0.22, by, 0);
    bladeBracketMount.add(arm);
  });

  const bladeRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 0.66, 0.14, 36),
    blackFrameMat
  );
  bladeRim.rotation.x = Math.PI / 2;
  bladeRim.position.set(0.94, 0, 0);
  bladeRim.castShadow = true;
  bladeBracketMount.add(bladeRim);

  const bladeFrontFace = new THREE.Mesh(new THREE.CircleGeometry(0.63, 36), bladeSignMat);
  bladeFrontFace.position.set(0.94, 0, 0.073);
  bladeBracketMount.add(bladeFrontFace);

  const bladeBackFace = new THREE.Mesh(new THREE.CircleGeometry(0.63, 36), bladeSignMat);
  bladeBackFace.rotation.y = Math.PI;
  bladeBackFace.position.set(0.94, 0, -0.073);
  bladeBracketMount.add(bladeBackFace);

  group.add(bladeBracketMount);

  // Ground-Floor Storefront Black-Framed Tall Glass Curtain Wall (Y = 0..2.95)
  const mullionXs = [-4.18, -1.35, 0.75, 4.18];
  mullionXs.forEach((mx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.95, 0.14), blackFrameMat);
    post.position.set(mx, 1.475, storefrontZ);
    post.castShadow = true;
    group.add(post);
  });

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(8.45, 0.09, 0.15), blackFrameMat);
  topBar.position.set(0, 2.91, storefrontZ);
  group.add(topBar);

  // Slim door transom bar over central double doors (X = -1.35..+0.75, center -0.30)
  const doorTransomBar = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.07, 0.13), blackFrameMat);
  doorTransomBar.position.set(-0.3, 2.18, storefrontZ);
  group.add(doorTransomBar);

  const windowSpans: Array<[number, number]> = [
    [-4.18, -1.35],
    [0.75, 4.18],
  ];
  windowSpans.forEach(([x0, x1]) => {
    const w = x1 - x0 - 0.08;
    const cx = (x0 + x1) / 2;
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.84), glassMat);
    pane.position.set(cx, 1.44, storefrontZ);
    group.add(pane);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.06, 0.14), blackFrameMat);
    sill.position.set(cx, 0.03, storefrontZ);
    group.add(sill);
  });

  // Transom glass & center mullion above doors
  const doorTransom = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 0.68), glassMat);
  doorTransom.position.set(-0.3, 2.54, storefrontZ);
  group.add(doorTransom);
  const centerTransomPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.72, 0.13), blackFrameMat);
  centerTransomPost.position.set(-0.3, 2.54, storefrontZ);
  group.add(centerTransomPost);

  // Double Glass Entrance Doors with Chrome Pull Handles & Burger Decal (X = -1.35..+0.75)
  const doorWidth = 1.05;
  const doorHeight = 2.15;

  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-1.35, 0, storefrontZ);
  group.add(leftDoorPivot);

  const buildDoorLeaf = (isLeft: boolean) => {
    const leaf = new THREE.Group();
    const dir = isLeft ? 1 : -1;

    const outerStile = new THREE.Mesh(new THREE.BoxGeometry(0.065, doorHeight, 0.08), blackFrameMat);
    outerStile.position.set(dir * 0.032, doorHeight / 2, 0);
    leaf.add(outerStile);

    const innerStile = new THREE.Mesh(new THREE.BoxGeometry(0.065, doorHeight, 0.08), blackFrameMat);
    innerStile.position.set(dir * (doorWidth - 0.032), doorHeight / 2, 0);
    leaf.add(innerStile);

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(doorWidth, 0.075, 0.08), blackFrameMat);
    topRail.position.set(dir * (doorWidth / 2), doorHeight - 0.038, 0);
    leaf.add(topRail);

    const botRail = new THREE.Mesh(new THREE.BoxGeometry(doorWidth, 0.09, 0.08), blackFrameMat);
    botRail.position.set(dir * (doorWidth / 2), 0.045, 0);
    leaf.add(botRail);

    const doorGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(doorWidth - 0.12, doorHeight - 0.15),
      glassMat
    );
    doorGlass.position.set(dir * (doorWidth / 2), doorHeight / 2, 0);
    leaf.add(doorGlass);

    // Tall brushed stainless-steel architectural door pull handles (matching Makkah entrance doors)
    const handleX = dir * (doorWidth - 0.15);
    const chromeHandleMat = new THREE.MeshStandardMaterial({
      color: 0xe5e7eb,
      metalness: 0.92,
      roughness: 0.16,
      envMapIntensity: 1.4,
    });
    [0.08, -0.08].forEach((hz) => {
      const pullBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.46, 12), chromeHandleMat);
      pullBar.position.set(handleX, 1.04, hz);
      leaf.add(pullBar);
      [0.44, 1.64].forEach((sy) => {
        const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.075, 8), chromeHandleMat);
        standoff.rotation.x = Math.PI / 2;
        standoff.position.set(handleX, sy, hz * 0.5);
        leaf.add(standoff);
      });
    });

    const decalMat = new THREE.MeshBasicMaterial({
      map: isLeft
        ? createDoorDecalTexture(anisotropy)
        : createRightDoorMakkahDecalTexture(anisotropy),
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(doorWidth - 0.18, doorHeight - 0.2),
      decalMat
    );
    decal.position.set(dir * (doorWidth / 2), doorHeight / 2, 0.015);
    leaf.add(decal);

    return leaf;
  };

  const leftLeaf = buildDoorLeaf(true);
  leftDoorPivot.add(leftLeaf);
  tagInteractive(leftLeaf, { id: 'door-left', kind: 'door', label: 'Arbish Bites Entrance' });

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(0.75, 0, storefrontZ);
  group.add(rightDoorPivot);

  const rightLeaf = buildDoorLeaf(false);
  rightDoorPivot.add(rightLeaf);
  tagInteractive(rightLeaf, { id: 'door-right', kind: 'door', label: 'Arbish Bites Entrance' });

  // =========================================================================
  // SIDEWALK OUTDOOR BISTRO SETS (2 Round Dark Cafe Tables + Woven-Back Chairs)
  // Matches the real Makkah storefront sidewalk while keeping center entrance clear
  // =========================================================================
  const buildSidewalkBistroSet = (x: number, z: number, rotY: number) => {
    const bistro = new THREE.Group();
    bistro.position.set(x, 0, z);
    bistro.rotation.y = rotY;

    const tableTopMat = new THREE.MeshPhysicalMaterial({
      color: 0x26262b,
      roughness: 0.42,
      metalness: 0.12,
      clearcoat: 0.25,
    });
    const legMat = new THREE.MeshStandardMaterial({ color: 0x17181c, roughness: 0.4, metalness: 0.55 });
    const chairBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x8f5b58,
      roughness: 0.55,
      sheen: 0.25,
    });
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0x6b4553, roughness: 0.72 });

    const legParts: THREE.BufferGeometry[] = [];
    const chairBodyParts: THREE.BufferGeometry[] = [];
    const cushionParts: THREE.BufferGeometry[] = [];

    const hubGeo = new THREE.CylinderGeometry(0.038, 0.042, 0.72, 10);
    hubGeo.translate(0, 0.36, 0);
    legParts.push(hubGeo);

    [0, Math.PI / 2].forEach((ang) => {
      const footGeo = new THREE.BoxGeometry(0.54, 0.032, 0.045);
      footGeo.rotateY(ang);
      footGeo.translate(0, 0.025, 0);
      legParts.push(footGeo);
    });

    const roundTop = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.038, 20), tableTopMat);
    roundTop.position.y = 0.73;
    roundTop.castShadow = true;
    roundTop.receiveShadow = true;
    bistro.add(roundTop);

    const chairMatrix = new THREE.Matrix4();
    const partMatrix = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const pos = new THREE.Vector3();
    const scale = new THREE.Vector3(1, 1, 1);

    [
      { cx: -0.62, cz: 0.08, ry: Math.PI * 0.44 },
      { cx: 0.62, cz: 0.08, ry: -Math.PI * 0.44 },
    ].forEach((ch) => {
      euler.set(0, ch.ry, 0);
      q.setFromEuler(euler);
      pos.set(ch.cx, 0, ch.cz);
      chairMatrix.compose(pos, q, scale);

      const addToChair = (geo: THREE.BufferGeometry, lx: number, ly: number, lz: number, rx = 0, ry = 0, rz = 0) => {
        euler.set(rx, ry, rz);
        q.setFromEuler(euler);
        pos.set(lx, ly, lz);
        partMatrix.compose(pos, q, scale);
        partMatrix.premultiply(chairMatrix);
        geo.applyMatrix4(partMatrix);
        return geo;
      };

      chairBodyParts.push(addToChair(new THREE.CylinderGeometry(0.24, 0.22, 0.055, 14), 0, 0.44, 0));
      cushionParts.push(addToChair(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 14), 0, 0.475, 0));
      chairBodyParts.push(
        addToChair(
          new THREE.CylinderGeometry(0.26, 0.25, 0.14, 14, 1, true, Math.PI * 0.56, Math.PI * 0.88),
          0,
          0.76,
          0
        )
      );

      for (let r = -3; r <= 3; r++) {
        const ribAngle = Math.PI + r * 0.34;
        chairBodyParts.push(
          addToChair(
            new THREE.BoxGeometry(0.022, 0.28, 0.02),
            Math.sin(ribAngle) * 0.235,
            0.59,
            Math.cos(ribAngle) * 0.235,
            0,
            ribAngle,
            (r % 2 === 0 ? 1 : -1) * 0.24
          )
        );
      }

      [
        [-0.15, -0.15, 0.08, 0.08],
        [0.15, -0.15, 0.08, -0.08],
        [-0.15, 0.15, -0.08, 0.08],
        [0.15, 0.15, -0.08, -0.08],
      ].forEach(([lx, lz, rx, rz]) => {
        legParts.push(addToChair(new THREE.CylinderGeometry(0.014, 0.01, 0.44, 6), lx, 0.22, lz, rx, 0, rz));
      });
    });

    const legMesh = new THREE.Mesh(mergeGeoParts(legParts), legMat);
    legMesh.castShadow = true;
    bistro.add(legMesh);

    const chairBodyMesh = new THREE.Mesh(mergeGeoParts(chairBodyParts), chairBodyMat);
    chairBodyMesh.castShadow = true;
    bistro.add(chairBodyMesh);

    const cushionMesh = new THREE.Mesh(mergeGeoParts(cushionParts), cushionMat);
    bistro.add(cushionMesh);

    group.add(bistro);
  };
  buildSidewalkBistroSet(-2.95, storefrontZ + 1.15, 0.14);
  buildSidewalkBistroSet(2.95, storefrontZ + 1.15, -0.18);

  // Kept for BuildingRefs interface compatibility (warm ambient patio lanterns / scooter)
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.8,
  });
  const streetLampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe8c2,
    emissive: 0xffb74d,
    emissiveIntensity: 1.5,
  });

  // Parked Arbish Bites Delivery Mopeds & Bikes (live customizable!)
  const deliveryBikes: DeliveryBikeRef[] = [];
  const mainPromenadeBike = buildDeliveryScooter(-6.25, 11.4, anisotropy, 0);
  deliveryBikes.push(mainPromenadeBike);
  group.add(mainPromenadeBike.group);

  // =========================================================================
  // EXPANDED NASEEM SQUARE (النسيم سكوير) PLAZA: 7 COLONNADE RESTAURANTS +
  // 3 COURTYARD RESTAURANTS OPPOSITE BOULEVARD = 10 RESTAURANTS TOTAL
  // =========================================================================
  const buildPlazaPilaster = (px: number) => {
    const colGroup = new THREE.Group();
    colGroup.position.set(px, 0, storefrontZ + 0.12);

    const footing = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.16, 0.78), stoneMat);
    footing.position.y = 0.08;
    colGroup.add(footing);

    const dado = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.74, 0.68), stoneMat);
    dado.position.y = 0.53;
    colGroup.add(dado);

    const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.78), stoneMat);
    plinthCap.position.y = 0.97;
    colGroup.add(plinthCap);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.84, 6.51, 0.5), stoneMat);
    shaft.position.y = 4.295;
    colGroup.add(shaft);

    for (let f = -2; f <= 2; f++) {
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.08, 6.38, 0.07), stoneMat);
      flute.position.set(f * 0.155, 4.295, 0.27);
      colGroup.add(flute);
    }

    const abacus = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.55, 0.76), stoneMat);
    abacus.position.y = 7.93;
    colGroup.add(abacus);
    group.add(colGroup);
  };

  // Pilasters dividing all 11 continuous Naseem Square bays (X = -59 to +59)
  [-58.5, -48.1, -37.7, -27.3, -16.9, 16.9, 27.3, 37.7, 48.1, 58.5].forEach((px) =>
    buildPlazaPilaster(px)
  );

  // Extended Continuous Classical Stone Entablature Wings bridged tightly to Arbish Bites (±5.4)
  [-32.15, 32.15].forEach((wx) => {
    const wingArchitrave = new THREE.Mesh(new THREE.BoxGeometry(54.0, 0.16, 0.62), stoneMat);
    wingArchitrave.position.set(wx, 8.29, storefrontZ + 0.15);
    group.add(wingArchitrave);

    const wingFrieze = new THREE.Mesh(new THREE.BoxGeometry(54.1, 0.26, 0.7), stoneMat);
    wingFrieze.position.set(wx, 8.5, storefrontZ + 0.18);
    group.add(wingFrieze);

    const wingCornice = new THREE.Mesh(new THREE.BoxGeometry(54.4, 0.22, 0.9), stoneMat);
    wingCornice.position.set(wx, 8.74, storefrontZ + 0.26);
    group.add(wingCornice);
  });

  // Real Makkah Al-Naseem / Naseem Square Signage (Africana next door + Arc Cafe)
  const africanaTex = createAfricanaFacadeSignTexture(anisotropy);
  const arcCafeTex = createPlazaRestaurantSignTexture(
    anisotropy,
    'ARK CAFFEE',
    'SPESHALTY COFFIE & DESERTS · أرك كافيي',
    '#0E1015',
    '#38BDF8',
    'rgba(56,189,248,0.22)'
  );
  const neighborSignMat = new THREE.MeshStandardMaterial({
    map: africanaTex,
    emissive: 0xffffff,
    emissiveMap: africanaTex,
    emissiveIntensity: 0.9,
    roughness: 0.35,
  });
  const arcSignMat = new THREE.MeshStandardMaterial({
    map: arcCafeTex,
    emissive: 0xffffff,
    emissiveMap: arcCafeTex,
    emissiveIntensity: 0.82,
    roughness: 0.35,
  });

  const neighborGlassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const neighborDoors: BuildingRefs['neighborDoors'] = [];
  const neighborById = new Map<NeighborRestaurantId, NeighborRestaurantDef>(
    NEIGHBOR_RESTAURANTS.map((r) => [r.id, r])
  );
  const neighborCounterTopMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.15,
  });
  const neighborChromeMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    metalness: 0.88,
    roughness: 0.18,
  });
  const neighborSkinMat = new THREE.MeshStandardMaterial({ color: 0xd9a074, roughness: 0.72 });
  const neighborHairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
  const neighborTableMat = new THREE.MeshStandardMaterial({ color: 0x26262b, roughness: 0.45 });
  const neighborChairMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.6 });

  const buildInteriorDiningTable = (tx: number, tz: number, accentColor: number) => {
    const g = new THREE.Group();
    g.position.set(tx, 0, tz);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.24, 0.72, 10), blackFrameMat);
    ped.position.y = 0.36;
    g.add(ped);

    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.05, 16), neighborTableMat);
    top.position.y = 0.74;
    g.add(top);

    const lampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 0.18, 8),
      new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 1.3 })
    );
    lampBase.position.y = 0.85;
    g.add(lampBase);

    [-0.72, 0.72].forEach((cz, idx) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.4), neighborChairMat);
      seat.position.set(0, 0.45, cz);
      g.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.06), neighborChairMat);
      back.position.set(0, 0.68, cz + (idx === 0 ? -0.18 : 0.18));
      g.add(back);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.44, 8), blackFrameMat);
      leg.position.set(0, 0.22, cz);
      g.add(leg);
    });

    group.add(g);
  };

  // Helper to build full walk-in illuminated colonnade restaurant bay along Naseem Square facade
  const buildColonnadeRestaurantBay = (
    def: NeighborRestaurantDef,
    signMat: THREE.MeshStandardMaterial,
    addSidePatio = true
  ) => {
    const { bx, bayWidth, innerHalfX, doorHalfWidth, glowColor } = def;
    const glassWidth = bayWidth - 1.0;
    const signWidth = bayWidth - 0.8;
    const bayOuterWallMat = new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.86 });
    const bayInnerWallMat = new THREE.MeshStandardMaterial({ color: def.wallColor, roughness: 0.78 });
    const bayFloorMat = new THREE.MeshStandardMaterial({ color: def.floorColor, roughness: 0.46 });
    const bayAccentMat = new THREE.MeshStandardMaterial({
      color: glowColor,
      emissive: glowColor,
      emissiveIntensity: 1.25,
      roughness: 0.25,
    });
    const bayCounterMat = new THREE.MeshStandardMaterial({
      color: def.counterColor,
      roughness: 0.55,
      metalness: 0.14,
    });

    // Upper Story Solid Shell (Y = 3.25..8.85) preserves exterior plaza silhouette cleanly
    const upperShell = new THREE.Mesh(
      new THREE.BoxGeometry(bayWidth, 5.6, 13.8),
      bayOuterWallMat
    );
    upperShell.position.set(bx, 6.05, 1.3);
    group.add(upperShell);

    // Ground Floor Walk-In Floor, Ceiling & Partition Walls (Y = 0..3.25, Z = -5.5..+8.2)
    const floorSlab = new THREE.Mesh(
      new THREE.BoxGeometry(innerHalfX * 2 + 0.1, 0.04, 13.7),
      bayFloorMat
    );
    floorSlab.position.set(bx, 0.01, 1.32);
    floorSlab.receiveShadow = true;
    group.add(floorSlab);

    const ceilSlab = new THREE.Mesh(
      new THREE.BoxGeometry(innerHalfX * 2 + 0.1, 0.08, 13.7),
      bayInnerWallMat
    );
    ceilSlab.position.set(bx, 3.23, 1.32);
    group.add(ceilSlab);

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(innerHalfX * 2 + 0.5, 3.25, 0.28),
      bayInnerWallMat
    );
    backWall.position.set(bx, 1.625, -5.48);
    group.add(backWall);

    [-1, 1].forEach((side) => {
      const sideWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 3.25, 13.7),
        bayInnerWallMat
      );
      sideWall.position.set(bx + side * (innerHalfX + 0.13), 1.625, 1.32);
      group.add(sideWall);
    });

    // Warm/Themed Recessed Interior Ceiling Light Strips (visible from street through transparent windows)
    [4.4, 0.2, -3.3].forEach((lz) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(innerHalfX * 1.15, 0.05, 0.24), bayAccentMat);
      strip.position.set(bx, 3.16, lz);
      group.add(strip);
    });

    // Front Glass Storefront flanking Centered Walk-In Entrance Doorway (doorWidth = 1.56)
    const leftEdgeX = bx - glassWidth / 2;
    const rightEdgeX = bx + glassWidth / 2;
    const doorLeftX = bx - doorHalfWidth;
    const doorRightX = bx + doorHalfWidth;
    const leftWinW = Math.max(0.5, doorLeftX - leftEdgeX);
    const rightWinW = Math.max(0.5, rightEdgeX - doorRightX);

    [
      { cx: leftEdgeX + leftWinW / 2, w: leftWinW },
      { cx: rightEdgeX - rightWinW / 2, w: rightWinW },
    ].forEach((win) => {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(win.w, 2.9), neighborGlassMat);
      pane.position.set(win.cx, 1.47, storefrontZ + 0.02);
      group.add(pane);

      const sill = new THREE.Mesh(new THREE.BoxGeometry(win.w, 0.08, 0.14), blackFrameMat);
      sill.position.set(win.cx, 0.04, storefrontZ + 0.02);
      group.add(sill);
    });

    [leftEdgeX, doorLeftX, doorRightX, rightEdgeX].forEach((mx) => {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.95, 0.14), blackFrameMat);
      mullion.position.set(mx, 1.475, storefrontZ + 0.02);
      group.add(mullion);
    });

    const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(glassWidth, 0.12, 0.15), blackFrameMat);
    doorHeader.position.set(bx, 2.94, storefrontZ + 0.02);
    group.add(doorHeader);
    const doorTransom = new THREE.Mesh(
      new THREE.PlaneGeometry(doorHalfWidth * 2, 0.62),
      neighborGlassMat
    );
    doorTransom.position.set(bx, 2.6, storefrontZ + 0.02);
    group.add(doorTransom);
    const transomBar = new THREE.Mesh(
      new THREE.BoxGeometry(doorHalfWidth * 2 + 0.08, 0.07, 0.13),
      blackFrameMat
    );
    transomBar.position.set(bx, 2.28, storefrontZ + 0.02);
    group.add(transomBar);

    // Swinging Glass Entrance Door Pivot (Hinged at Left Door Jamb: bx - doorHalfWidth)
    const doorW = doorHalfWidth * 2 - 0.06;
    const doorH = 2.24;
    const doorPivot = new THREE.Group();
    doorPivot.position.set(doorLeftX + 0.03, 0, storefrontZ + 0.02);
    const doorLeaf = new THREE.Group();
    const dFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH, 0.07), blackFrameMat);
    dFrameL.position.set(0.03, doorH / 2, 0);
    doorLeaf.add(dFrameL);
    const dFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH, 0.07), blackFrameMat);
    dFrameR.position.set(doorW - 0.03, doorH / 2, 0);
    doorLeaf.add(dFrameR);
    const dFrameT = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.07, 0.07), blackFrameMat);
    dFrameT.position.set(doorW / 2, doorH - 0.035, 0);
    doorLeaf.add(dFrameT);
    const dFrameB = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.08, 0.07), blackFrameMat);
    dFrameB.position.set(doorW / 2, 0.04, 0);
    doorLeaf.add(dFrameB);
    const dGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(doorW - 0.12, doorH - 0.14),
      neighborGlassMat
    );
    dGlass.position.set(doorW / 2, doorH / 2, 0);
    doorLeaf.add(dGlass);
    const dAccentStripe = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.14, 0.06, 0.02), bayAccentMat);
    dAccentStripe.position.set(doorW / 2, 1.08, 0);
    doorLeaf.add(dAccentStripe);
    const dHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 8), neighborChromeMat);
    dHandle.position.set(doorW - 0.14, 1.08, 0.06);
    doorLeaf.add(dHandle);
    doorPivot.add(doorLeaf);
    tagInteractive(doorPivot, {
      id: `neighbor-door-${def.id}`,
      kind: 'neighbor-door',
      neighborId: def.id,
      label: `${def.nameEn} Entrance`,
    });
    group.add(doorPivot);
    neighborDoors.push({
      id: def.id,
      bx,
      frontZ: def.frontZ,
      pivot: doorPivot,
      openAmount: 0,
    });

    // Upper Illuminated Facade & Signage (unchanged external look)
    const upperGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(glassWidth, 3.45),
      new THREE.MeshStandardMaterial({
        color: 0x1b202b,
        emissive: glowColor,
        emissiveIntensity: 0.15,
        roughness: 0.2,
      })
    );
    upperGlass.position.set(bx, 6.42, storefrontZ + 0.02);
    group.add(upperGlass);

    const baySign = new THREE.Mesh(new THREE.BoxGeometry(signWidth, 1.66, 0.26), [
      blackFrameMat,
      blackFrameMat,
      blackFrameMat,
      blackFrameMat,
      signMat,
      blackFrameMat,
    ]);
    baySign.position.set(bx, 3.78, storefrontZ + 0.05);
    group.add(baySign);

    // Interior Back-Wall Illuminated Menu Board
    const menuTex = createNeighborMenuBoardTexture(
      anisotropy,
      def.nameEn,
      def.accentHex,
      def.items.map((it) => ({ name: it.nameEn, price: it.price }))
    );
    const menuMat = new THREE.MeshStandardMaterial({
      map: menuTex,
      emissive: 0xffffff,
      emissiveMap: menuTex,
      emissiveIntensity: 0.72,
      roughness: 0.3,
    });
    const menuBoard = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.9, 0.08), [
      blackFrameMat,
      blackFrameMat,
      blackFrameMat,
      blackFrameMat,
      menuMat,
      blackFrameMat,
    ]);
    menuBoard.position.set(bx, 2.15, -5.28);
    group.add(menuBoard);

    // Interior Ordering Counter & Interactive Register (Z = -1.85)
    const counterGroup = new THREE.Group();
    counterGroup.position.set(bx, 0, -1.85);
    const counterBody = new THREE.Mesh(new THREE.BoxGeometry(4.9, 1.0, 0.96), bayCounterMat);
    counterBody.position.set(0, 0.5, 0);
    counterGroup.add(counterBody);
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.05, 0.08, 1.12), neighborCounterTopMat);
    counterTop.position.set(0, 1.04, 0);
    counterGroup.add(counterTop);
    const counterLed = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.05, 0.04), bayAccentMat);
    counterLed.position.set(0, 0.92, 0.5);
    counterGroup.add(counterLed);

    const posScreen = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.06), blackFrameMat);
    posScreen.position.set(1.25, 1.32, 0.1);
    posScreen.rotation.x = -0.25;
    counterGroup.add(posScreen);
    const posGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), bayAccentMat);
    posGlow.position.set(1.25, 1.32, 0.135);
    posGlow.rotation.x = -0.25;
    counterGroup.add(posGlow);

    // Theme-Specific Display / Kitchen Prop on Counter & Back Bar
    if (def.theme === 'cafe' || def.theme === 'bakery') {
      const pastryCase = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.52, 0.56),
        new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.45,
          roughness: 0.1,
        })
      );
      pastryCase.position.set(-1.15, 1.34, 0.05);
      counterGroup.add(pastryCase);
      const espressoBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.58, 0.58), neighborChromeMat);
      espressoBody.position.set(-0.6, 1.28, -2.55);
      counterGroup.add(espressoBody);
    } else if (def.theme === 'shawarma') {
      const spitCone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.18, 0.95, 12),
        new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.65 })
      );
      spitCone.position.set(-0.9, 1.55, -2.5);
      counterGroup.add(spitCone);
      const burnerGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 0.3), bayAccentMat);
      burnerGlow.position.set(-1.28, 1.55, -2.5);
      counterGroup.add(burnerGlow);
    } else {
      const backBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.95, 0.8), neighborChromeMat);
      backBar.position.set(0, 0.48, -2.6);
      counterGroup.add(backBar);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.48, 0.95), neighborChromeMat);
      hood.position.set(0, 2.45, -2.55);
      counterGroup.add(hood);
    }

    tagInteractive(counterGroup, {
      id: `neighbor-counter-${def.id}`,
      kind: 'neighbor-counter',
      neighborId: def.id,
      label: `${def.nameEn} Counter`,
    });
    group.add(counterGroup);

    // Friendly Shopkeeper / Barista behind counter (facing +Z)
    const staff = new THREE.Group();
    staff.position.set(bx + 0.15, 0, -2.95);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.66, 0.26), bayCounterMat);
    torso.position.y = 1.18;
    staff.add(torso);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.04), bayAccentMat);
    apron.position.set(0, 1.14, 0.14);
    staff.add(apron);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), neighborSkinMat);
    head.position.y = 1.68;
    staff.add(head);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.3), neighborHairMat);
    cap.position.set(0, 1.84, 0.02);
    staff.add(cap);
    group.add(staff);

    // 4 Cozy Interior Dining Tables flanking center walkway (clear X: bx ± 1.65)
    buildInteriorDiningTable(bx - 2.9, 4.6, glowColor);
    buildInteriorDiningTable(bx + 2.9, 4.6, glowColor);
    buildInteriorDiningTable(bx - 2.9, 1.7, glowColor);
    buildInteriorDiningTable(bx + 2.9, 1.7, glowColor);

    if (addSidePatio) {
      buildSidewalkBistroSet(bx - 1.65, storefrontZ + 1.25, 0.14);
      buildSidewalkBistroSet(bx + 1.65, storefrontZ + 1.25, -0.14);
    }
  };

  // BAY -3 (X = -32.4): SHAWARMA HLAYEL (Real Al-Naseem Makkah spot)
  const hlayelTex = createPlazaRestaurantSignTexture(
    anisotropy,
    'SHAWERMA HLAYIL',
    'CHARKOL SHAWERMA & GRIL · شاورمه هلييل',
    '#12090C',
    '#F87171',
    'rgba(239,68,68,0.28)'
  );
  buildColonnadeRestaurantBay(
    neighborById.get('shawerma-hlayil')!,
    new THREE.MeshStandardMaterial({ map: hlayelTex, emissive: 0xffffff, emissiveMap: hlayelTex, emissiveIntensity: 0.85, roughness: 0.35 })
  );

  // BAY -2 (X = -22.1): UP COFFEE (Real Naseem Square specialty cafe)
  const upCoffeeTex = createPlazaRestaurantSignTexture(
    anisotropy,
    'UPP COFFEY',
    'SPESHAL COFFEY & FRINCH TOST · أب مكه',
    '#120E09',
    '#FBBF24',
    'rgba(245,158,11,0.28)'
  );
  buildColonnadeRestaurantBay(
    neighborById.get('upp-coffey')!,
    new THREE.MeshStandardMaterial({ map: upCoffeeTex, emissive: 0xffffff, emissiveMap: upCoffeeTex, emissiveIntensity: 0.85, roughness: 0.35 })
  );

  // BAY -1 (X = -10.95): ARC CAFE (Real Naseem Square specialty cafe bridged to Arbish left column)
  buildColonnadeRestaurantBay(neighborById.get('ark-caffee')!, arcSignMat, true);
  group.add(buildPlanter(-7.5, storefrontZ + 0.65));

  // BAY +1 (X = +10.95): AFRICANA STEAK & CAFE (Real Makkah spot + Fairy Arch bridged to Arbish right column)
  buildColonnadeRestaurantBay(neighborById.get('africana')!, neighborSignMat, false);
  const archX = 10.95;
  const archFrameMat = new THREE.MeshStandardMaterial({
    color: 0x292218,
    metalness: 0.65,
    roughness: 0.35,
  });
  [-0.92, 0.92].forEach((ox) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.85, 10), archFrameMat);
    leg.position.set(archX + ox, 0.925, storefrontZ + 0.42);
    group.add(leg);
  });
  const archBow = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.06, 10, 24, Math.PI),
    archFrameMat
  );
  archBow.position.set(archX, 1.85, storefrontZ + 0.42);
  group.add(archBow);

  const archFairyCount = 72;
  const archFairyGeo = new THREE.SphereGeometry(0.026, 6, 6);
  const archFairyBulbs = new THREE.InstancedMesh(archFairyGeo, lanternMat, archFairyCount);
  const archDummy = new THREE.Object3D();
  for (let i = 0; i < archFairyCount; i++) {
    const t = i / (archFairyCount - 1);
    const jitterR = ((i % 5) - 2) * 0.028;
    const jitterZ = ((i % 3) - 1) * 0.04;
    if (t < 0.25) {
      const h = (t / 0.25) * 1.85;
      archDummy.position.set(archX - 0.92 + jitterR, h, storefrontZ + 0.44 + jitterZ);
    } else if (t > 0.75) {
      const h = ((1 - t) / 0.25) * 1.85;
      archDummy.position.set(archX + 0.92 + jitterR, h, storefrontZ + 0.44 + jitterZ);
    } else {
      const ang = Math.PI - ((t - 0.25) / 0.5) * Math.PI;
      archDummy.position.set(
        archX + Math.cos(ang) * (0.92 + jitterR),
        1.85 + Math.sin(ang) * (0.92 + jitterR),
        storefrontZ + 0.44 + jitterZ
      );
    }
    archDummy.scale.setScalar(i % 2 === 0 ? 1.15 : 0.85);
    archDummy.updateMatrix();
    archFairyBulbs.setMatrixAt(i, archDummy.matrix);
  }
  archFairyBulbs.instanceMatrix.needsUpdate = true;
  archFairyBulbs.computeBoundingSphere();
  group.add(archFairyBulbs);
  buildSidewalkBistroSet(7.9, storefrontZ + 1.25, -0.12);
  buildSidewalkBistroSet(14.1, storefrontZ + 1.25, 0.16);
  group.add(buildPlanter(7.5, storefrontZ + 0.65));

  // BAY +2 (X = +22.1): SKELETON CAFE (Real 24/7 Makkah & Al-Naseem specialty coffee)
  const skeletonTex = createPlazaRestaurantSignTexture(
    anisotropy,
    'SKELITON CAFFE',
    '24/7 SPESHAL COFEE & SWEEETS · سكيليتتن كافيي',
    '#081410',
    '#34D399',
    'rgba(16,185,129,0.26)'
  );
  buildColonnadeRestaurantBay(
    neighborById.get('skeliton-caffe')!,
    new THREE.MeshStandardMaterial({ map: skeletonTex, emissive: 0xffffff, emissiveMap: skeletonTex, emissiveIntensity: 0.85, roughness: 0.35 })
  );

  // BAY +3 (X = +32.4): BAKERY TOWN (Real Al-Naseem Walkway pastry & cafe)
  const bakeryTownTex = createPlazaRestaurantSignTexture(
    anisotropy,
    'BAKRY TOWNE',
    'FREASH PASTRYS & BREKFAST · بيكري تاوون',
    '#140A0D',
    '#FB7185',
    'rgba(244,63,94,0.26)'
  );
  buildColonnadeRestaurantBay(
    neighborById.get('bakry-towne')!,
    new THREE.MeshStandardMaterial({ map: bakeryTownTex, emissive: 0xffffff, emissiveMap: bakeryTownTex, emissiveIntensity: 0.85, roughness: 0.35 })
  );

  // BAY -4 (X = -42.7): DAR AL-TAJ AL-HINDI (Real Al-Naseem Makkah restaurant)
  const darTajTex = createPlazaRestaurantSignTexture(
    anisotropy,
    'DAAR AL-TAJJ AL-HENDE',
    'INDYAN GRIL, BIRYANY & SEEFOOD · دار تااج الهنديي',
    '#141007',
    '#FBBF24',
    'rgba(245,158,11,0.28)'
  );
  buildColonnadeRestaurantBay(
    neighborById.get('dar-al-taj')!,
    new THREE.MeshStandardMaterial({ map: darTajTex, emissive: 0xffffff, emissiveMap: darTajTex, emissiveIntensity: 0.85, roughness: 0.35 })
  );

  // BAY -5 (X = -53.0): RATIO SPECIALTY COFFEE (Real Al-Naseem Makkah coffeehouse)
  const ratioTex = createPlazaRestaurantSignTexture(
    anisotropy,
    'RAYSHIO COFEE',
    'SPESHAL EXPRESO & POOR OVER · ريشوو للقهوه المختصه',
    '#071419',
    '#22D3EE',
    'rgba(6,182,212,0.28)'
  );
  buildColonnadeRestaurantBay(
    neighborById.get('rayshio')!,
    new THREE.MeshStandardMaterial({ map: ratioTex, emissive: 0xffffff, emissiveMap: ratioTex, emissiveIntensity: 0.85, roughness: 0.35 })
  );

  // BAY +4 (X = +42.7): ABU OSAID RESTAURANT (Real Al-Naseem Makkah restaurant)
  const abuOsaidTex = createPlazaRestaurantSignTexture(
    anisotropy,
    'ABOO OSAYD',
    'TRADISHIONAL MAKKAH BREKFAST & GRIL · مطعم أبوو أسييد',
    '#190814',
    '#F472B6',
    'rgba(236,72,153,0.28)'
  );
  buildColonnadeRestaurantBay(
    neighborById.get('aboo-osayd')!,
    new THREE.MeshStandardMaterial({ map: abuOsaidTex, emissive: 0xffffff, emissiveMap: abuOsaidTex, emissiveIntensity: 0.85, roughness: 0.35 })
  );

  // BAY +5 (X = +53.0): SHIBR SANDWICH (Real Al-Naseem Makkah sandwich spot)
  const shibrTex = createPlazaRestaurantSignTexture(
    anisotropy,
    'SHIBBR SANDWITCH',
    'GRILED SANDWITCHS & RAPS · شببر ساندوتشش',
    '#140C07',
    '#FB923C',
    'rgba(249,115,22,0.28)'
  );
  buildColonnadeRestaurantBay(
    neighborById.get('shibbr-sandwitch')!,
    new THREE.MeshStandardMaterial({ map: shibrTex, emissive: 0xffffff, emissiveMap: shibrTex, emissiveIntensity: 0.85, roughness: 0.35 })
  );

  // =========================================================================
  // MAKKAH BOULEVARD STANDALONE COMPETITOR RESTAURANTS (7 RIVAL CHAINS)
  // East Strip (X = 83..165): AlBaik, McDonald's, KFC, Herfy, Burger King
  // West Strip (X = -117..-82): Hardee's, Kudu
  // =========================================================================
  const eastCompAsphalt = new THREE.Mesh(new THREE.BoxGeometry(84, 0.12, 16.5), asphaltMat);
  eastCompAsphalt.position.set(124, -0.055, 44.8);
  eastCompAsphalt.receiveShadow = true;
  group.add(eastCompAsphalt);
  const eastCompSidewalk = new THREE.Mesh(new THREE.BoxGeometry(84, 0.14, 4.4), sidewalkMat);
  eastCompSidewalk.position.set(124, -0.02, 35.1);
  eastCompSidewalk.receiveShadow = true;
  group.add(eastCompSidewalk);

  const westCompAsphalt = new THREE.Mesh(new THREE.BoxGeometry(36, 0.12, 16.5), asphaltMat);
  westCompAsphalt.position.set(-100, -0.055, 44.8);
  westCompAsphalt.receiveShadow = true;
  group.add(westCompAsphalt);
  const westCompSidewalk = new THREE.Mesh(new THREE.BoxGeometry(36, 0.14, 4.4), sidewalkMat);
  westCompSidewalk.position.set(-100, -0.02, 35.1);
  westCompSidewalk.receiveShadow = true;
  group.add(westCompSidewalk);

  const buildStandaloneCompetitorRestaurant = (
    def: NeighborRestaurantDef,
    signBgHex: string,
    signBorderHex: string
  ) => {
    const { bx, frontZ, backZ, counterZ, bayWidth, innerHalfX, doorHalfWidth, glowColor } = def;
    const depth = frontZ - backZ;
    const centerZ = (frontZ + backZ) * 0.5;
    const glassWidth = bayWidth - 1.0;

    const compOuterWallMat = new THREE.MeshStandardMaterial({ color: 0x181b22, roughness: 0.78 });
    const compInnerWallMat = new THREE.MeshStandardMaterial({ color: def.wallColor, roughness: 0.74 });
    const compFloorMat = new THREE.MeshStandardMaterial({ color: def.floorColor, roughness: 0.44 });
    const compAccentMat = new THREE.MeshStandardMaterial({
      color: glowColor,
      emissive: glowColor,
      emissiveIntensity: 1.45,
      roughness: 0.22,
    });
    const compCounterMat = new THREE.MeshStandardMaterial({
      color: def.counterColor,
      roughness: 0.52,
      metalness: 0.14,
    });

    // Floor Slab & Roof Parapet Shell (Y = 0..4.8)
    const floorSlab = new THREE.Mesh(
      new THREE.BoxGeometry(bayWidth, 0.08, depth),
      compFloorMat
    );
    floorSlab.position.set(bx, 0.02, centerZ);
    floorSlab.receiveShadow = true;
    group.add(floorSlab);

    const roofSlab = new THREE.Mesh(
      new THREE.BoxGeometry(bayWidth + 0.5, 0.45, depth + 0.5),
      compOuterWallMat
    );
    roofSlab.position.set(bx, 3.65, centerZ);
    roofSlab.castShadow = true;
    group.add(roofSlab);

    const roofFasciaRim = new THREE.Mesh(
      new THREE.BoxGeometry(bayWidth + 0.56, 0.12, depth + 0.56),
      compAccentMat
    );
    roofFasciaRim.position.set(bx, 3.9, centerZ);
    group.add(roofFasciaRim);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(bayWidth, 3.6, 0.34), compOuterWallMat);
    backWall.position.set(bx, 1.8, backZ);
    backWall.castShadow = true;
    group.add(backWall);

    const innerBackWall = new THREE.Mesh(new THREE.BoxGeometry(innerHalfX * 2 + 0.2, 3.45, 0.08), compInnerWallMat);
    innerBackWall.position.set(bx, 1.74, backZ + 0.19);
    group.add(innerBackWall);

    [-1, 1].forEach((side) => {
      const sideOuter = new THREE.Mesh(new THREE.BoxGeometry(0.34, 3.6, depth), compOuterWallMat);
      sideOuter.position.set(bx + side * (bayWidth / 2 - 0.17), 1.8, centerZ);
      sideOuter.castShadow = true;
      group.add(sideOuter);

      const sideInner = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.45, depth - 0.3), compInnerWallMat);
      sideInner.position.set(bx + side * (innerHalfX + 0.06), 1.74, centerZ);
      group.add(sideInner);
    });

    // Ceiling Light Strips
    [frontZ - 3.2, frontZ - 6.8, backZ + 2.4].forEach((lz) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(innerHalfX * 1.25, 0.06, 0.24), compAccentMat);
      strip.position.set(bx, 3.38, lz);
      group.add(strip);
    });

    // Front Glass Storefront + Centered Walk-In Entrance Door (facing +Z highway)
    const leftEdgeX = bx - glassWidth / 2;
    const rightEdgeX = bx + glassWidth / 2;
    const doorLeftX = bx - doorHalfWidth;
    const doorRightX = bx + doorHalfWidth;
    const leftWinW = Math.max(0.5, doorLeftX - leftEdgeX);
    const rightWinW = Math.max(0.5, rightEdgeX - doorRightX);

    [
      { cx: leftEdgeX + leftWinW / 2, w: leftWinW },
      { cx: rightEdgeX - rightWinW / 2, w: rightWinW },
    ].forEach((win) => {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(win.w, 3.05), neighborGlassMat);
      pane.position.set(win.cx, 1.54, frontZ + 0.02);
      group.add(pane);

      const sill = new THREE.Mesh(new THREE.BoxGeometry(win.w, 0.1, 0.16), blackFrameMat);
      sill.position.set(win.cx, 0.05, frontZ + 0.02);
      group.add(sill);
    });

    [leftEdgeX, doorLeftX, doorRightX, rightEdgeX].forEach((mx) => {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.1, 0.16), blackFrameMat);
      mullion.position.set(mx, 1.55, frontZ + 0.02);
      group.add(mullion);
    });

    const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(glassWidth + 0.1, 0.14, 0.18), blackFrameMat);
    doorHeader.position.set(bx, 3.1, frontZ + 0.02);
    group.add(doorHeader);
    const doorTransom = new THREE.Mesh(new THREE.PlaneGeometry(doorHalfWidth * 2, 0.68), neighborGlassMat);
    doorTransom.position.set(bx, 2.72, frontZ + 0.02);
    group.add(doorTransom);
    const transomBar = new THREE.Mesh(new THREE.BoxGeometry(doorHalfWidth * 2 + 0.08, 0.08, 0.14), blackFrameMat);
    transomBar.position.set(bx, 2.36, frontZ + 0.02);
    group.add(transomBar);

    // Swinging Glass Entrance Door Pivot
    const doorW = doorHalfWidth * 2 - 0.06;
    const doorH = 2.32;
    const doorPivot = new THREE.Group();
    doorPivot.position.set(doorLeftX + 0.03, 0, frontZ + 0.02);
    const doorLeaf = new THREE.Group();
    const dFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH, 0.07), blackFrameMat);
    dFrameL.position.set(0.03, doorH / 2, 0);
    doorLeaf.add(dFrameL);
    const dFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH, 0.07), blackFrameMat);
    dFrameR.position.set(doorW - 0.03, doorH / 2, 0);
    doorLeaf.add(dFrameR);
    const dFrameT = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.07, 0.07), blackFrameMat);
    dFrameT.position.set(doorW / 2, doorH - 0.035, 0);
    doorLeaf.add(dFrameT);
    const dFrameB = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.08, 0.07), blackFrameMat);
    dFrameB.position.set(doorW / 2, 0.04, 0);
    doorLeaf.add(dFrameB);
    const dGlass = new THREE.Mesh(new THREE.PlaneGeometry(doorW - 0.12, doorH - 0.14), neighborGlassMat);
    dGlass.position.set(doorW / 2, doorH / 2, 0);
    doorLeaf.add(dGlass);
    const dStripe = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.14, 0.07, 0.02), compAccentMat);
    dStripe.position.set(doorW / 2, 1.12, 0);
    doorLeaf.add(dStripe);
    const dHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.98, 8), neighborChromeMat);
    dHandle.position.set(doorW - 0.14, 1.12, 0.06);
    doorLeaf.add(dHandle);
    doorPivot.add(doorLeaf);
    tagInteractive(doorPivot, {
      id: `neighbor-door-${def.id}`,
      kind: 'neighbor-door',
      neighborId: def.id,
      label: `${def.nameEn} Entrance`,
    });
    group.add(doorPivot);
    neighborDoors.push({
      id: def.id,
      bx,
      frontZ,
      pivot: doorPivot,
      openAmount: 0,
    });

    // Illuminated Rooftop Competitor Brand Signboard visible from Highway
    const signTex = createPlazaRestaurantSignTexture(
      anisotropy,
      def.nameEn.toUpperCase(),
      `${def.subtitleEn.toUpperCase()} · ${def.nameAr}`,
      signBgHex,
      def.accentHex,
      signBorderHex
    );
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: 0xffffff,
      emissiveMap: signTex,
      emissiveIntensity: 0.95,
      roughness: 0.28,
    });
    const compFasciaSign = new THREE.Mesh(new THREE.BoxGeometry(bayWidth - 0.6, 1.75, 0.28), [
      blackFrameMat,
      blackFrameMat,
      blackFrameMat,
      blackFrameMat,
      signMat,
      blackFrameMat,
    ]);
    compFasciaSign.position.set(bx, 4.48, frontZ + 0.14);
    group.add(compFasciaSign);

    // Interior Back-Wall Illuminated Menu Board
    const menuTex = createNeighborMenuBoardTexture(
      anisotropy,
      def.nameEn,
      def.accentHex,
      def.items.map((it) => ({ name: it.nameEn, price: it.price }))
    );
    const menuMat = new THREE.MeshStandardMaterial({
      map: menuTex,
      emissive: 0xffffff,
      emissiveMap: menuTex,
      emissiveIntensity: 0.78,
      roughness: 0.28,
    });
    const menuBoard = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.95, 0.08), [
      blackFrameMat,
      blackFrameMat,
      blackFrameMat,
      blackFrameMat,
      menuMat,
      blackFrameMat,
    ]);
    menuBoard.position.set(bx, 2.25, backZ + 0.26);
    group.add(menuBoard);

    // Ordering Counter & Register (counterZ = 23.8)
    const counterGroup = new THREE.Group();
    counterGroup.position.set(bx, 0, counterZ);
    const counterBody = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.0, 0.96), compCounterMat);
    counterBody.position.set(0, 0.5, 0);
    counterGroup.add(counterBody);
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.56, 0.08, 1.12), neighborCounterTopMat);
    counterTop.position.set(0, 1.04, 0);
    counterGroup.add(counterTop);
    const counterLed = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.06, 0.04), compAccentMat);
    counterLed.position.set(0, 0.92, 0.5);
    counterGroup.add(counterLed);

    [-1.2, 1.2].forEach((px) => {
      const posScreen = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.06), blackFrameMat);
      posScreen.position.set(px, 1.32, 0.1);
      posScreen.rotation.x = -0.25;
      counterGroup.add(posScreen);
      const posGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), compAccentMat);
      posGlow.position.set(px, 1.32, 0.135);
      posGlow.rotation.x = -0.25;
      counterGroup.add(posGlow);
    });

    const backBar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.95, 0.8), neighborChromeMat);
    backBar.position.set(0, 0.48, -2.5);
    counterGroup.add(backBar);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.52, 0.96), neighborChromeMat);
    hood.position.set(0, 2.55, -2.45);
    counterGroup.add(hood);

    tagInteractive(counterGroup, {
      id: `neighbor-counter-${def.id}`,
      kind: 'neighbor-counter',
      neighborId: def.id,
      label: `${def.nameEn} Counter`,
    });
    group.add(counterGroup);

    // Friendly Crew Member behind counter (facing +Z highway)
    const staff = new THREE.Group();
    staff.position.set(bx, 0, counterZ - 1.1);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.66, 0.26), compCounterMat);
    torso.position.y = 1.18;
    staff.add(torso);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.04), compAccentMat);
    apron.position.set(0, 1.14, 0.14);
    staff.add(apron);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), neighborSkinMat);
    head.position.y = 1.68;
    staff.add(head);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.3), neighborHairMat);
    cap.position.set(0, 1.84, 0.02);
    staff.add(cap);
    group.add(staff);

    // 4 Cozy Interior Dining Tables
    buildInteriorDiningTable(bx - 3.2, frontZ - 3.0, glowColor);
    buildInteriorDiningTable(bx + 3.2, frontZ - 3.0, glowColor);
    buildInteriorDiningTable(bx - 3.2, frontZ - 6.1, glowColor);
    buildInteriorDiningTable(bx + 3.2, frontZ - 6.1, glowColor);

    // Outdoor Sidewalk Patio Sets
    buildSidewalkBistroSet(bx - 2.1, frontZ + 1.35, 0.12);
    buildSidewalkBistroSet(bx + 2.1, frontZ + 1.35, -0.12);
  };

  buildStandaloneCompetitorRestaurant(neighborById.get('albaik')!, '#1a0608', 'rgba(239,68,68,0.38)');
  buildStandaloneCompetitorRestaurant(neighborById.get('mcdonalds')!, '#1f0b05', 'rgba(250,204,21,0.38)');
  buildStandaloneCompetitorRestaurant(neighborById.get('kfc')!, '#180609', 'rgba(248,113,113,0.36)');
  buildStandaloneCompetitorRestaurant(neighborById.get('herfy')!, '#1b0d06', 'rgba(251,146,60,0.36)');
  buildStandaloneCompetitorRestaurant(neighborById.get('burger-king')!, '#1c1005', 'rgba(251,191,36,0.36)');
  buildStandaloneCompetitorRestaurant(neighborById.get('hardees')!, '#191406', 'rgba(250,204,21,0.36)');
  buildStandaloneCompetitorRestaurant(neighborById.get('kudu')!, '#141706', 'rgba(253,224,71,0.36)');

  // =========================================================================
  // WEST PARKING FLEET HUB + EAST OASIS PARK (Central Front Expanded into Parking Plaza)
  // =========================================================================
  const plazaPavers = createPlazaPaverTextures(anisotropy);
  const courtyardMat = new THREE.MeshStandardMaterial({
    map: plazaPavers.map,
    bumpMap: plazaPavers.bumpMap,
    bumpScale: 0.014,
    roughness: 0.55,
    metalness: 0.08,
  });
  const fountainGlowMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.05,
    roughness: 0.15,
    metalness: 0.1,
  });

  // WEST WING: ARBISH PARKING & DELIVERY FLEET HUB (X = -75..-59.5, Z = 8.2..45.5)
  const westParkingPad = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.12, 39.0), asphaltMat);
  westParkingPad.position.set(-67.5, -0.08, 26.5);
  westParkingPad.receiveShadow = true;
  group.add(westParkingPad);

  const stallLineMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
  for (let pz = 14; pz <= 42; pz += 4.2) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.12), stallLineMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(-70.8, -0.01, pz);
    group.add(line);
  }

  // Illuminated ARBISH PARKING & FLEET HUB Portal Gantry Arch (X = -65.5, Z = 13.5)
  [-61.5, -69.5].forEach((gx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), blackFrameMat);
    post.position.set(gx, 2.6, 13.5);
    group.add(post);
  });
  const gantrySignMat = new THREE.MeshStandardMaterial({
    map: createParkingGantryTexture(anisotropy),
    emissive: 0xffffff,
    emissiveMap: createParkingGantryTexture(anisotropy),
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const gantrySign = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.55, 0.38), [
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    gantrySignMat,
    gantrySignMat,
  ]);
  gantrySign.position.set(-65.5, 4.95, 13.5);
  group.add(gantrySign);

  // 2 Additional Arbish Delivery Mopeds/Bikes staged at the West Fleet Hub
  const hubBikeA = buildDeliveryScooter(-61.5, 10.6, anisotropy, 1);
  const hubBikeB = buildDeliveryScooter(-61.5, 12.2, anisotropy, 2);
  deliveryBikes.push(hubBikeA, hubBikeB);
  group.add(hubBikeA.group);
  group.add(hubBikeB.group);

  // EAST WING: NASEEM OASIS PERGOLA PARK & OUTDOOR PAVILION (X = +59.5..+75, Z = 8.2..45.5)
  const eastParkPad = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.14, 39.0), courtyardMat);
  eastParkPad.position.set(67.5, -0.07, 26.5);
  eastParkPad.receiveShadow = true;
  group.add(eastParkPad);

  const grassStripMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.9 });
  [16.0, 41.0].forEach((gz) => {
    const turf = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.08, 4.5), grassStripMat);
    turf.position.set(67.5, 0.04, gz);
    group.add(turf);
  });

  // Modern Timber & Steel Shaded Pergola Pavilion in East Oasis Park (X = 67.5, Z = 28.5)
  const pergolaGroup = new THREE.Group();
  pergolaGroup.position.set(67.5, 0, 28.5);
  [
    [-3.2, -5.0],
    [3.2, -5.0],
    [-3.2, 0.0],
    [3.2, 0.0],
    [-3.2, 5.0],
    [3.2, 5.0],
  ].forEach(([px, pz]) => {
    const pCol = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 0.24), blackFrameMat);
    pCol.position.set(px, 1.9, pz);
    pCol.castShadow = true;
    pergolaGroup.add(pCol);
  });
  const pergolaWoodMat = new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.65 });
  for (let rz = -5.2; rz <= 5.2; rz += 0.85) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.14, 0.12), pergolaWoodMat);
    beam.position.set(0, 3.85, rz);
    pergolaGroup.add(beam);
  }
  const pergolaGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d6,
    emissive: 0xffb74d,
    emissiveIntensity: 1.8,
  });
  [-2.8, 0, 2.8].forEach((lz) => {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), pergolaGlowMat);
    lamp.position.set(0, 3.55, lz);
    pergolaGroup.add(lamp);
  });
  group.add(pergolaGroup);
  buildSidewalkBistroSet(67.5, 25.6, 0.1);
  buildSidewalkBistroSet(67.5, 28.6, -0.1);
  buildSidewalkBistroSet(67.5, 31.6, 0.05);

  // -------------------------------------------------------------------------
  // GTA 6 NEXT-GEN VEHICLE FACTORY + ROLLS-ROYCE VIP COACHBUILT FLAGSHIP
  // -------------------------------------------------------------------------
  const sharedCarTireMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.86, metalness: 0.04 });
  const sharedCarCarbonMat = new THREE.MeshStandardMaterial({ color: 0x12141a, roughness: 0.42, metalness: 0.28 });
  const sharedCarChromeMat = new THREE.MeshStandardMaterial({
    color: 0xe8edf4,
    metalness: 0.95,
    roughness: 0.11,
    envMapIntensity: 1.7,
  });
  const sharedCarRotorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.86, roughness: 0.3 });
  const sharedCarCaliperRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.55, roughness: 0.28 });
  const sharedCarCaliperSlateMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.28 });
  const sharedCarRimDarkMat = new THREE.MeshStandardMaterial({
    color: 0xd4d9e2,
    metalness: 0.9,
    roughness: 0.18,
    envMapIntensity: 1.55,
  });
  const sharedCarDarkGlass = new THREE.MeshPhysicalMaterial({
    color: 0x09111e,
    roughness: 0.04,
    metalness: 0.88,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.85,
  });
  const sharedCarLensClearMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.05,
    metalness: 0.15,
    transparent: true,
    opacity: 0.45,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const sharedCarInteriorTubMat = new THREE.MeshStandardMaterial({ color: 0x07090d, roughness: 0.92 });
  const sharedCarDarkBoreMat = new THREE.MeshStandardMaterial({ color: 0x040507, roughness: 0.94, metalness: 0.05 });
  const sharedCarAmberSignalMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.4,
    roughness: 0.22,
  });
  const sharedCarReverseLedMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.75,
    roughness: 0.15,
  });
  const sharedCarMirrorGlassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    metalness: 0.96,
    roughness: 0.05,
    envMapIntensity: 1.9,
  });
  const sharedCarLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d26,
    roughness: 0.68,
    metalness: 0.06,
  });
  const sharedCarSeatAccentMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.52,
    metalness: 0.18,
  });
  const sharedCarDashGlowMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.05,
    roughness: 0.2,
  });
  const sharedCarContactShadowMat = new THREE.MeshBasicMaterial({
    map: createLightPoolTexture([0, 0, 0]),
    color: 0x000000,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });

  const rrHubcapTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0b101b';
    ctx.beginPath();
    ctx.arc(64, 64, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(64, 64, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(64, 64, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RR', 64, 66);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, anisotropy);
    tex.needsUpdate = true;
    return tex;
  })();
  const rrHubcapMat = new THREE.MeshStandardMaterial({
    map: rrHubcapTex,
    metalness: 0.45,
    roughness: 0.25,
  });

  const buildSpokedWheel = (
    radius: number,
    width: number,
    tireMat: THREE.Material,
    rimMat: THREE.Material,
    caliperMat?: THREE.Material,
    spokeCount = 5,
    sideSign = 1,
    withRrCenterCap = false
  ) => {
    const wGroup = new THREE.Group();
    const segs = isLightweight ? 14 : 24;
    // Outer wide tread cylinder + rounded sidewall shoulders
    const tread = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width * 0.82, segs),
      tireMat
    );
    tread.rotation.z = Math.PI / 2;
    tread.castShadow = true;
    wGroup.add(tread);

    const shoulderGeo = new THREE.TorusGeometry(radius - 0.048, 0.048, isLightweight ? 7 : 10, segs);
    shoulderGeo.rotateY(Math.PI / 2);
    const tireWall = new THREE.Mesh(shoulderGeo, tireMat);
    tireWall.scale.set(width / 0.11, 1, 1);
    wGroup.add(tireWall);

    // Metallic wheel barrel + outer lip + twin-spoke or turbine vanes
    const rimParts: THREE.BufferGeometry[] = [];
    const barrelR = radius - 0.088;
    const barrelGeo = new THREE.CylinderGeometry(barrelR, barrelR, width * 0.72, isLightweight ? 12 : 20, 1, true);
    barrelGeo.rotateZ(Math.PI / 2);
    rimParts.push(barrelGeo);

    const lipGeo = new THREE.TorusGeometry(barrelR - 0.008, 0.014, 7, isLightweight ? 14 : 22);
    lipGeo.rotateY(Math.PI / 2);
    lipGeo.translate(sideSign * width * 0.36, 0, 0);
    rimParts.push(lipGeo);

    const hubGeo = new THREE.CylinderGeometry(0.078, 0.078, width * 0.82, 14);
    hubGeo.rotateZ(Math.PI / 2);
    rimParts.push(hubGeo);

    const spokeLen = barrelR - 0.04;
    for (let s = 0; s < spokeCount; s++) {
      const ang = (s / spokeCount) * Math.PI * 2;
      const spokeGeo = new THREE.BoxGeometry(width * 0.16, spokeLen, 0.022);
      spokeGeo.rotateX(ang);
      spokeGeo.translate(
        sideSign * width * 0.25,
        Math.cos(ang) * (spokeLen * 0.5),
        Math.sin(ang) * (spokeLen * 0.5)
      );
      rimParts.push(spokeGeo);

      if (!isLightweight && spokeCount <= 7) {
        const ySpoke = new THREE.BoxGeometry(width * 0.14, spokeLen * 0.62, 0.016);
        ySpoke.rotateX(ang + 0.18);
        ySpoke.translate(
          sideSign * width * 0.25,
          Math.cos(ang + 0.1) * (spokeLen * 0.65),
          Math.sin(ang + 0.1) * (spokeLen * 0.65)
        );
        rimParts.push(ySpoke);
      }
    }

    const mergedRim = new THREE.Mesh(mergeGeoParts(rimParts), rimMat);
    wGroup.add(mergedRim);

    if (caliperMat) {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, 0.024, 16),
        sharedCarRotorMat
      );
      disc.rotation.z = Math.PI / 2;
      disc.position.x = sideSign * width * 0.06;
      wGroup.add(disc);
      const rotorHat = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.29, radius * 0.29, 0.032, 14),
        sharedCarCarbonMat
      );
      rotorHat.rotation.z = Math.PI / 2;
      rotorHat.position.x = sideSign * width * 0.065;
      wGroup.add(rotorHat);
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.13, 0.088), caliperMat);
      caliper.position.set(sideSign * width * 0.09, radius * 0.33, -0.055);
      wGroup.add(caliper);
    }

    // 5-Bolt Chrome Lug Pattern + Rim Valve Stem
    if (!isLightweight) {
      const lugParts: THREE.BufferGeometry[] = [];
      for (let l = 0; l < 5; l++) {
        const lAng = (l / 5) * Math.PI * 2 + 0.32;
        const lugGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.022, 6);
        lugGeo.rotateZ(Math.PI / 2);
        lugGeo.translate(
          sideSign * (width * 0.405),
          Math.cos(lAng) * 0.048,
          Math.sin(lAng) * 0.048
        );
        lugParts.push(lugGeo);
      }
      const valveGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.024, 6);
      valveGeo.rotateX(Math.PI / 2);
      valveGeo.translate(sideSign * (width * 0.34), barrelR - 0.026, 0);
      lugParts.push(valveGeo);
      wGroup.add(new THREE.Mesh(mergeGeoParts(lugParts), sharedCarChromeMat));
    }

    if (withRrCenterCap) {
      const capDisc = new THREE.Mesh(new THREE.CircleGeometry(0.068, 18), rrHubcapMat);
      capDisc.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
      capDisc.position.x = sideSign * (width * 0.415);
      wGroup.add(capDisc);
    } else {
      const capBezel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.048, 0.048, 0.014, 14),
        sharedCarCarbonMat
      );
      capBezel.rotation.z = Math.PI / 2;
      capBezel.position.x = sideSign * (width * 0.412);
      wGroup.add(capBezel);
      const capCenter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.026, 0.018, 12),
        sharedCarChromeMat
      );
      capCenter.rotation.z = Math.PI / 2;
      capCenter.position.x = sideSign * (width * 0.415);
      wGroup.add(capCenter);
    }

    return wGroup;
  };

  const beamConeTex = createLightBeamConeTexture();
  const warmLampPoolTex = createLightPoolTexture([255, 214, 148]);
  const streetLampBeamMat = new THREE.MeshBasicMaterial({
    color: 0xffdfa8,
    map: beamConeTex,
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const streetLampPoolMat = new THREE.MeshBasicMaterial({
    map: warmLampPoolTex,
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const carHeadPoolTex = createLightPoolTexture([235, 246, 255]);
  const carTailPoolTex = createLightPoolTexture([255, 42, 42]);
  const carHeadlightBeamMat = new THREE.MeshBasicMaterial({
    map: carHeadPoolTex,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const carTaillightPoolMat = new THREE.MeshBasicMaterial({
    map: carTailPoolTex,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.1 });

  const buildRoadCar = (
    x: number,
    z: number,
    rotY: number,
    bodyHex: number,
    isSuv: boolean,
    yLevel = -0.14,
    withHeadlightBeams = false,
    customConfig?: PlayerCarConfig
  ) => {
    const car = new THREE.Group();
    car.position.set(x, yLevel, z);
    car.rotation.y = rotY;

    const paintMat = new THREE.MeshPhysicalMaterial({
      color: customConfig ? customConfig.paintColor : bodyHex,
      roughness: 0.12,
      metalness: 0.56,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.75,
    });

    const glassMat = customConfig
      ? new THREE.MeshPhysicalMaterial({
          color: 0x050810,
          roughness: 0.05,
          metalness: 0.14,
          transparent: true,
          opacity: 0.88,
          clearcoat: 1.0,
          depthWrite: false,
        })
      : sharedCarDarkGlass;

    const customRimMat = customConfig
      ? new THREE.MeshStandardMaterial({
          color: 0x1a1d24,
          metalness: 0.88,
          roughness: 0.24,
          envMapIntensity: 1.4,
        })
      : sharedCarRimDarkMat;

    const customCalMat = customConfig
      ? new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.35, roughness: 0.35 })
      : isSuv
        ? sharedCarCaliperSlateMat
        : sharedCarCaliperRedMat;

    const customPlateMat = customConfig
      ? new THREE.MeshStandardMaterial({
          map: createCustomLicensePlateTexture(customConfig.plateText, anisotropy),
          roughness: 0.32,
          metalness: 0.12,
        })
      : plateMat;

    const wheelR = isSuv ? 0.37 : 0.34;
    const beltY = isSuv ? 0.96 : 0.82;
    const roofY = isSuv ? 1.56 : 1.3;
    const frontAxle = 1.38;
    const rearAxle = -1.36;
    const archR = wheelR + 0.065;

    // Sculpted side-profile chassis with genuine wheel-arch cutouts + tapered fastback/SUV roofline
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-2.14, 0.21);
    bodyShape.lineTo(rearAxle - archR, 0.21);
    bodyShape.lineTo(rearAxle - archR, 0.35);
    bodyShape.absarc(rearAxle, 0.35, archR, Math.PI, 0, true);
    bodyShape.lineTo(rearAxle + archR, 0.2);
    bodyShape.lineTo(frontAxle - archR, 0.2);
    bodyShape.lineTo(frontAxle - archR, 0.35);
    bodyShape.absarc(frontAxle, 0.35, archR, Math.PI, 0, true);
    bodyShape.lineTo(frontAxle + archR, 0.2);
    bodyShape.lineTo(2.16, 0.21);
    bodyShape.lineTo(2.24, 0.42);
    bodyShape.lineTo(2.18, 0.7);
    bodyShape.lineTo(1.94, beltY - 0.04);
    bodyShape.lineTo(0.88, beltY + 0.05);
    bodyShape.lineTo(0.32, roofY);
    bodyShape.lineTo(isSuv ? -1.48 : -0.96, roofY - 0.01);
    bodyShape.lineTo(isSuv ? -1.96 : -1.78, beltY + 0.05);
    bodyShape.lineTo(-2.19, beltY - 0.02);
    bodyShape.lineTo(-2.22, 0.44);
    bodyShape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.72,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    bodyGeo.translate(0, 0, -0.86);
    bodyGeo.rotateY(-Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, paintMat);
    body.castShadow = true;
    body.receiveShadow = true;
    car.add(body);

    // Sculpted central hood power dome + recessed underbody tub
    const innerTub = new THREE.Mesh(
      new THREE.BoxGeometry(1.26, 0.48, 3.95),
      sharedCarInteriorTubMat
    );
    innerTub.position.set(0, 0.48, 0);
    car.add(innerTub);

    const hoodDome = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.035, 1.15), paintMat);
    hoodDome.position.set(0, beltY + 0.01, 1.48);
    hoodDome.rotation.x = 0.085;
    car.add(hoodDome);

    // Sculpted Hood Heat-Extractor Vents + Base Windshield Wipers
    [-0.36, 0.36].forEach((vx) => {
      const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 0.28), sharedCarCarbonMat);
      hoodVent.position.set(vx, beltY + 0.025, 1.44);
      hoodVent.rotation.x = 0.095;
      car.add(hoodVent);
    });
    [-0.32, 0.26].forEach((wx) => {
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.014, 0.022), sharedCarCarbonMat);
      wiper.position.set(wx, beltY + 0.058, 0.91);
      wiper.rotation.set(0.08, 0.16, 0.08);
      car.add(wiper);
    });

    // Contact Shadow Grounding Plane for Player Hero Car
    if (customConfig) {
      const contactShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(2.4, 5.15),
        sharedCarContactShadowMat
      );
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.set(0, 0.01, 0);
      car.add(contactShadow);
    }

    // Dark tinted wrap-around glasshouse + panoramic sunroof panel + Full Cabin Interior for Player Car
    const glassShape = new THREE.Shape();
    glassShape.moveTo(0.87, beltY + 0.04);
    glassShape.lineTo(0.35, roofY - 0.04);
    glassShape.lineTo(isSuv ? -1.44 : -0.95, roofY - 0.05);
    glassShape.lineTo(isSuv ? -1.9 : -1.73, beltY + 0.05);
    glassShape.closePath();
    const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
      depth: 1.62,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    glassGeo.translate(0, 0, -0.81);
    glassGeo.rotateY(-Math.PI / 2);
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    if (customConfig) glassMesh.renderOrder = 2;
    car.add(glassMesh);

    const sunroof = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.02, isSuv ? 1.25 : 0.85),
      glassMat
    );
    sunroof.position.set(0, roofY + 0.028, -0.35);
    if (customConfig) sunroof.renderOrder = 2;
    car.add(sunroof);

    const sunroofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 0.014, isSuv ? 1.29 : 0.89),
      sharedCarCarbonMat
    );
    sunroofTrim.position.set(0, roofY + 0.02, -0.35);
    car.add(sunroofTrim);

    if (customConfig) {
      const cabin = new THREE.Group();
      const seatParts: THREE.BufferGeometry[] = [];
      const accentParts: THREE.BufferGeometry[] = [];
      const floorY = beltY - 0.24;

      // 2 Front Contoured Bucket Seats
      [-0.36, 0.36].forEach((sx) => {
        const base = new THREE.BoxGeometry(0.44, 0.1, 0.46);
        base.translate(sx, floorY + 0.06, 0.06);
        seatParts.push(base);

        const back = new THREE.BoxGeometry(0.42, 0.44, 0.1);
        back.rotateX(-0.22);
        back.translate(sx, floorY + 0.28, -0.14);
        seatParts.push(back);

        const head = new THREE.BoxGeometry(0.22, 0.14, 0.08);
        head.rotateX(-0.12);
        head.translate(sx, floorY + 0.54, -0.18);
        seatParts.push(head);

        const bolster = new THREE.BoxGeometry(0.45, 0.08, 0.09);
        bolster.translate(sx, floorY + 0.43, -0.12);
        accentParts.push(bolster);
      });

      // Rear Bench Seat
      const rearCushion = new THREE.BoxGeometry(1.24, 0.11, 0.44);
      rearCushion.translate(0, floorY + 0.07, -0.68);
      seatParts.push(rearCushion);
      const rearBack = new THREE.BoxGeometry(1.24, 0.38, 0.11);
      rearBack.rotateX(-0.18);
      rearBack.translate(0, floorY + 0.27, -0.88);
      seatParts.push(rearBack);

      // Sculpted Dashboard + Center Armrest Console
      const dash = new THREE.BoxGeometry(1.42, 0.2, 0.32);
      dash.translate(0, beltY - 0.04, 0.62);
      seatParts.push(dash);
      const consoleTunnel = new THREE.BoxGeometry(0.22, 0.18, 0.92);
      consoleTunnel.translate(0, floorY + 0.11, 0.15);
      seatParts.push(consoleTunnel);

      cabin.add(new THREE.Mesh(mergeGeoParts(seatParts), sharedCarLeatherMat));
      cabin.add(new THREE.Mesh(mergeGeoParts(accentParts), sharedCarSeatAccentMat));

      // Glowing Digital Gauge Cluster + Center Infotainment Display
      const gaugeScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.085, 0.02),
        sharedCarDashGlowMat
      );
      gaugeScreen.position.set(-0.36, beltY + 0.01, 0.465);
      gaugeScreen.rotation.x = -0.18;
      cabin.add(gaugeScreen);

      const centerScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.11, 0.022),
        sharedCarDashGlowMat
      );
      centerScreen.position.set(0, beltY + 0.03, 0.52);
      centerScreen.rotation.x = -0.15;
      cabin.add(centerScreen);

      // Chrome Gear Shifter + Steering Wheel + Interior Rearview Mirror
      const shifter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.012, 0.1, 8),
        sharedCarChromeMat
      );
      shifter.position.set(0, floorY + 0.24, 0.32);
      shifter.rotation.x = 0.15;
      cabin.add(shifter);

      const steeringGroup = new THREE.Group();
      steeringGroup.position.set(-0.36, beltY + 0.015, 0.37);
      steeringGroup.rotation.x = 0.42;
      const wheelRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.135, 0.018, 8, 18),
        sharedCarCarbonMat
      );
      steeringGroup.add(wheelRim);
      const wheelHub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, 0.025, 10),
        sharedCarChromeMat
      );
      wheelHub.rotation.x = Math.PI / 2;
      steeringGroup.add(wheelHub);
      const spokeBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.022, 0.014),
        sharedCarChromeMat
      );
      steeringGroup.add(spokeBar);
      cabin.add(steeringGroup);

      const innerMirror = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.052, 0.028),
        sharedCarCarbonMat
      );
      innerMirror.position.set(0, roofY - 0.13, 0.44);
      cabin.add(innerMirror);

      car.add(cabin);
    }

    // Gloss-Black B & C Window Pillars + Side Beltline & Rocker Skirts + Mirrors + Handles + Fender Vents
    [-0.91, 0.91].forEach((sx) => {
      const sSign = Math.sign(sx);
      const bPillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, roofY - beltY - 0.05, 0.09),
        sharedCarCarbonMat
      );
      bPillar.position.set(sx * 0.93, (roofY + beltY) * 0.5, -0.14);
      car.add(bPillar);

      // Rear Quarter C-Pillar Divider + Chrome Window Beltline Sill Trim
      const cPillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.028, roofY - beltY - 0.07, 0.075),
        sharedCarCarbonMat
      );
      cPillar.position.set(sx * 0.92, (roofY + beltY) * 0.5, isSuv ? -1.16 : -0.96);
      cPillar.rotation.x = isSuv ? -0.18 : -0.52;
      car.add(cPillar);

      const windowSillChrome = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, 0.022, isSuv ? 2.55 : 2.38),
        sharedCarChromeMat
      );
      windowSillChrome.position.set(sx * 0.94, beltY + 0.038, -0.35);
      car.add(windowSillChrome);

      const sideSkirt = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.065, 1.85),
        sharedCarCarbonMat
      );
      sideSkirt.position.set(sx * 0.98, 0.21, 0.01);
      car.add(sideSkirt);

      // Aero Side-Skirt Rear Winglet + Lower Door Crease Accent
      const skirtFin = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.095, 0.18),
        sharedCarCarbonMat
      );
      skirtFin.position.set(sx * 1.0, 0.255, -0.84);
      car.add(skirtFin);

      const doorCrease = new THREE.Mesh(
        new THREE.BoxGeometry(0.018, 0.018, 1.65),
        sharedCarCarbonMat
      );
      doorCrease.position.set(sx + sSign * 0.008, 0.42, -0.02);
      car.add(doorCrease);

      // Front Fender Side Gill Vent + Chrome Spear
      const fenderVent = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, 0.14, 0.11),
        sharedCarCarbonMat
      );
      fenderVent.position.set(sx + sSign * 0.01, beltY - 0.16, 0.9);
      car.add(fenderVent);
      const fenderSpear = new THREE.Mesh(
        new THREE.BoxGeometry(0.028, 0.016, 0.22),
        sharedCarChromeMat
      );
      fenderSpear.position.set(sx + sSign * 0.014, beltY - 0.13, 0.84);
      car.add(fenderSpear);

      // Door handles (front + rear)
      [-0.48, 0.34].forEach((hz) => {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.17), sharedCarChromeMat);
        handle.position.set(sx + sSign * 0.025, beltY - 0.09, hz);
        car.add(handle);
      });

      // Aerodynamic Side Wing Mirror with Glass Face + Amber Turn-Signal Strip
      const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.05), sharedCarCarbonMat);
      mirrorArm.position.set(sx + sSign * 0.05, beltY + 0.05, 0.72);
      car.add(mirrorArm);
      const mirrorShell = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.078, 0.1), paintMat);
      mirrorShell.position.set(sx + sSign * 0.11, beltY + 0.075, 0.72);
      car.add(mirrorShell);
      const mirrorGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.115, 0.056, 0.012),
        sharedCarMirrorGlassMat
      );
      mirrorGlass.position.set(sx + sSign * 0.11, beltY + 0.075, 0.668);
      car.add(mirrorGlass);
      const mirrorSignal = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.016, 0.014),
        sharedCarAmberSignalMat
      );
      mirrorSignal.position.set(sx + sSign * 0.115, beltY + 0.075, 0.773);
      car.add(mirrorSignal);

      // Wheel Arch Trim Flares (for SUV ruggedness & sleek shadow recess)
      [frontAxle, rearAxle].forEach((az) => {
        const archFlare = new THREE.Mesh(
          new THREE.TorusGeometry(archR + 0.008, 0.024, 6, 14, Math.PI),
          sharedCarCarbonMat
        );
        archFlare.rotation.y = Math.PI / 2;
        archFlare.position.set(sx * 0.985, 0.35, az);
        car.add(archFlare);
      });
    });

    // Driver-Side Flush Fuel Filler Cap
    const fuelCap = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.11, 0.13), sharedCarCarbonMat);
    fuelCap.position.set(-0.922, beltY - 0.08, -1.36);
    car.add(fuelCap);

    // Shark-fin Roof Antenna + Subtle Spoiler
    const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.1, 4), sharedCarCarbonMat);
    sharkFin.rotation.x = -0.45;
    sharkFin.position.set(0, roofY + 0.06, isSuv ? -1.25 : -0.82);
    car.add(sharkFin);

    const rearLip = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.035, 0.12), sharedCarCarbonMat);
    rearLip.position.set(0, isSuv ? roofY + 0.01 : beltY + 0.03, isSuv ? -1.65 : -2.12);
    car.add(rearLip);

    // Optional GT Rear Wing & Neon Underglow for Custom Player Car
    let gtWingGroup: THREE.Group | null = null;
    let underglowGroup: THREE.Group | null = null;
    let underglowMat: THREE.MeshBasicMaterial | null = null;
    let underglowPoolMat: THREE.MeshBasicMaterial | null = null;
    if (customConfig) {
      gtWingGroup = new THREE.Group();
      const wingY = isSuv ? roofY + 0.18 : beltY + 0.24;
      const wingZ = isSuv ? -1.68 : -2.06;
      const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.032, 0.22), sharedCarCarbonMat);
      wingBlade.position.set(0, wingY, wingZ);
      wingBlade.rotation.x = 0.08;
      gtWingGroup.add(wingBlade);
      [-0.78, 0.78].forEach((ex) => {
        const endPlate = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.13, 0.26), paintMat);
        endPlate.position.set(ex, wingY, wingZ);
        gtWingGroup!.add(endPlate);
      });
      [-0.42, 0.42].forEach((sx) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.19, 0.08), sharedCarCarbonMat);
        strut.position.set(sx, wingY - 0.1, wingZ + 0.02);
        strut.rotation.x = -0.18;
        gtWingGroup!.add(strut);
      });
      gtWingGroup.visible = customConfig.spoiler === 'gt-wing';
      car.add(gtWingGroup);

      underglowGroup = new THREE.Group();
      underglowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      [-0.86, 0.86].forEach((ux) => {
        const neonBar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 2.35), underglowMat!);
        neonBar.position.set(ux, 0.18, 0);
        underglowGroup!.add(neonBar);
      });
      underglowPoolMat = new THREE.MeshBasicMaterial({
        map: createLightPoolTexture([255, 255, 255]),
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const underPool = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.2), underglowPoolMat);
      underPool.rotation.x = -Math.PI / 2;
      underPool.position.set(0, 0.028, 0);
      underglowGroup.add(underPool);
      underglowGroup.visible = customConfig.underglowColor !== 'off';
      car.add(underglowGroup);
    }

    if (isSuv) {
      // Twin SUV Roof Rails + Crossbars + Rugged Side Running Boards
      [-0.64, 0.64].forEach((rx) => {
        const roofRail = new THREE.Mesh(
          new THREE.BoxGeometry(0.05, 0.05, 1.66),
          sharedCarChromeMat
        );
        roofRail.position.set(rx, roofY + 0.045, -0.56);
        car.add(roofRail);

        const stepBoard = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.045, 1.78),
          sharedCarChromeMat
        );
        stepBoard.position.set(Math.sign(rx) * 0.99, 0.22, 0.0);
        car.add(stepBoard);
      });
    }

    // Aggressive GTA 6 Front Honeycomb Grille + Slats + Front Emblem + Carbon Aero Splitter + Canards
    const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.29, 0.06), sharedCarCarbonMat);
    grilleFrame.position.set(0, 0.5, 2.21);
    car.add(grilleFrame);
    const grilleChromeSurround = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.32, 0.035),
      sharedCarChromeMat
    );
    grilleChromeSurround.position.set(0, 0.5, 2.198);
    car.add(grilleChromeSurround);

    const slatParts: THREE.BufferGeometry[] = [];
    [-0.08, 0.0, 0.08].forEach((sy) => {
      const hSlat = new THREE.BoxGeometry(1.08, 0.018, 0.072);
      hSlat.translate(0, 0.5 + sy, 2.214);
      slatParts.push(hSlat);
    });
    [-0.32, 0, 0.32].forEach((vx) => {
      const vSlat = new THREE.BoxGeometry(0.022, 0.24, 0.07);
      vSlat.translate(vx, 0.5, 2.212);
      slatParts.push(vSlat);
    });
    car.add(new THREE.Mesh(mergeGeoParts(slatParts), sharedCarChromeMat));

    // Sculpted Front Emblem Badge
    const frontEmblemBezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.022, 12),
      sharedCarChromeMat
    );
    frontEmblemBezel.rotation.x = Math.PI / 2;
    frontEmblemBezel.position.set(0, 0.58, 2.24);
    car.add(frontEmblemBezel);
    const frontEmblemCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.026, 12),
      sharedCarDarkBoreMat
    );
    frontEmblemCore.rotation.x = Math.PI / 2;
    frontEmblemCore.position.set(0, 0.58, 2.242);
    car.add(frontEmblemCore);

    const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.045, 0.14), sharedCarCarbonMat);
    splitter.position.set(0, 0.21, 2.22);
    car.add(splitter);

    const fogLampMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xe0f2fe,
      emissiveIntensity: 1.35,
    });
    [-0.72, 0.72].forEach((ix) => {
      const sSign = Math.sign(ix);
      const sideIntake = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.05), sharedCarCarbonMat);
      sideIntake.position.set(ix, 0.42, 2.21);
      car.add(sideIntake);

      const fogBlade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.026, 0.058), fogLampMat);
      fogBlade.position.set(ix, 0.42, 2.215);
      car.add(fogBlade);

      const canardFin = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.085, 0.14), sharedCarCarbonMat);
      canardFin.position.set(sSign * 0.93, 0.245, 2.2);
      car.add(canardFin);
    });

    const frontPlateFrame = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.125, 0.024), sharedCarCarbonMat);
    frontPlateFrame.position.set(0, 0.36, 2.232);
    car.add(frontPlateFrame);
    const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.03), customPlateMat);
    frontPlate.position.set(0, 0.36, 2.24);
    car.add(frontPlate);

    const rearPlateFrame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.135, 0.024), sharedCarCarbonMat);
    rearPlateFrame.position.set(0, 0.5, -2.222);
    car.add(rearPlateFrame);
    const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.03), customPlateMat);
    rearPlate.position.set(0, 0.5, -2.23);
    car.add(rearPlate);

    // Rear Trunk Emblem Badge
    const rearEmblem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.02, 12),
      sharedCarChromeMat
    );
    rearEmblem.rotation.x = Math.PI / 2;
    rearEmblem.position.set(0, beltY - 0.02, -2.222);
    car.add(rearEmblem);

    // Rear Diffuser + 4 Vertical Aero Strakes + Hollow Quad/Dual Exhaust Tips
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.11, 0.08), sharedCarCarbonMat);
    diffuser.position.set(0, 0.25, -2.21);
    car.add(diffuser);
    const finParts: THREE.BufferGeometry[] = [];
    [-0.36, -0.13, 0.13, 0.36].forEach((fx) => {
      const fin = new THREE.BoxGeometry(0.022, 0.12, 0.12);
      fin.translate(fx, 0.24, -2.22);
      finParts.push(fin);
    });
    car.add(new THREE.Mesh(mergeGeoParts(finParts), sharedCarCarbonMat));

    const exhaustXOffsets = customConfig ? [-0.64, -0.52, 0.52, 0.64] : [-0.58, 0.58];
    const exhaustRadius = customConfig ? 0.04 : 0.048;
    exhaustXOffsets.forEach((ex) => {
      const exhaust = new THREE.Mesh(
        new THREE.CylinderGeometry(exhaustRadius, exhaustRadius, 0.12, 12),
        sharedCarChromeMat
      );
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(ex, 0.25, -2.23);
      car.add(exhaust);

      const exhaustBore = new THREE.Mesh(
        new THREE.CylinderGeometry(exhaustRadius * 0.74, exhaustRadius * 0.74, 0.02, 10),
        sharedCarDarkBoreMat
      );
      exhaustBore.rotation.x = Math.PI / 2;
      exhaustBore.position.set(ex, 0.25, -2.285);
      car.add(exhaustBore);
    });

    // 4x Multi-spoke Alloy Wheels with Brake Rotors & Calipers
    const wheels: THREE.Object3D[] = [];
    const calMat = customCalMat;
    [
      [-0.87, frontAxle, -1],
      [0.87, frontAxle, 1],
      [-0.87, rearAxle, -1],
      [0.87, rearAxle, 1],
    ].forEach(([wx, wz, sSign]) => {
      const wheel = buildSpokedWheel(
        wheelR,
        0.22,
        sharedCarTireMat,
        customRimMat,
        calMat,
        isSuv ? 6 : 5,
        sSign
      );
      wheel.position.set(wx, wheelR, wz);
      car.add(wheel);
      wheels.push(wheel);
    });

    // Multi-Element LED Projector Headlights + Full-Width OLED Taillight Bar + 3rd Brake Light
    const ledProjMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xe0f2fe,
      emissiveIntensity: 1.85,
    });
    const brakeMat = new THREE.MeshStandardMaterial({
      color: 0xff1e1e,
      emissive: 0xef4444,
      emissiveIntensity: 1.5,
    });
    const hazardMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.0,
    });

    const rearBar = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.036, 0.045), brakeMat);
    rearBar.position.set(0, beltY - 0.09, -2.22);
    car.add(rearBar);

    const thirdBrake = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.022, 0.036), brakeMat);
    thirdBrake.position.set(0, isSuv ? roofY - 0.015 : roofY - 0.045, isSuv ? -1.48 : -1.03);
    car.add(thirdBrake);

    [-0.68, 0.68].forEach((lx) => {
      const sSign = Math.sign(lx);
      const headBucket = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.06), sharedCarCarbonMat);
      headBucket.position.set(lx, 0.67, 2.19);
      car.add(headBucket);

      const drlBlade = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.026, 0.072), ledProjMat);
      drlBlade.position.set(lx, 0.71, 2.205);
      car.add(drlBlade);

      [-0.08, 0.08].forEach((px) => {
        const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.04, 10), ledProjMat);
        proj.rotation.x = Math.PI / 2;
        proj.position.set(lx + px, 0.66, 2.205);
        car.add(proj);

        const shroud = new THREE.Mesh(
          new THREE.TorusGeometry(0.031, 0.0045, 6, 12),
          sharedCarChromeMat
        );
        shroud.position.set(lx + px, 0.66, 2.222);
        car.add(shroud);
      });

      const cornerAmber = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.075, 0.045),
        sharedCarAmberSignalMat
      );
      cornerAmber.position.set(lx + sSign * 0.16, 0.67, 2.195);
      car.add(cornerAmber);

      const lensCover = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.12, 0.02), sharedCarLensClearMat);
      lensCover.position.set(lx, 0.67, 2.228);
      car.add(lensCover);

      const tailCluster = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.095, 0.055), brakeMat);
      tailCluster.position.set(lx, beltY - 0.09, -2.218);
      car.add(tailCluster);

      const reverseBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.022, 0.058),
        sharedCarReverseLedMat
      );
      reverseBar.position.set(lx - sSign * 0.06, beltY - 0.12, -2.222);
      car.add(reverseBar);

      const rearReflector = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.028, 0.03), brakeMat);
      rearReflector.position.set(lx * 1.12, 0.31, -2.215);
      car.add(rearReflector);

      const blinkerFront = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.06), hazardMat);
      blinkerFront.position.set(lx * 1.18, 0.62, 2.21);
      car.add(blinkerFront);

      const blinkerRear = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 0.06), hazardMat);
      blinkerRear.position.set(lx * 1.16, beltY - 0.14, -2.222);
      car.add(blinkerRear);
    });

    let headPool: THREE.Mesh | null = null;
    let tailPool: THREE.Mesh | null = null;
    if (withHeadlightBeams) {
      headPool = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 6.8), carHeadlightBeamMat);
      headPool.rotation.x = -Math.PI / 2;
      headPool.position.set(0, 0.04, 5.4);
      car.add(headPool);

      tailPool = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), carTaillightPoolMat);
      tailPool.rotation.x = -Math.PI / 2;
      tailPool.position.set(0, 0.04, -3.45);
      car.add(tailPool);
    }

    let currentPlateApplied = customConfig ? customConfig.plateText : '';
    const updateAppearance = (cfg: PlayerCarConfig) => {
      paintMat.color.setHex(cfg.paintColor);
      if (cfg.paintFinish === 'matte') {
        paintMat.roughness = 0.56;
        paintMat.metalness = 0.22;
        paintMat.clearcoat = 0.1;
        paintMat.clearcoatRoughness = 0.55;
        paintMat.envMapIntensity = 0.85;
      } else if (cfg.paintFinish === 'chrome') {
        paintMat.roughness = 0.06;
        paintMat.metalness = 0.96;
        paintMat.clearcoat = 1.0;
        paintMat.clearcoatRoughness = 0.04;
        paintMat.envMapIntensity = 2.2;
      } else {
        paintMat.roughness = 0.12;
        paintMat.metalness = 0.56;
        paintMat.clearcoat = 1.0;
        paintMat.clearcoatRoughness = 0.05;
        paintMat.envMapIntensity = 1.75;
      }
      paintMat.needsUpdate = true;

      if (customConfig) {
        if (cfg.rimFinish === 'silver') {
          customRimMat.color.setHex(0xd4dbe5);
          customRimMat.metalness = 0.86;
          customRimMat.roughness = 0.2;
        } else if (cfg.rimFinish === 'gold') {
          customRimMat.color.setHex(0xd99b26);
          customRimMat.metalness = 0.9;
          customRimMat.roughness = 0.18;
        } else if (cfg.rimFinish === 'chrome') {
          customRimMat.color.setHex(0xf8fafc);
          customRimMat.metalness = 0.97;
          customRimMat.roughness = 0.08;
        } else {
          customRimMat.color.setHex(0x1a1d24);
          customRimMat.metalness = 0.88;
          customRimMat.roughness = 0.24;
        }
        customRimMat.needsUpdate = true;

        customCalMat.color.setHex(CAR_CALIPER_HEX[cfg.caliperColor] ?? 0x64748b);
        customCalMat.needsUpdate = true;

        if (cfg.tintLevel === 'light') {
          glassMat.color.setHex(0x1e293b);
          glassMat.opacity = 0.62;
        } else if (cfg.tintLevel === 'limo') {
          glassMat.color.setHex(0x020408);
          glassMat.opacity = 0.97;
        } else {
          glassMat.color.setHex(0x050810);
          glassMat.opacity = 0.88;
        }
        glassMat.needsUpdate = true;

        rearLip.visible = cfg.spoiler === 'lip';
        if (gtWingGroup) gtWingGroup.visible = cfg.spoiler === 'gt-wing';

        if (underglowGroup && underglowMat && underglowPoolMat) {
          const glowOn = cfg.underglowColor !== 'off';
          underglowGroup.visible = glowOn;
          if (glowOn) {
            const hex = CAR_UNDERGLOW_HEX[cfg.underglowColor] ?? 0x38bdf8;
            underglowMat.color.setHex(hex);
            underglowPoolMat.color.setHex(hex);
          }
        }

        if (cfg.plateText !== currentPlateApplied) {
          currentPlateApplied = cfg.plateText;
          const prevMap = customPlateMat.map;
          customPlateMat.map = createCustomLicensePlateTexture(cfg.plateText, anisotropy);
          customPlateMat.needsUpdate = true;
          prevMap?.dispose();
        }
      }
    };

    if (customConfig) {
      updateAppearance(customConfig);
    }

    group.add(car);
    return { group: car, wheels, brakeMat, hazardMat, headPool, tailPool, updateAppearance };
  };

  // Flagship Coachbuilt Rolls-Royce Phantom / Ghost Series VIP Saloon
  const buildVipLuxuryCar = (x: number, z: number, rotY: number, yLevel = -0.14) => {
    const car = new THREE.Group();
    car.position.set(x, yLevel, z);
    car.rotation.y = rotY;

    const rrBlackDiamond = new THREE.MeshPhysicalMaterial({
      color: 0x070a12,
      roughness: 0.09,
      metalness: 0.62,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.85,
    });
    const rrSatinSilver = new THREE.MeshPhysicalMaterial({
      color: 0xd4dbe5,
      roughness: 0.16,
      metalness: 0.86,
      clearcoat: 0.94,
      clearcoatRoughness: 0.07,
      envMapIntensity: 1.7,
    });
    const rrChrome = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.97,
      roughness: 0.08,
      envMapIntensity: 1.9,
    });
    const rrGoldSpirit = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.92,
      roughness: 0.15,
      envMapIntensity: 1.65,
    });
    const rrLimoGlass = new THREE.MeshPhysicalMaterial({
      color: 0x04070f,
      roughness: 0.04,
      metalness: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.85,
    });
    const rrGoldCaliper = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.72,
      roughness: 0.24,
    });

    // Iconic Tall, Proud Rolls-Royce Coachwork Silhouette (5.48m length, formal C-pillar, flat nose)
    const rrBodyShape = new THREE.Shape();
    rrBodyShape.moveTo(-2.58, 0.24);
    rrBodyShape.lineTo(-2.12, 0.24);
    rrBodyShape.lineTo(-2.12, 0.38);
    rrBodyShape.absarc(-1.66, 0.38, 0.44, Math.PI, 0, true);
    rrBodyShape.lineTo(-1.22, 0.22);
    rrBodyShape.lineTo(1.26, 0.22);
    rrBodyShape.lineTo(1.26, 0.38);
    rrBodyShape.absarc(1.72, 0.38, 0.44, Math.PI, 0, true);
    rrBodyShape.lineTo(2.16, 0.22);
    rrBodyShape.lineTo(2.6, 0.22);
    rrBodyShape.lineTo(2.67, 0.44);
    rrBodyShape.lineTo(2.65, 0.91); // Tall upright proud Rolls-Royce nose
    rrBodyShape.lineTo(1.06, 0.97); // Long authoritative level bonnet
    rrBodyShape.lineTo(0.46, 1.51); // Steep formal windshield
    rrBodyShape.lineTo(-1.28, 1.5); // Long horizontal formal roofline
    rrBodyShape.lineTo(-1.98, 1.0); // Thick sweeping formal C-pillar into rear deck
    rrBodyShape.lineTo(-2.6, 0.92);
    rrBodyShape.lineTo(-2.67, 0.84);
    rrBodyShape.lineTo(-2.66, 0.46);
    rrBodyShape.closePath();

    const mainBodyGeo = new THREE.ExtrudeGeometry(rrBodyShape, {
      depth: 1.84,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.04,
      bevelSegments: 4,
    });
    mainBodyGeo.translate(0, 0, -0.92);
    mainBodyGeo.rotateY(-Math.PI / 2);
    const mainBody = new THREE.Mesh(mainBodyGeo, rrBlackDiamond);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    car.add(mainBody);

    // Two-Tone Satin Silver Upper Bonnet, Pillars & Roofline (Bespoke Phantom Series contrast)
    const upperTwoToneShape = new THREE.Shape();
    upperTwoToneShape.moveTo(2.62, 0.92);
    upperTwoToneShape.lineTo(1.06, 0.98);
    upperTwoToneShape.lineTo(0.46, 1.52);
    upperTwoToneShape.lineTo(-1.28, 1.51);
    upperTwoToneShape.lineTo(-1.98, 1.01);
    upperTwoToneShape.lineTo(-2.58, 0.93);
    upperTwoToneShape.lineTo(-2.58, 0.88);
    upperTwoToneShape.lineTo(-1.98, 0.96);
    upperTwoToneShape.lineTo(-1.28, 1.46);
    upperTwoToneShape.lineTo(0.46, 1.47);
    upperTwoToneShape.lineTo(1.06, 0.94);
    upperTwoToneShape.lineTo(2.62, 0.88);
    upperTwoToneShape.closePath();
    const upperTwoToneGeo = new THREE.ExtrudeGeometry(upperTwoToneShape, {
      depth: 1.58,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    upperTwoToneGeo.translate(0, 0, -0.79);
    upperTwoToneGeo.rotateY(-Math.PI / 2);
    car.add(new THREE.Mesh(upperTwoToneGeo, rrSatinSilver));

    // Recessed Dark Underbody Chassis Tub
    const innerTub = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.52, 4.65), sharedCarInteriorTubMat);
    innerTub.position.set(0, 0.52, 0);
    car.add(innerTub);

    // Formal Privacy Limousine Greenhouse + Wide Signature C-Pillar Privacy Wing
    const rrGlassShape = new THREE.Shape();
    rrGlassShape.moveTo(1.02, 0.98);
    rrGlassShape.lineTo(0.47, 1.46);
    rrGlassShape.lineTo(-1.14, 1.45);
    rrGlassShape.lineTo(-1.58, 1.0);
    rrGlassShape.closePath();
    const rrGlassGeo = new THREE.ExtrudeGeometry(rrGlassShape, {
      depth: 1.72,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    rrGlassGeo.translate(0, 0, -0.86);
    rrGlassGeo.rotateY(-Math.PI / 2);
    car.add(new THREE.Mesh(rrGlassGeo, rrLimoGlass));

    // Brushed Chrome Window Surround, Coach-Door Center-Meeting Handles, & Hand-Painted Gold Coachline
    [-0.99, 0.99].forEach((sx) => {
      const sSign = Math.sign(sx);
      // Chrome upper & lower window sill trim
      const beltChrome = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.032, 3.05), rrChrome);
      beltChrome.position.set(sx, 0.95, -0.2);
      car.add(beltChrome);

      const roofChromeArch = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.028, 1.85), rrChrome);
      roofChromeArch.position.set(sx * 0.91, 1.48, -0.35);
      car.add(roofChromeArch);

      // Thick B-pillar gloss trim between front & rear coach doors
      const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.48, 0.1), rrChrome);
      bPillar.position.set(sx * 0.93, 1.22, -0.06);
      car.add(bPillar);

      // Hand-Painted Signature Gold Coachline Pinstripe along full shoulder
      const coachLine = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.014, 3.85), rrGoldSpirit);
      coachLine.position.set(sx + sSign * 0.005, 0.88, 0.02);
      car.add(coachLine);

      // Chrome Lower Rocker Trim
      const rockerChrome = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 2.35), rrChrome);
      rockerChrome.position.set(sx, 0.24, 0.02);
      car.add(rockerChrome);

      // Signature Coach (Suicide) Door Handles clustered right by B-pillar seam!
      [0.06, -0.18].forEach((hz) => {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.03, 0.17), rrChrome);
        handle.position.set(sx + sSign * 0.016, 0.82, hz);
        car.add(handle);
      });

      // Chrome Wing Mirrors
      const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.038, 0.06), rrBlackDiamond);
      mirrorArm.position.set(sx + sSign * 0.07, 1.0, 0.86);
      car.add(mirrorArm);
      const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.11), rrChrome);
      mirrorCap.position.set(sx + sSign * 0.14, 1.02, 0.86);
      car.add(mirrorCap);
    });

    // -------------------------------------------------------------------------
    // ICONIC TALL STAINLESS PANTHEON GRILLE + ILLUMINATED RADIATOR CAVITY
    // -------------------------------------------------------------------------
    const pantheonFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 0.09), rrChrome);
    pantheonFrame.position.set(0, 0.63, 2.66);
    car.add(pantheonFrame);
    const pantheonPediment = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.055, 0.11), rrChrome);
    pantheonPediment.position.set(0, 0.915, 2.66);
    car.add(pantheonPediment);
    const pantheonRecess = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.47, 0.095),
      new THREE.MeshStandardMaterial({
        color: 0x05070c,
        emissive: 0xe2e8f0,
        emissiveIntensity: 0.22,
        roughness: 0.3,
      })
    );
    pantheonRecess.position.set(0, 0.63, 2.665);
    car.add(pantheonRecess);
    for (let gx = -0.36; gx <= 0.36; gx += 0.06) {
      const vane = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.46, 0.105), rrChrome);
      vane.position.set(gx, 0.63, 2.67);
      car.add(vane);
    }
    const lowerGrilleMesh = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.11, 0.06), sharedCarCarbonMat);
    lowerGrilleMesh.position.set(0, 0.29, 2.66);
    car.add(lowerGrilleMesh);
    const frontChromeLip = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.036, 0.12), rrChrome);
    frontChromeLip.position.set(0, 0.23, 2.65);
    car.add(frontChromeLip);

    // Sculpted Spirit of Ecstasy Hood Mascot mounted atop Pantheon Crown
    const mascotGroup = new THREE.Group();
    mascotGroup.position.set(0, 0.945, 2.62);
    const mascotBase = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.04, 0.025, 14), rrChrome);
    mascotGroup.add(mascotBase);
    const mascotTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.018, 0.08, 10), rrGoldSpirit);
    mascotTorso.position.set(0, 0.048, 0.01);
    mascotTorso.rotation.x = 0.28;
    mascotGroup.add(mascotTorso);
    const mascotHead = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), rrGoldSpirit);
    mascotHead.position.set(0, 0.09, 0.024);
    mascotGroup.add(mascotHead);
    [-1, 1].forEach((ws) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.036, 0.078), rrGoldSpirit);
      wing.position.set(ws * 0.018, 0.066, -0.02);
      wing.rotation.set(0.38, ws * 0.28, ws * 0.35);
      mascotGroup.add(wing);
    });
    car.add(mascotGroup);

    // Front & Rear VIP Plates + Shark-fin Roof Antenna
    const vipFrontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.03), plateMat);
    vipFrontPlate.position.set(0, 0.29, 2.69);
    car.add(vipFrontPlate);
    const vipRearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.11, 0.03), plateMat);
    vipRearPlate.position.set(0, 0.62, -2.675);
    car.add(vipRearPlate);

    const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 4), rrSatinSilver);
    sharkFin.rotation.x = -0.45;
    sharkFin.position.set(0, 1.56, -1.06);
    car.add(sharkFin);

    // 4x 22-inch Luxury 12-Vane Turbine Wheels with Floating RR Monogram Center Caps & Gold Calipers
    const wheels: THREE.Object3D[] = [];
    [
      [-0.92, 1.72, -1],
      [0.92, 1.72, 1],
      [-0.92, -1.66, -1],
      [0.92, -1.66, 1],
    ].forEach(([wx, wz, sSign]) => {
      const wheel = buildSpokedWheel(
        0.39,
        0.25,
        sharedCarTireMat,
        rrChrome,
        rrGoldCaliper,
        12,
        sSign,
        true
      );
      wheel.position.set(wx, 0.39, wz);
      car.add(wheel);
      wheels.push(wheel);
    });

    // Rectangular Rolls-Royce Laser Projector Headlights + Signature Upright Jewel Taillights
    const drlMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfefce8,
      emissiveIntensity: 2.15,
    });
    const brakeMat = new THREE.MeshStandardMaterial({
      color: 0xff1f1f,
      emissive: 0xef4444,
      emissiveIntensity: 1.65,
    });
    const hazardMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.0,
    });

    [-0.69, 0.69].forEach((lx) => {
      // Crisp Rectangular Laser Headlight Housing with Upper/Lower LED Blade Frame
      const headBezel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.145, 0.06), rrChrome);
      headBezel.position.set(lx, 0.69, 2.625);
      car.add(headBezel);
      const headInner = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.07), sharedCarCarbonMat);
      headInner.position.set(lx, 0.69, 2.63);
      car.add(headInner);
      const topDrl = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.022, 0.078), drlMat);
      topDrl.position.set(lx, 0.745, 2.635);
      car.add(topDrl);
      const botDrl = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.02, 0.078), drlMat);
      botDrl.position.set(lx, 0.635, 2.635);
      car.add(botDrl);
      const laserLens = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.078), drlMat);
      laserLens.position.set(lx, 0.69, 2.635);
      car.add(laserLens);

      // Signature Upright Chrome-Framed Jewel Rolls-Royce Taillight (Phantom/Ghost Vertical Lamp!)
      const tailBezel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.29, 0.055), rrChrome);
      tailBezel.position.set(lx * 1.08, 0.72, -2.655);
      car.add(tailBezel);
      const tailJewel = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.24, 0.065), brakeMat);
      tailJewel.position.set(lx * 1.08, 0.72, -2.66);
      car.add(tailJewel);

      const blinkerFront = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.075), hazardMat);
      blinkerFront.position.set(lx * 1.12, 0.595, 2.638);
      car.add(blinkerFront);
      const blinkerRear = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.07), hazardMat);
      blinkerRear.position.set(lx * 1.08, 0.63, -2.665);
      car.add(blinkerRear);

      // Twin Wide Rectangular Chrome Exhaust Finishers
      const exhaustTip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.1), rrChrome);
      exhaustTip.position.set(lx * 0.8, 0.27, -2.64);
      car.add(exhaustTip);
    });

    // Trunk Chrome Plinth Bar + RR Rear Crest
    const rearChromeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.034, 0.04), rrChrome);
    rearChromeStrip.position.set(0, 0.85, -2.665);
    car.add(rearChromeStrip);
    const rearBadge = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), rrHubcapMat);
    rearBadge.rotation.y = Math.PI;
    rearBadge.position.set(0, 0.78, -2.68);
    car.add(rearBadge);

    const vipHeadPool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 7.2), carHeadlightBeamMat);
    vipHeadPool.rotation.x = -Math.PI / 2;
    vipHeadPool.position.set(0, 0.04, 6.0);
    car.add(vipHeadPool);

    const vipTailPool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.8), carTaillightPoolMat);
    vipTailPool.rotation.x = -Math.PI / 2;
    vipTailPool.position.set(0, 0.04, -3.95);
    car.add(vipTailPool);

    group.add(car);
    return { group: car, wheels, brakeMat, hazardMat };
  };

  // -------------------------------------------------------------------------
  // FRONT CURBSIDE DROP-OFF BAY RIGHT OUTSIDE ARBISH BITES (X = -4..+4, Z = 14.35)
  // -------------------------------------------------------------------------
  const dropOffBorderMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
  [
    { x: 0, z: 15.25, w: 7.4, d: 0.14 },
    { x: -3.7, z: 14.45, w: 0.14, d: 1.7 },
    { x: 3.7, z: 14.45, w: 0.14, d: 1.7 },
  ].forEach((m) => {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.d), dropOffBorderMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(m.x, -0.128, m.z);
    group.add(line);
  });
  [-4.2, 4.2].forEach((bx) => {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.72, 10), blackFrameMat);
    bollard.position.set(bx, 0.36, 13.72);
    group.add(bollard);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.2 })
    );
    cap.position.set(bx, 0.74, 13.72);
    group.add(cap);
  });

  // -------------------------------------------------------------------------
  // EXPANDED FRONT CUSTOMER PARKING LOT OUTSIDE RESTAURANT (X = -24.5..+24.5, Z = 17.8..47.5)
  // 38 wide marked parking bays across 3 rows + median island + perimeter curbs + open aisles
  // -------------------------------------------------------------------------
  const frontParkingPad = new THREE.Mesh(new THREE.BoxGeometry(49.4, 0.12, 29.8), asphaltMat);
  frontParkingPad.position.set(0, -0.055, 32.65);
  frontParkingPad.receiveShadow = true;
  group.add(frontParkingPad);

  // Crisp Perimeter Concrete Curbs framing Left, Right & South edges of the expanded front lot
  const frontLotSouthCurb = new THREE.Mesh(new THREE.BoxGeometry(49.6, 0.18, 0.36), curbMat);
  frontLotSouthCurb.position.set(0, 0.03, 47.6);
  frontLotSouthCurb.receiveShadow = true;
  group.add(frontLotSouthCurb);
  [-24.65, 24.65].forEach((cx) => {
    const sideCurb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 29.8), curbMat);
    sideCurb.position.set(cx, 0.03, 32.65);
    sideCurb.receiveShadow = true;
    group.add(sideCurb);
  });

  // Center Median Curb Island separating Row 2 (North-facing) & Row 3 (South-facing)
  const centerMedianCurb = new THREE.Mesh(new THREE.BoxGeometry(42.8, 0.16, 0.56), curbMat);
  centerMedianCurb.position.set(0, 0.025, 35.5);
  centerMedianCurb.receiveShadow = true;
  group.add(centerMedianCurb);

  const wheelStopMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });

  // ROW 1 (Front Row, Z = 18.6..23.4): Left wing (-21..-12), Inner pair (-6, +6), Right wing (+12..+21)
  // Keeps dead-center walkway (X = -4.5..+4.5) and sidewalk crossings (X = ±8.8) wide open!
  [
    [-22.5, -19.5, -16.5, -13.5, -10.5],
    [-7.5, -4.5],
    [4.5, 7.5],
    [10.5, 13.5, 16.5, 19.5, 22.5],
  ].forEach((lineGroup) => {
    lineGroup.forEach((sx) => {
      const sLine = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 4.7), stallLineMat);
      sLine.rotation.x = -Math.PI / 2;
      sLine.position.set(sx, 0.012, 21.0);
      group.add(sLine);
    });
  });
  const row1Bays = [-21.0, -18.0, -15.0, -12.0, -6.0, 6.0, 12.0, 15.0, 18.0, 21.0];
  row1Bays.forEach((bx) => {
    const stop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.18), wheelStopMat);
    stop.position.set(bx, 0.06, 19.05);
    group.add(stop);
  });

  // ROW 2 (Z = 30.4..35.2) & ROW 3 (Z = 35.8..40.6): 14 back-to-back bays per row across X = -21..+21
  for (let sx = -21; sx <= 21; sx += 3) {
    const lineN = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 4.7), stallLineMat);
    lineN.rotation.x = -Math.PI / 2;
    lineN.position.set(sx, 0.012, 32.8);
    group.add(lineN);

    const lineS = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 4.7), stallLineMat);
    lineS.rotation.x = -Math.PI / 2;
    lineS.position.set(sx, 0.012, 38.2);
    group.add(lineS);
  }
  const centerRowBays = [-19.5, -16.5, -13.5, -10.5, -7.5, -4.5, -1.5, 1.5, 4.5, 7.5, 10.5, 13.5, 16.5, 19.5];
  centerRowBays.forEach((bx) => {
    const stopN = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.18), wheelStopMat);
    stopN.position.set(bx, 0.06, 34.75);
    group.add(stopN);

    const stopS = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.18), wheelStopMat);
    stopS.position.set(bx, 0.06, 36.25);
    group.add(stopS);
  });

  // Illuminated "P CUSTOMER PARKING" Signpost beside the Main Entrance of the Front Lot (X = 8.4, Z = 18.8)
  const parkPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.75, 10), blackFrameMat);
  parkPost.position.set(8.4, 1.37, 18.8);
  group.add(parkPost);
  const parkSignTex = createFrontParkingSignTexture(anisotropy);
  const parkSignMat = new THREE.MeshStandardMaterial({
    map: parkSignTex,
    emissive: 0xffffff,
    emissiveMap: parkSignTex,
    emissiveIntensity: 0.85,
    roughness: 0.28,
  });
  const parkBoard = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.94, 0.08), [
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    parkSignMat,
    parkSignMat,
  ]);
  parkBoard.position.set(8.4, 2.85, 18.8);
  parkBoard.rotation.y = Math.PI;
  group.add(parkBoard);

  // 14 Front Parked Guest Cars spaced across the 38 Front Bays (with real solid colliders!)
  const frontParkedCars: Array<[number, number, number, number, boolean]> = [
    [-21.0, 21.1, 0, 0xf8fafc, true],
    [-15.0, 21.1, Math.PI, 0x334155, false],
    [-12.0, 21.1, 0, 0xb91c1c, true],
    [-6.0, 21.1, Math.PI, 0x64748b, false],
    [6.0, 21.1, Math.PI, 0x0f172a, false],
    [15.0, 21.1, 0, 0xe2e8f0, true],
    [21.0, 21.1, Math.PI, 0x1e293b, false],
    [-16.5, 32.7, Math.PI, 0x475569, true],
    [-10.5, 32.7, 0, 0xb91c1c, false],
    [-1.5, 32.7, Math.PI, 0xf8fafc, false],
    [7.5, 32.7, 0, 0x1e293b, true],
    [16.5, 32.7, Math.PI, 0x64748b, false],
    [-13.5, 38.3, 0, 0x0f172a, true],
    [4.5, 38.3, Math.PI, 0xd4d4d8, false],
  ];
  frontParkedCars.forEach(([px, pz, rot, col, isSuv]) => {
    buildRoadCar(px, pz, rot, col, isSuv, 0.0);
    registerBoxCollider(px, pz, isSuv ? 2.15 : 2.0, isSuv ? 4.8 : 4.5);
  });

  // -------------------------------------------------------------------------
  // REAR STAFF & OWNER PARKING LOT BEHIND RESTAURANT (X = -9.6..+9.6, Z = -11.05..-26.05)
  // -------------------------------------------------------------------------
  const backParkingPad = new THREE.Mesh(new THREE.BoxGeometry(19.4, 0.12, 15.0), asphaltMat);
  backParkingPad.position.set(0, -0.055, -18.55);
  backParkingPad.receiveShadow = true;
  group.add(backParkingPad);

  // Expanded Rear Service Boulevard extending far West & East across the enlarged city
  const backServiceLane = new THREE.Mesh(new THREE.BoxGeometry(820, 0.1, 8.8), asphaltMat);
  backServiceLane.position.set(50, -0.065, -23.6);
  backServiceLane.receiveShadow = true;
  group.add(backServiceLane);

  // Widened East/West Connector Boulevards + Outer District Avenues (X = -265, -158, -78.5, 78.5, 245, 335)
  [-265.0, -158.0, -78.5, 78.5, 245.0, 335.0].forEach((cx) => {
    const isOuter = Math.abs(cx) > 100;
    const roadW = isOuter ? 12.6 : 10.8;
    const sideRoad = new THREE.Mesh(new THREE.BoxGeometry(roadW, 0.1, 92), asphaltMat);
    sideRoad.position.set(cx, -0.068, 16.0);
    sideRoad.receiveShadow = true;
    group.add(sideRoad);
    for (let dz = -22; dz <= 48; dz += 7.5) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 3.4), stallLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(cx, -0.012, dz);
      group.add(dash);
    }
  });

  // Concrete Perimeter Curbs & Rear Hedge Border framing the back lot
  const rearBackCurb = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.18, 0.32), curbMat);
  rearBackCurb.position.set(0, 0.03, -26.05);
  group.add(rearBackCurb);
  [-9.65, 9.65].forEach((cx) => {
    const sideCurb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 15.1), curbMat);
    sideCurb.position.set(cx, 0.03, -18.55);
    group.add(sideCurb);
  });

  // 5 Crisp Stall Lines (4 wide rear bays at X = -4.5, -1.5, +1.5, +4.5; Z = -14.7)
  [-6.0, -3.0, 0.0, 3.0, 6.0].forEach((sx) => {
    const sLine = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 4.7), stallLineMat);
    sLine.rotation.x = -Math.PI / 2;
    sLine.position.set(sx, 0.012, -14.7);
    group.add(sLine);
  });
  [-4.5, -1.5, 1.5, 4.5].forEach((bx) => {
    const stop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.18), wheelStopMat);
    stop.position.set(bx, 0.06, -12.35);
    group.add(stop);
  });
  // 2 Extra West-Side Parallel/Angled Bays at X = -7.5
  [-20.4, -24.4].forEach((sz) => {
    const sideLine = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.14), stallLineMat);
    sideLine.rotation.x = -Math.PI / 2;
    sideLine.position.set(-7.5, 0.012, sz);
    group.add(sideLine);
  });

  // Commercial Green Waste Dumpster tucked left of the rear exit (X = -3.2, Z = -9.75)
  const dumpsterGroup = new THREE.Group();
  dumpsterGroup.position.set(-3.2, 0, -9.75);
  const dumpBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 1.15, 1.18),
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.65, metalness: 0.18 })
  );
  dumpBody.position.y = 0.58;
  dumpBody.castShadow = true;
  dumpsterGroup.add(dumpBody);
  [-0.45, 0.45].forEach((lx) => {
    const dumpLid = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.07, 1.22),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 })
    );
    dumpLid.position.set(lx, 1.18, 0);
    dumpsterGroup.add(dumpLid);
  });
  group.add(dumpsterGroup);

  // Illuminated "REAR STAFF PARKING" Signpost beside the Back Exit Walkway (X = 6.25, Z = -12.0)
  const backParkPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.75, 10), blackFrameMat);
  backParkPost.position.set(6.25, 1.37, -12.0);
  group.add(backParkPost);
  const backParkSignTex = createBackParkingSignTexture(anisotropy);
  const backParkSignMat = new THREE.MeshStandardMaterial({
    map: backParkSignTex,
    emissive: 0xffffff,
    emissiveMap: backParkSignTex,
    emissiveIntensity: 0.9,
    roughness: 0.28,
  });
  const backParkBoard = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.94, 0.08), [
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    backParkSignMat,
    backParkSignMat,
  ]);
  backParkBoard.position.set(6.25, 2.85, -12.0);
  group.add(backParkBoard);

  // 2 Tall LED Parking Lot Streetlamps illuminating the Back Lot
  [-7.2, 7.2].forEach((lx) => {
    const lampGroup = new THREE.Group();
    lampGroup.position.set(lx, 0, -18.5);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 5.2, 10), blackFrameMat);
    pole.position.y = 2.6;
    pole.castShadow = true;
    lampGroup.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.09), blackFrameMat);
    arm.position.set(-Math.sign(lx) * 0.45, 5.18, 0);
    lampGroup.add(arm);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.22), streetLampGlowMat);
    head.position.set(-Math.sign(lx) * 0.85, 5.12, 0);
    lampGroup.add(head);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), streetLampPoolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(-Math.sign(lx) * 0.9, 0.015, 0);
    lampGroup.add(pool);
    group.add(lampGroup);
  });

  // Player's Personal Customizable Car Parked Right Behind the Restaurant (X = +1.5, Z = -14.8, facing -Z lane)
  const playerCarRoot = new THREE.Group();
  playerCarRoot.position.set(1.5, 0.0, -14.8);
  playerCarRoot.rotation.y = Math.PI;
  group.add(playerCarRoot);

  let currentCarConfig: PlayerCarConfig = { ...DEFAULT_PLAYER_CAR_CONFIG };
  let playerCarBuilt = buildRoadCar(
    0,
    0,
    0,
    currentCarConfig.paintColor,
    currentCarConfig.bodyStyle === 'suv',
    0.0,
    true,
    currentCarConfig
  );
  // Reparent the built car mesh inside playerCarRoot so shifting/customizing moves the root cleanly
  group.remove(playerCarBuilt.group);
  playerCarRoot.add(playerCarBuilt.group);
  if (playerCarBuilt.headPool) playerCarBuilt.headPool.visible = false;
  if (playerCarBuilt.tailPool) playerCarBuilt.tailPool.visible = false;
  playerCarBuilt.brakeMat.emissiveIntensity = 0.25;

  const carBeaconGroup = new THREE.Group();
  carBeaconGroup.visible = false;
  const carRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const carBeaconRing = new THREE.Mesh(new THREE.RingGeometry(1.58, 1.92, 32), carRingMat);
  carBeaconRing.rotation.x = -Math.PI / 2;
  carBeaconRing.position.set(0, 0.04, 0);
  carBeaconGroup.add(carBeaconRing);

  const carBeaconArrow = new THREE.Group();
  carBeaconArrow.position.set(0, 3.05, 0);
  const carArrowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x2563eb,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });
  const arrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.56, 4), carArrowMat);
  arrowTip.rotation.x = Math.PI;
  carBeaconArrow.add(arrowTip);
  const arrowStem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.45, 8), carArrowMat);
  arrowStem.position.y = 0.46;
  carBeaconArrow.add(arrowStem);
  carBeaconGroup.add(carBeaconArrow);
  playerCarRoot.add(carBeaconGroup);

  const playerCarTarget: InteractiveTarget = {
    id: 'player-blue-car',
    kind: 'player-car',
    label: 'Your Car (Back Parking)',
  };
  tagInteractive(playerCarRoot, playerCarTarget);

  const playerCar: PlayerCarRef = {
    group: playerCarRoot,
    wheels: playerCarBuilt.wheels,
    brakeMat: playerCarBuilt.brakeMat,
    hazardMat: playerCarBuilt.hazardMat,
    headPool: playerCarBuilt.headPool,
    tailPool: playerCarBuilt.tailPool,
    beaconGroup: carBeaconGroup,
    beaconArrow: carBeaconArrow,
    applyCarConfig: (nextConfig: PlayerCarConfig) => {
      const styleChanged = nextConfig.bodyStyle !== currentCarConfig.bodyStyle;
      currentCarConfig = { ...nextConfig };
      if (styleChanged) {
        const hadLights = Boolean(playerCarBuilt.headPool?.visible);
        const prevBrakeIntensity = playerCarBuilt.brakeMat.emissiveIntensity;
        const prevHazardIntensity = playerCarBuilt.hazardMat.emissiveIntensity;
        playerCarRoot.remove(playerCarBuilt.group);
        playerCarBuilt.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
          }
        });
        playerCarBuilt = buildRoadCar(
          0,
          0,
          0,
          nextConfig.paintColor,
          nextConfig.bodyStyle === 'suv',
          0.0,
          true,
          nextConfig
        );
        group.remove(playerCarBuilt.group);
        playerCarRoot.add(playerCarBuilt.group);
        if (playerCarBuilt.headPool) playerCarBuilt.headPool.visible = hadLights;
        if (playerCarBuilt.tailPool) playerCarBuilt.tailPool.visible = hadLights;
        playerCarBuilt.brakeMat.emissiveIntensity = prevBrakeIntensity;
        playerCarBuilt.hazardMat.emissiveIntensity = prevHazardIntensity;
        playerCar.wheels = playerCarBuilt.wheels;
        playerCar.brakeMat = playerCarBuilt.brakeMat;
        playerCar.hazardMat = playerCarBuilt.hazardMat;
        playerCar.headPool = playerCarBuilt.headPool;
        playerCar.tailPool = playerCarBuilt.tailPool;
        tagInteractive(playerCarRoot, playerCarTarget);
      } else {
        playerCarBuilt.updateAppearance(nextConfig);
      }
    },
  };

  // Additional Parked Staff Cars in the Rear Parking Lot
  buildRoadCar(-4.5, -14.8, 0, 0x334155, false, 0.0);
  buildRoadCar(-7.5, -22.4, Math.PI / 2, 0xf8fafc, true, 0.0);

  // 5 Additional Parked Cars in West Parking Lot (X = -70.8)
  buildRoadCar(-70.8, 16.1, Math.PI / 2, 0xf8fafc, true, -0.02);
  buildRoadCar(-70.8, 20.3, Math.PI / 2, 0x1e293b, false, -0.02);
  buildRoadCar(-70.8, 24.5, Math.PI / 2, 0xb91c1c, true, -0.02);
  buildRoadCar(-70.8, 32.9, Math.PI / 2, 0x334155, false, -0.02);
  buildRoadCar(-70.8, 37.1, Math.PI / 2, 0xe2e8f0, true, -0.02);

  // -------------------------------------------------------------------------
  // EXPANDED DIVIDED 8-LANE MAKKAH BOULEVARD HIGHWAY (X = -300..+420, Z = 53.5..93.5, 40m wide!) &
  // ELEVATED MAKKAH EXPRESSWAY VIADUCT (Z = 117.0..131.0)
  // -------------------------------------------------------------------------
  const hwyDeck = new THREE.Mesh(new THREE.BoxGeometry(1120, 0.05, 40.0), asphaltMat);
  hwyDeck.position.set(80, -0.115, 73.5);
  hwyDeck.receiveShadow = true;
  group.add(hwyDeck);

  // Center Concrete Jersey Barrier separating Westbound & Eastbound 4-lane carriageways (Z = 73.5)
  // Open crossover gaps at Outer West (-272..-258), Far West (-166..-150), West (-46..-34), Restaurant Ramp (32..48), East Connector (73..84), Apartment Exit (172..196), Far East (250..268), Outer East (328..342)
  const medianSegments: Array<[number, number]> = [
    [-480, -272],
    [-258, -166],
    [-150, -46],
    [-34, 32],
    [48, 73],
    [84, 172],
    [196, 250],
    [268, 328],
    [342, 640],
  ];
  medianSegments.forEach(([x0, x1]) => {
    const w = x1 - x0;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.78, 1.2), curbMat);
    bar.position.set((x0 + x1) * 0.5, 0.27, 73.5);
    bar.castShadow = true;
    bar.receiveShadow = true;
    group.add(bar);
  });

  // North & South Steel Highway Guardrails & Instanced Posts (Z = 53.45 & Z = 93.45)
  // North rail leaves smooth highway access ramps open!
  const guardrailSteelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.72,
    roughness: 0.34,
  });
  medianSegments.forEach(([x0, x1]) => {
    const w = x1 - x0;
    const nRail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, 0.08), guardrailSteelMat);
    nRail.position.set((x0 + x1) * 0.5, 0.52, 53.45);
    group.add(nRail);
  });
  const southRail = new THREE.Mesh(new THREE.BoxGeometry(1120, 0.22, 0.08), guardrailSteelMat);
  southRail.position.set(80, 0.52, 93.45);
  group.add(southRail);

  const isInRampGap = (gx: number) =>
    (gx > -272 && gx < -258) ||
    (gx > -166 && gx < -150) ||
    (gx > -46 && gx < -34) ||
    (gx > 32 && gx < 48) ||
    (gx > 73 && gx < 84) ||
    (gx > 172 && gx < 196) ||
    (gx > 250 && gx < 268) ||
    (gx > 328 && gx < 342);
  const northPostXs: number[] = [];
  const southPostXs: number[] = [];
  for (let gx = -476; gx <= 636; gx += 8) {
    southPostXs.push(gx);
    if (!isInRampGap(gx)) northPostXs.push(gx);
  }
  const guardrailPostInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.12, 0.74, 0.12),
    guardrailSteelMat,
    northPostXs.length + southPostXs.length
  );
  let gpIdx = 0;
  northPostXs.forEach((gx) => {
    stripeDummy.position.set(gx, 0.26, 53.45);
    stripeDummy.rotation.set(0, 0, 0);
    stripeDummy.scale.setScalar(1);
    stripeDummy.updateMatrix();
    guardrailPostInst.setMatrixAt(gpIdx++, stripeDummy.matrix);
  });
  southPostXs.forEach((gx) => {
    stripeDummy.position.set(gx, 0.26, 93.45);
    stripeDummy.rotation.set(0, 0, 0);
    stripeDummy.scale.setScalar(1);
    stripeDummy.updateMatrix();
    guardrailPostInst.setMatrixAt(gpIdx++, stripeDummy.matrix);
  });
  guardrailPostInst.instanceMatrix.needsUpdate = true;
  guardrailPostInst.computeBoundingSphere();
  group.add(guardrailPostInst);

  // Yellow Inner/Outer Highway Shoulder Lines (Z = 54.45, 72.35, 74.65, 92.45)
  [54.45, 72.35, 74.65, 92.45].forEach((yz) => {
    const yLine = new THREE.Mesh(new THREE.PlaneGeometry(712, 0.22), dropOffBorderMat);
    yLine.rotation.x = -Math.PI / 2;
    yLine.position.set(60, -0.082, yz);
    group.add(yLine);
  });

  // Dashed White Highway Lane Dividers across 8 wide 4.3m lanes (Westbound 58.65, 62.95, 67.25; Eastbound 79.75, 84.05, 88.35)
  const hwyDashLaneZs = [58.65, 62.95, 67.25, 79.75, 84.05, 88.35];
  const hwyDashXs: number[] = [];
  for (let dx = -292; dx <= 412; dx += 9) {
    hwyDashXs.push(dx);
  }
  const hwyDashInst = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(4.2, 0.18),
    stallLineMat,
    hwyDashLaneZs.length * hwyDashXs.length
  );
  let hdIdx = 0;
  hwyDashLaneZs.forEach((dz) => {
    hwyDashXs.forEach((dx) => {
      stripeDummy.position.set(dx, -0.082, dz);
      stripeDummy.rotation.set(-Math.PI / 2, 0, 0);
      stripeDummy.scale.setScalar(1);
      stripeDummy.updateMatrix();
      hwyDashInst.setMatrixAt(hdIdx++, stripeDummy.matrix);
    });
  });
  hwyDashInst.instanceMatrix.needsUpdate = true;
  hwyDashInst.computeBoundingSphere();
  group.add(hwyDashInst);

  // Overhead Green Saudi Makkah Expressway Sign Gantry spanning the wider 4-lane Westbound carriageway
  const gantryGroup = new THREE.Group();
  gantryGroup.position.set(-34, 0, 63.4);
  [-9.6, 9.6].forEach((gz) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 7.2, 10), guardrailSteelMat);
    leg.position.set(0, 3.45, gz);
    leg.castShadow = true;
    gantryGroup.add(leg);
  });
  const gantryBeam = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 19.6), guardrailSteelMat);
  gantryBeam.position.set(0, 6.95, 0);
  gantryGroup.add(gantryBeam);
  const hwySignTex = createHighwaySignTexture(anisotropy);
  const hwySignMat = new THREE.MeshStandardMaterial({
    map: hwySignTex,
    emissive: 0xffffff,
    emissiveMap: hwySignTex,
    emissiveIntensity: 0.72,
    roughness: 0.28,
  });
  const hwySignBoard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.85, 8.8), [
    hwySignMat,
    hwySignMat,
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
  ]);
  hwySignBoard.position.set(0, 6.65, 0);
  gantryGroup.add(hwySignBoard);
  group.add(gantryGroup);

  // Roadside Saudi Makkah Expressway Directional Sign along North Shoulder facing parking lot (-Z)
  const shoulderSignGroup = new THREE.Group();
  shoulderSignGroup.position.set(-22, 0, 52.8);
  [-1.6, 1.6].forEach((sx) => {
    const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 8), guardrailSteelMat);
    sPost.position.set(sx, 2.0, 0);
    shoulderSignGroup.add(sPost);
  });
  const shoulderBoard = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.8, 0.16), [
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    hwySignMat,
    hwySignMat,
  ]);
  shoulderBoard.position.set(0, 3.6, 0);
  shoulderSignGroup.add(shoulderBoard);
  group.add(shoulderSignGroup);

  // Elevated Makkah Express Highway Viaduct (Z = 117.0..131.0, Y = 6.2) sweeping across expanded horizon
  const viaductDeck = new THREE.Mesh(new THREE.BoxGeometry(1160, 0.9, 14.4), curbMat);
  viaductDeck.position.set(80, 5.75, 124.0);
  viaductDeck.receiveShadow = true;
  group.add(viaductDeck);

  const viaductRoad = new THREE.Mesh(new THREE.BoxGeometry(1160, 0.06, 13.2), asphaltMat);
  viaductRoad.position.set(80, 6.22, 124.0);
  viaductRoad.receiveShadow = true;
  group.add(viaductRoad);

  [117.05, 130.95].forEach((vz) => {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(1160, 0.82, 0.44), curbMat);
    parapet.position.set(80, 6.58, vz);
    group.add(parapet);
  });
  const viaductMedian = new THREE.Mesh(new THREE.BoxGeometry(1160, 0.72, 0.78), curbMat);
  viaductMedian.position.set(80, 6.55, 124.0);
  group.add(viaductMedian);

  const viaductDashZs = [120.4, 127.6];
  const viaductDashInst = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(4.2, 0.18),
    stallLineMat,
    viaductDashZs.length * hwyDashXs.length
  );
  let vdIdx = 0;
  viaductDashZs.forEach((vz) => {
    hwyDashXs.forEach((dx) => {
      stripeDummy.position.set(dx, 6.26, vz);
      stripeDummy.rotation.set(-Math.PI / 2, 0, 0);
      stripeDummy.scale.setScalar(1);
      stripeDummy.updateMatrix();
      viaductDashInst.setMatrixAt(vdIdx++, stripeDummy.matrix);
    });
  });
  viaductDashInst.instanceMatrix.needsUpdate = true;
  viaductDashInst.computeBoundingSphere();
  group.add(viaductDashInst);

  // Sculpted Concrete T-Piers supporting the Expanded Elevated Viaduct
  const pierXs = [-284, -244, -204, -164, -124, -84, -44, -4, 36, 76, 116, 156, 196, 236, 276, 316, 356, 396];
  const pierShaftInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.1, 5.6, 2.4),
    curbMat,
    pierXs.length
  );
  const pierCapInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.6, 0.95, 12.6),
    curbMat,
    pierXs.length
  );
  pierXs.forEach((px, idx) => {
    stripeDummy.rotation.set(0, 0, 0);
    stripeDummy.scale.setScalar(1);
    stripeDummy.position.set(px, 2.6, 124.0);
    stripeDummy.updateMatrix();
    pierShaftInst.setMatrixAt(idx, stripeDummy.matrix);

    stripeDummy.position.set(px, 5.05, 124.0);
    stripeDummy.updateMatrix();
    pierCapInst.setMatrixAt(idx, stripeDummy.matrix);
  });
  pierShaftInst.instanceMatrix.needsUpdate = true;
  pierShaftInst.computeBoundingSphere();
  pierCapInst.instanceMatrix.needsUpdate = true;
  pierCapInst.computeBoundingSphere();
  group.add(pierShaftInst);
  group.add(pierCapInst);

  // Dual-Arm LED Streetlamps atop Elevated Viaduct Center Median (Z = 124.0)
  const vLampXs = [-240, -180, -120, -60, 0, 60, 120, 180, 240, 300, 360];
  const vLampPoles = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.08, 0.12, 5.4, 8),
    blackFrameMat,
    vLampXs.length
  );
  const vLampArms = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.8, 0.08, 0.12),
    blackFrameMat,
    vLampXs.length
  );
  const vLampHeads = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.42, 0.08, 0.24),
    streetLampGlowMat,
    vLampXs.length * 2
  );
  let vhIdx = 0;
  vLampXs.forEach((lx, idx) => {
    stripeDummy.rotation.set(0, 0, 0);
    stripeDummy.scale.setScalar(1);
    stripeDummy.position.set(lx, 9.5, 124.0);
    stripeDummy.updateMatrix();
    vLampPoles.setMatrixAt(idx, stripeDummy.matrix);

    stripeDummy.position.set(lx, 12.15, 124.0);
    stripeDummy.updateMatrix();
    vLampArms.setMatrixAt(idx, stripeDummy.matrix);

    [-0.78, 0.78].forEach((ox) => {
      stripeDummy.position.set(lx + ox, 12.09, 124.0);
      stripeDummy.updateMatrix();
      vLampHeads.setMatrixAt(vhIdx++, stripeDummy.matrix);
    });
  });
  vLampPoles.instanceMatrix.needsUpdate = true;
  vLampPoles.computeBoundingSphere();
  vLampArms.instanceMatrix.needsUpdate = true;
  vLampArms.computeBoundingSphere();
  vLampHeads.instanceMatrix.needsUpdate = true;
  vLampHeads.computeBoundingSphere();
  group.add(vLampPoles);
  group.add(vLampArms);
  group.add(vLampHeads);

  // Live Moving Highway Traffic across Expanded 8-Lane Highway & Elevated Express Viaduct
  const trafficSpecs: Array<{
    x: number;
    z: number;
    y: number;
    dir: 1 | -1;
    speed: number;
    color: number;
    suv: boolean;
  }> = [
    // Ground Highway Westbound 4 lanes (-X)
    { x: -160, z: 56.5, y: -0.09, dir: -1, speed: 15.5, color: 0xf8fafc, suv: false },
    { x: -45, z: 56.5, y: -0.09, dir: -1, speed: 15.5, color: 0x334155, suv: true },
    { x: 110, z: 56.5, y: -0.09, dir: -1, speed: 15.5, color: 0x1e293b, suv: false },
    { x: 260, z: 56.5, y: -0.09, dir: -1, speed: 15.5, color: 0x94a3b8, suv: true },
    { x: -115, z: 60.8, y: -0.09, dir: -1, speed: 18.2, color: 0xb91c1c, suv: false },
    { x: 35, z: 60.8, y: -0.09, dir: -1, speed: 18.2, color: 0xe2e8f0, suv: false },
    { x: 192, z: 60.8, y: -0.09, dir: -1, speed: 18.2, color: 0x475569, suv: true },
    { x: -20, z: 65.1, y: -0.09, dir: -1, speed: 20.5, color: 0x0f172a, suv: true },
    { x: 130, z: 65.1, y: -0.09, dir: -1, speed: 20.5, color: 0x64748b, suv: false },
    { x: 310, z: 65.1, y: -0.09, dir: -1, speed: 20.5, color: 0xf8fafc, suv: false },
    { x: -195, z: 69.4, y: -0.09, dir: -1, speed: 23.0, color: 0xb91c1c, suv: true },
    { x: 74, z: 69.4, y: -0.09, dir: -1, speed: 23.0, color: 0x1e293b, suv: false },
    // Ground Highway Eastbound 4 lanes (+X)
    { x: -185, z: 77.6, y: -0.09, dir: 1, speed: 22.5, color: 0xf8fafc, suv: true },
    { x: -20, z: 77.6, y: -0.09, dir: 1, speed: 22.5, color: 0x1e293b, suv: false },
    { x: 155, z: 77.6, y: -0.09, dir: 1, speed: 22.5, color: 0x64748b, suv: false },
    { x: -95, z: 81.9, y: -0.09, dir: 1, speed: 19.5, color: 0x94a3b8, suv: false },
    { x: 64, z: 81.9, y: -0.09, dir: 1, speed: 19.5, color: 0xb91c1c, suv: true },
    { x: 245, z: 81.9, y: -0.09, dir: 1, speed: 19.5, color: 0xe2e8f0, suv: false },
    { x: -140, z: 86.2, y: -0.09, dir: 1, speed: 17.0, color: 0x475569, suv: true },
    { x: 18, z: 86.2, y: -0.09, dir: 1, speed: 17.0, color: 0xd4d4d8, suv: false },
    { x: 188, z: 86.2, y: -0.09, dir: 1, speed: 17.0, color: 0x0f172a, suv: true },
    { x: -70, z: 90.5, y: -0.09, dir: 1, speed: 14.8, color: 0xf8fafc, suv: false },
    { x: 112, z: 90.5, y: -0.09, dir: 1, speed: 14.8, color: 0x334155, suv: true },
    { x: 295, z: 90.5, y: -0.09, dir: 1, speed: 14.8, color: 0xb91c1c, suv: false },
    // Elevated Express Viaduct Traffic (Y = 6.25, Z = 120.4 / 127.6)
    { x: -150, z: 120.4, y: 6.25, dir: -1, speed: 24.0, color: 0xf8fafc, suv: false },
    { x: 36, z: 120.4, y: 6.25, dir: -1, speed: 24.0, color: 0x1e293b, suv: true },
    { x: 210, z: 120.4, y: 6.25, dir: -1, speed: 24.0, color: 0xb91c1c, suv: false },
    { x: -195, z: 127.6, y: 6.25, dir: 1, speed: 25.0, color: 0xe2e8f0, suv: true },
    { x: 0, z: 127.6, y: 6.25, dir: 1, speed: 25.0, color: 0x334155, suv: false },
    { x: 175, z: 127.6, y: 6.25, dir: 1, speed: 25.0, color: 0x64748b, suv: false },
  ];
  const trafficCars: TrafficCarRef[] = trafficSpecs.map((spec) => {
    const built = buildRoadCar(
      spec.x,
      spec.z,
      spec.dir === 1 ? Math.PI / 2 : -Math.PI / 2,
      spec.color,
      spec.suv,
      spec.y,
      true
    );
    return {
      group: built.group,
      wheels: built.wheels,
      dir: spec.dir,
      speed: spec.speed,
    };
  });

  // -------------------------------------------------------------------------
  // NOOR AL-MAKKAH RESIDENCES — PLAYER APARTMENT BUILDING, DRIVEWAY,
  // WALK-IN LIVING HOUSE & FURNISHED BEDROOM (X = 177..195, Z = 21..53.5)
  // -------------------------------------------------------------------------
  const homeComplex = new THREE.Group();
  group.add(homeComplex);

  // Paved Apartment Forecourt & Driveway connected directly to Highway Off-Ramp (X = 167..203, Z = 36..53.5)
  const homeDriveway = new THREE.Mesh(new THREE.BoxGeometry(36, 0.12, 18.0), asphaltMat);
  homeDriveway.position.set(185, -0.055, 44.5);
  homeDriveway.receiveShadow = true;
  homeComplex.add(homeDriveway);

  // Sidewalk Promenade outside Apartment Entrance (Z = 36..39.2)
  const homeSidewalk = new THREE.Mesh(new THREE.BoxGeometry(22, 0.14, 3.4), sidewalkMat);
  homeSidewalk.position.set(186, -0.02, 37.5);
  homeSidewalk.receiveShadow = true;
  homeComplex.add(homeSidewalk);

  // Reserved Home Parking Stall Markings at (X = 180.5, Z = 44.5)
  [-1.65, 1.65].forEach((sx) => {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 4.8), dropOffBorderMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(180.5 + sx, 0.012, 44.5);
    homeComplex.add(line);
  });
  const homeWheelStop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.18), wheelStopMat);
  homeWheelStop.position.set(180.5, 0.06, 42.1);
  homeComplex.add(homeWheelStop);

  // Glowing Cyan Home Parking Beacon & Floating Arrow (X = 180.5, Z = 44.5)
  const homeParkingBeacon = new THREE.Group();
  homeParkingBeacon.position.set(180.5, 0, 44.5);
  homeParkingBeacon.visible = false;
  const homeParkRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const homeParkRing = new THREE.Mesh(new THREE.RingGeometry(1.7, 2.15, 32), homeParkRingMat);
  homeParkRing.rotation.x = -Math.PI / 2;
  homeParkRing.position.y = 0.04;
  homeParkingBeacon.add(homeParkRing);
  const homeParkingArrow = new THREE.Group();
  homeParkingArrow.position.set(0, 4.4, 0);
  const homeArrowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 2.1,
    roughness: 0.2,
  });
  const homeArrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.0, 4), homeArrowMat);
  homeArrowCone.rotation.x = Math.PI;
  homeParkingArrow.add(homeArrowCone);
  const homeArrowStem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 8), homeArrowMat);
  homeArrowStem.position.y = 0.88;
  homeParkingArrow.add(homeArrowStem);
  homeParkingBeacon.add(homeParkingArrow);
  homeComplex.add(homeParkingBeacon);

  // Work Arrival Beacon outside Arbish Bites Front & Back (X = 1.5, Z = -14.8 + Front 0, 15.0)
  const workParkingBeacon = new THREE.Group();
  workParkingBeacon.visible = false;
  const workRingMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const workBackRing = new THREE.Mesh(new THREE.RingGeometry(1.75, 2.2, 32), workRingMat);
  workBackRing.rotation.x = -Math.PI / 2;
  workBackRing.position.set(1.5, 0.04, -14.8);
  workParkingBeacon.add(workBackRing);
  const workFrontRing = new THREE.Mesh(new THREE.RingGeometry(1.75, 2.2, 32), workRingMat);
  workFrontRing.rotation.x = -Math.PI / 2;
  workFrontRing.position.set(0, 0.04, 15.0);
  workParkingBeacon.add(workFrontRing);
  const workParkingArrow = new THREE.Group();
  workParkingArrow.position.set(0, 4.8, 15.0);
  const workArrowMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x059669,
    emissiveIntensity: 2.1,
    roughness: 0.2,
  });
  const workArrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.0, 4), workArrowMat);
  workArrowCone.rotation.x = Math.PI;
  workParkingArrow.add(workArrowCone);
  const workArrowStem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 8), workArrowMat);
  workArrowStem.position.y = 0.88;
  workParkingArrow.add(workArrowStem);
  workParkingBeacon.add(workParkingArrow);
  group.add(workParkingBeacon);

  const makeBannerTexture = (
    text: string,
    bgHex: string,
    borderHex: string,
    textHex: string,
    subText?: string
  ) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = textHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(text, 256, subText ? 50 : 64);
    if (subText) {
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillStyle = borderHex;
      ctx.fillText(subText, 256, 94);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = Math.min(4, anisotropy);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // Highway Sign for Residence Exit (at X = 148, Z = 52.8)
  const homeExitSignTex = makeBannerTexture(
    'HOME APARTMENT EXIT ->',
    '#064e3b',
    '#34d399',
    '#ffffff',
    'NOOR AL-MAKKAH RESIDENCE · شقتك'
  );
  const homeExitSignMat = new THREE.MeshStandardMaterial({
    map: homeExitSignTex,
    emissive: 0xffffff,
    emissiveMap: homeExitSignTex,
    emissiveIntensity: 0.9,
    roughness: 0.28,
  });
  const homeExitGroup = new THREE.Group();
  homeExitGroup.position.set(152, 0, 52.8);
  [-1.6, 1.6].forEach((sx) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.0, 8), guardrailSteelMat);
    p.position.set(sx, 2.0, 0);
    homeExitGroup.add(p);
  });
  const homeExitBoard = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.7, 0.16), [
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    homeExitSignMat,
    homeExitSignMat,
  ]);
  homeExitBoard.position.set(0, 3.55, 0);
  homeExitGroup.add(homeExitBoard);
  homeComplex.add(homeExitGroup);

  // 4-Story Modern Sandstone Apartment Building Exterior (X = 177.2..194.8, Z = 21.2..36.0)
  const aptSandstoneMat = new THREE.MeshStandardMaterial({ color: 0xe7dcc8, roughness: 0.72 });
  const aptTrimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.35 });
  const aptInteriorWallMat = new THREE.MeshStandardMaterial({ color: 0xf8f4ec, roughness: 0.78 });
  const aptFloorMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.42 });
  const aptWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.58 });
  const aptDarkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2313, roughness: 0.55 });
  const aptFabricMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
  const aptBeddingMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.72 });
  const aptSheetMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  const aptRugMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.92 });
  const aptBedroomRugMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 });
  const aptWarmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });

  // Ground-Floor Apartment Slab (X = 177.2..194.8, Z = 21.2..36.0)
  const aptFloor = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.14, 15.0), aptFloorMat);
  aptFloor.position.set(186.0, 0.01, 28.6);
  aptFloor.receiveShadow = true;
  homeComplex.add(aptFloor);

  // Ground-Floor Interior Ceiling / 2nd-Floor Slab (Y = 3.85)
  const aptCeiling = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.24, 15.0), aptSandstoneMat);
  aptCeiling.position.set(186.0, 3.85, 28.6);
  homeComplex.add(aptCeiling);

  // Upper 3 Residential Floors Tower Shell (Y = 3.95..14.6)
  const aptUpperTower = new THREE.Mesh(new THREE.BoxGeometry(17.8, 10.6, 15.0), aptSandstoneMat);
  aptUpperTower.position.set(186.0, 9.25, 28.6);
  aptUpperTower.castShadow = true;
  aptUpperTower.receiveShadow = true;
  homeComplex.add(aptUpperTower);

  // Rooftop Parapet & Trim
  const aptRoofCap = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.48, 15.6), aptTrimMat);
  aptRoofCap.position.set(186.0, 14.75, 28.6);
  homeComplex.add(aptRoofCap);

  // Illuminated Balconies & Windows on Upper Floors (Y = 5.6, 9.0, 12.2)
  [5.6, 9.0, 12.2].forEach((wy) => {
    [-5.4, 0, 5.4].forEach((wxOff) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.9, 0.14), aptWarmGlowMat);
      win.position.set(186.0 + wxOff, wy, 36.12);
      homeComplex.add(win);
      const balc = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 1.0), aptTrimMat);
      balc.position.set(186.0 + wxOff, wy - 1.05, 36.55);
      homeComplex.add(balc);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.08), guardrailSteelMat);
      rail.position.set(186.0 + wxOff, wy - 0.35, 37.0);
      homeComplex.add(rail);
    });
  });

  // Entrance Canopy & Illuminated "NOOR AL-MAKKAH APARTMENTS" Fascia (X = 182.5, Z = 36.4)
  const aptCanopy = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 2.2), aptTrimMat);
  aptCanopy.position.set(182.5, 3.45, 37.0);
  homeComplex.add(aptCanopy);
  const aptSignTex = makeBannerTexture(
    'NOOR AL-MAKKAH RESIDENCES',
    '#0f172a',
    '#38bdf8',
    '#f8fafc',
    'YOUR APARTMENT HOME · شقتك الخاصة'
  );
  const aptSignMat = new THREE.MeshStandardMaterial({
    map: aptSignTex,
    emissive: 0xffffff,
    emissiveMap: aptSignTex,
    emissiveIntensity: 0.95,
    roughness: 0.25,
  });
  const aptSignBoard = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.9, 0.12), [
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    blackFrameMat,
    aptSignMat,
    aptSignMat,
  ]);
  aptSignBoard.position.set(182.5, 4.15, 36.22);
  homeComplex.add(aptSignBoard);

  // Ground Floor Walk-In Walls (West X=177.2, East X=194.8, North Z=21.2, South Z=36.0 with Door Gap X=181.6..183.4)
  const aptWestWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.8, 15.0), aptInteriorWallMat);
  aptWestWall.position.set(177.2, 1.9, 28.6);
  homeComplex.add(aptWestWall);
  const aptEastWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.8, 15.0), aptInteriorWallMat);
  aptEastWall.position.set(194.8, 1.9, 28.6);
  homeComplex.add(aptEastWall);
  const aptNorthWall = new THREE.Mesh(new THREE.BoxGeometry(17.8, 3.8, 0.28), aptInteriorWallMat);
  aptNorthWall.position.set(186.0, 1.9, 21.2);
  homeComplex.add(aptNorthWall);
  // Front South Wall Left & Right of Front Doorway (X = 181.6..183.4)
  const aptFrontLeft = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.8, 0.28), aptSandstoneMat);
  aptFrontLeft.position.set(179.4, 1.9, 36.0);
  homeComplex.add(aptFrontLeft);
  const aptFrontRight = new THREE.Mesh(new THREE.BoxGeometry(11.5, 3.8, 0.28), aptSandstoneMat);
  aptFrontRight.position.set(189.1, 1.9, 36.0);
  homeComplex.add(aptFrontRight);
  const aptDoorLintel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.15, 0.28), aptSandstoneMat);
  aptDoorLintel.position.set(182.5, 3.22, 36.0);
  homeComplex.add(aptDoorLintel);
  // Living Room Front Picture Window inset (X = 185.5..188.5)
  const aptFrontWin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.75, 0.34), aptWarmGlowMat);
  aptFrontWin.position.set(186.4, 2.0, 36.0);
  homeComplex.add(aptFrontWin);

  // Swinging Apartment Front Door (Pivot at X = 181.65, Z = 36.0)
  const homeDoorPivot = new THREE.Group();
  homeDoorPivot.position.set(181.65, 0, 36.0);
  const homeDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.6, 0.1), aptWoodMat);
  homeDoorLeaf.position.set(0.86, 1.32, 0);
  homeDoorPivot.add(homeDoorLeaf);
  const homeDoorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 1.45, 0.13),
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.65,
    })
  );
  homeDoorGlass.position.set(0.86, 1.58, 0);
  homeDoorPivot.add(homeDoorGlass);
  const homeDoorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.18), aptWarmGlowMat);
  homeDoorHandle.position.set(1.52, 1.15, 0);
  homeDoorPivot.add(homeDoorHandle);
  tagInteractive(homeDoorPivot, {
    id: 'home-front-door',
    kind: 'home-door',
    label: 'Apartment Entrance Door',
  });
  homeComplex.add(homeDoorPivot);

  // Interior Partition Wall between Living Room & Bedroom (X = 187.8) with Wide Open Archway (Z = 27.0..29.6)
  const bedroomWallN = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 5.8), aptInteriorWallMat);
  bedroomWallN.position.set(187.8, 1.9, 24.1);
  homeComplex.add(bedroomWallN);
  const bedroomWallS = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 6.4), aptInteriorWallMat);
  bedroomWallS.position.set(187.8, 1.9, 32.8);
  homeComplex.add(bedroomWallS);
  const bedroomArchLintel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.15, 2.7), aptInteriorWallMat);
  bedroomArchLintel.position.set(187.8, 3.22, 28.3);
  homeComplex.add(bedroomArchLintel);

  // Interior Ceiling Light Panels (Living Room + Bedroom)
  [
    [182.4, 28.5],
    [191.4, 28.5],
  ].forEach(([lx, lz]) => {
    const ceilLight = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 1.8), aptWarmGlowMat);
    ceilLight.position.set(lx, 3.68, lz);
    homeComplex.add(ceilLight);
  });

  // --- LIVING ROOM FURNITURE (X = 177.5..187.5, Z = 21.5..35.5) ---
  const livingRug = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.03, 3.4), aptRugMat);
  livingRug.position.set(182.0, 0.09, 25.8);
  homeComplex.add(livingRug);

  // Sofa against West Wall (X = 178.4, Z = 25.8)
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.44, 3.2), aptFabricMat);
  sofaBase.position.set(178.5, 0.3, 25.8);
  homeComplex.add(sofaBase);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 3.2), aptFabricMat);
  sofaBack.position.set(178.05, 0.72, 25.8);
  homeComplex.add(sofaBack);
  // Coffee Table + Brass Arabic Dallah Pot (X = 180.6, Z = 25.8)
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 1.55), aptWoodMat);
  coffeeTable.position.set(180.6, 0.28, 25.8);
  homeComplex.add(coffeeTable);
  const dallah = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.13, 0.32, 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 })
  );
  dallah.position.set(180.6, 0.65, 25.8);
  homeComplex.add(dallah);

  // Wall-Mounted TV Unit against North Wall (X = 183.4, Z = 21.6)
  const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.54, 0.58), aptDarkWoodMat);
  tvConsole.position.set(183.4, 0.34, 21.75);
  homeComplex.add(tvConsole);
  const tvScreen = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.15, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x1e3a8a, emissiveIntensity: 0.55 })
  );
  tvScreen.position.set(183.4, 1.48, 21.52);
  homeComplex.add(tvScreen);

  // Kitchenette Counter & Fridge (X = 185.6, Z = 32.8)
  const aptCounter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.92, 0.8), aptInteriorWallMat);
  aptCounter.position.set(185.4, 0.53, 34.9);
  homeComplex.add(aptCounter);
  const aptFridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 2.05, 0.85),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.32 })
  );
  aptFridge.position.set(187.05, 1.1, 34.85);
  homeComplex.add(aptFridge);

  // --- BEDROOM FURNITURE (X = 188.0..194.6, Z = 21.4..35.8) ---
  const bedroomRug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.03, 3.6), aptBedroomRugMat);
  bedroomRug.position.set(191.6, 0.09, 25.2);
  homeComplex.add(bedroomRug);

  // Plush Queen Bed (Interactive: kind 'home-bed', centered at X = 192.2, Z = 24.8)
  const homeBedGroup = new THREE.Group();
  homeBedGroup.position.set(192.2, 0.08, 24.8);
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.36, 2.05), aptDarkWoodMat);
  bedFrame.position.y = 0.22;
  homeBedGroup.add(bedFrame);
  const bedHeadboard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.28, 2.15), aptDarkWoodMat);
  bedHeadboard.position.set(1.26, 0.68, 0);
  homeBedGroup.add(bedHeadboard);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.28, 1.9), aptSheetMat);
  mattress.position.set(-0.04, 0.52, 0);
  homeBedGroup.add(mattress);
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.31, 1.94), aptBeddingMat);
  duvet.position.set(-0.4, 0.54, 0);
  homeBedGroup.add(duvet);
  [-0.5, 0.5].forEach((pz) => {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.72), aptSheetMat);
    pillow.position.set(0.84, 0.71, pz);
    homeBedGroup.add(pillow);
  });
  tagInteractive(homeBedGroup, {
    id: 'home-bedroom-bed',
    kind: 'home-bed',
    label: 'Bedroom Bed (Sleep to End Shift)',
  });
  homeComplex.add(homeBedGroup);

  // Glowing Bed Sleep Beacon (shown when player is ready to sleep)
  const homeBedBeacon = new THREE.Group();
  homeBedBeacon.position.set(192.2, 0.08, 24.8);
  homeBedBeacon.visible = false;
  const bedRing = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.8, 24), homeParkRingMat);
  bedRing.rotation.x = -Math.PI / 2;
  bedRing.position.y = 0.06;
  homeBedBeacon.add(bedRing);
  const homeBedArrow = new THREE.Group();
  homeBedArrow.position.set(0, 1.95, 0);
  const bedArrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.48, 4), homeArrowMat);
  bedArrowCone.rotation.x = Math.PI;
  homeBedArrow.add(bedArrowCone);
  homeBedBeacon.add(homeBedArrow);
  homeComplex.add(homeBedBeacon);

  // Dual Nightstands + Warm Lamps beside the Bed
  [-1.38, 1.38].forEach((nz) => {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 0.55), aptWoodMat);
    stand.position.set(193.3, 0.36, 24.8 + nz);
    homeComplex.add(stand);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 8), aptDarkWoodMat);
    lampBase.position.set(193.3, 0.72, 24.8 + nz);
    homeComplex.add(lampBase);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.22, 12), aptWarmGlowMat);
    shade.position.set(193.3, 0.88, 24.8 + nz);
    homeComplex.add(shade);
  });

  // Bedroom Wardrobe Closet (X = 193.9, Z = 32.2)
  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.35, 2.2), aptDarkWoodMat);
  wardrobe.position.set(193.95, 1.24, 32.2);
  homeComplex.add(wardrobe);

  // Dedicated Sculpted Luxury VIP Sedan/Limousine that pulls up to Z = 14.38 outside Arbish Bites
  const dropOffBuilt = buildVipLuxuryCar(-90, 14.38, Math.PI / 2);
  dropOffBuilt.group.visible = false;
  const dropOffCar: DropOffCarRef = {
    group: dropOffBuilt.group,
    wheels: dropOffBuilt.wheels,
    brakeMat: dropOffBuilt.brakeMat,
    hazardMat: dropOffBuilt.hazardMat,
  };

  // Sculpted Makkah Date Palm Trees flanking Expanded Sidewalk Promenade, Parking Lot & Outer Boulevards
  const palmPositions: Array<[number, number]> = [
    [-98.0, 12.2],
    [-70.0, 12.2],
    [-55.0, 12.2],
    [-35.0, 12.2],
    [-16.4, 12.2],
    [16.4, 12.2],
    [35.0, 12.2],
    [55.0, 12.2],
    [70.0, 12.2],
    [98.0, 12.2],
    [-25.8, 19.5],
    [-25.8, 30.0],
    [-25.8, 42.0],
    [25.8, 19.5],
    [25.8, 30.0],
    [25.8, 42.0],
    [-61.5, 28.0],
    [-61.5, 42.0],
    [62.0, 19.5],
    [72.5, 19.5],
    [62.0, 38.5],
    [72.5, 38.5],
    [-144.0, 19.0],
    [-144.0, 38.0],
    [226.0, 19.0],
    [226.0, 38.0],
  ];
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6c5138, roughness: 0.92 });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.58, side: THREE.DoubleSide });
  const frondGeo = new THREE.ConeGeometry(0.36, 2.55, 5);
  frondGeo.translate(0, 1.25, 0);
  const frondsPerPalm = 11;
  const frondInstances = new THREE.InstancedMesh(
    frondGeo,
    frondMat,
    palmPositions.length * frondsPerPalm
  );
  const frondDummy = new THREE.Object3D();
  let frondIdx = 0;

  const planterInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.68, 0.74, 0.36, 12),
    stoneMat,
    palmPositions.length
  );
  const glowRingInst = new THREE.InstancedMesh(
    new THREE.TorusGeometry(0.32, 0.03, 6, 14),
    lanternMat,
    palmPositions.length
  );
  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.18, 0.29, 5.6, 10),
    trunkMat,
    palmPositions.length
  );
  trunkInst.castShadow = true;

  palmPositions.forEach(([px, pz], pIdx) => {
    frondDummy.position.set(px, 0.18, pz);
    frondDummy.rotation.set(0, 0, 0);
    frondDummy.scale.setScalar(1);
    frondDummy.updateMatrix();
    planterInst.setMatrixAt(pIdx, frondDummy.matrix);

    frondDummy.position.set(px, 0.37, pz);
    frondDummy.rotation.set(Math.PI / 2, 0, 0);
    frondDummy.scale.setScalar(1);
    frondDummy.updateMatrix();
    glowRingInst.setMatrixAt(pIdx, frondDummy.matrix);

    const treeH = 5.4 + (pIdx % 2) * 0.75;
    frondDummy.position.set(px, treeH / 2 + 0.2, pz);
    frondDummy.rotation.set(0, 0, (pIdx % 2 === 0 ? 1 : -1) * 0.04);
    frondDummy.scale.set(1, treeH / 5.6, 1);
    frondDummy.updateMatrix();
    trunkInst.setMatrixAt(pIdx, frondDummy.matrix);

    const crownY = treeH + 0.15;
    for (let f = 0; f < frondsPerPalm; f++) {
      const ang = (f / frondsPerPalm) * Math.PI * 2 + pIdx * 0.4;
      frondDummy.position.set(px, crownY, pz);
      frondDummy.rotation.set(0, ang, 0);
      frondDummy.rotateX(f % 2 === 0 ? 1.15 : 0.78);
      frondDummy.scale.set(1, f % 2 === 0 ? 1.05 : 0.85, 0.45);
      frondDummy.updateMatrix();
      frondInstances.setMatrixAt(frondIdx++, frondDummy.matrix);
    }
  });
  planterInst.instanceMatrix.needsUpdate = true;
  planterInst.computeBoundingSphere();
  glowRingInst.instanceMatrix.needsUpdate = true;
  glowRingInst.computeBoundingSphere();
  trunkInst.instanceMatrix.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  frondInstances.instanceMatrix.needsUpdate = true;
  frondInstances.computeBoundingSphere();
  group.add(planterInst);
  group.add(glowRingInst);
  group.add(trunkInst);
  group.add(frondInstances);

  // Geometric Illuminated Light Bollards along Expanded Front Parking South Curb (Z = 47.6)
  const bollardPositions = [-21, -14, -7, 0, 7, 14, 21];
  const bollardBodyGeo = new THREE.BoxGeometry(0.22, 0.72, 0.22);
  const bollardBodies = new THREE.InstancedMesh(bollardBodyGeo, blackFrameMat, bollardPositions.length);
  const bollardGlowGeo = new THREE.BoxGeometry(0.18, 0.16, 0.18);
  const bollardGlows = new THREE.InstancedMesh(bollardGlowGeo, lanternMat, bollardPositions.length);
  bollardPositions.forEach((bx, idx) => {
    archDummy.position.set(bx, 0.36, 47.6);
    archDummy.rotation.set(0, 0, 0);
    archDummy.scale.setScalar(1);
    archDummy.updateMatrix();
    bollardBodies.setMatrixAt(idx, archDummy.matrix);

    archDummy.position.set(bx, 0.62, 47.6);
    archDummy.updateMatrix();
    bollardGlows.setMatrixAt(idx, archDummy.matrix);
  });
  bollardBodies.instanceMatrix.needsUpdate = true;
  bollardBodies.computeBoundingSphere();
  bollardGlows.instanceMatrix.needsUpdate = true;
  bollardGlows.computeBoundingSphere();
  group.add(bollardBodies);
  group.add(bollardGlows);

  // Modern Double-Arm LED Streetlamps & Expanded Highway Median / Outer Boulevard Light Poles
  const streetLampCoords = [
    [-96.0, 12.8],
    [-70.0, 12.8],
    [-52.0, 12.8],
    [-34.0, 12.8],
    [-19.5, 12.8],
    [19.5, 12.8],
    [34.0, 12.8],
    [52.0, 12.8],
    [70.0, 12.8],
    [96.0, 12.8],
    [-64.5, 22.0],
    [-64.5, 38.0],
    [-15.0, 35.5],
    [0.0, 35.5],
    [15.0, 35.5],
    [-25.0, 47.5],
    [25.0, 47.5],
    [-240.0, 73.5],
    [-200.0, 73.5],
    [-120.0, 73.5],
    [-90.0, 73.5],
    [-60.0, 73.5],
    [-30.0, 73.5],
    [0.0, 73.5],
    [30.0, 73.5],
    [60.0, 73.5],
    [90.0, 73.5],
    [120.0, 73.5],
    [150.0, 73.5],
    [180.0, 73.5],
    [210.0, 73.5],
    [240.0, 73.5],
    [300.0, 73.5],
    [360.0, 73.5],
    [176.0, 40.0],
    [192.0, 40.0],
    [-158.0, 30.0],
    [245.0, 30.0],
  ];
  const lampPoles = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.08, 0.12, 6.2, 8),
    blackFrameMat,
    streetLampCoords.length
  );
  const lampArms = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.7, 0.09, 0.12),
    blackFrameMat,
    streetLampCoords.length
  );
  const lampHeads = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.42, 0.08, 0.24),
    streetLampGlowMat,
    streetLampCoords.length * 2
  );
  let headIdx = 0;
  streetLampCoords.forEach(([lx, lz], idx) => {
    archDummy.rotation.set(0, 0, 0);
    archDummy.scale.setScalar(1);

    archDummy.position.set(lx, 3.1, lz);
    archDummy.updateMatrix();
    lampPoles.setMatrixAt(idx, archDummy.matrix);

    archDummy.position.set(lx, 6.18, lz);
    archDummy.updateMatrix();
    lampArms.setMatrixAt(idx, archDummy.matrix);

    [-0.75, 0.75].forEach((ox) => {
      archDummy.position.set(lx + ox, 6.12, lz);
      archDummy.updateMatrix();
      lampHeads.setMatrixAt(headIdx++, archDummy.matrix);
    });
  });
  lampPoles.instanceMatrix.needsUpdate = true;
  lampPoles.computeBoundingSphere();
  lampArms.instanceMatrix.needsUpdate = true;
  lampArms.computeBoundingSphere();
  lampHeads.instanceMatrix.needsUpdate = true;
  lampHeads.computeBoundingSphere();
  group.add(lampPoles);
  group.add(lampArms);
  group.add(lampHeads);

  // Volumetric Streetlamp Cones & Warm Asphalt Light Pools
  const lampConeGeo = new THREE.CylinderGeometry(0.18, 2.35, 5.8, 16, 1, true);
  const lampBeamInst = new THREE.InstancedMesh(lampConeGeo, streetLampBeamMat, streetLampCoords.length * 2);
  const lampPoolGeo = new THREE.PlaneGeometry(7.2, 7.2);
  const lampPoolInst = new THREE.InstancedMesh(lampPoolGeo, streetLampPoolMat, streetLampCoords.length);
  let beamIdx = 0;
  streetLampCoords.forEach(([lx, lz], idx) => {
    [-0.75, 0.75].forEach((ox) => {
      archDummy.position.set(lx + ox, 3.12, lz);
      archDummy.rotation.set(0, 0, 0);
      archDummy.scale.setScalar(1);
      archDummy.updateMatrix();
      lampBeamInst.setMatrixAt(beamIdx++, archDummy.matrix);
    });
    const poolY = lz >= 60 ? -0.078 : lz > 13.5 ? 0.015 : 0.03;
    archDummy.position.set(lx, poolY, lz);
    archDummy.rotation.set(-Math.PI / 2, 0, 0);
    archDummy.scale.setScalar(1);
    archDummy.updateMatrix();
    lampPoolInst.setMatrixAt(idx, archDummy.matrix);
  });
  lampBeamInst.instanceMatrix.needsUpdate = true;
  lampBeamInst.computeBoundingSphere();
  lampPoolInst.instanceMatrix.needsUpdate = true;
  lampPoolInst.computeBoundingSphere();
  group.add(lampBeamInst);
  group.add(lampPoolInst);

  // Shared Horizon Silhouettes Material & Distant Makkah Royal Clock Tower
  const skyBlockMat = new THREE.MeshStandardMaterial({ color: 0x161923, roughness: 0.88 });
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffc864,
    emissiveIntensity: 0.85,
  });

  // Sculpted Hijaz / Makkah Mountain Range across the Horizon behind the Highways (No opposite restaurants)
  const mountainBasaltMat = new THREE.MeshStandardMaterial({
    color: 0x242632,
    roughness: 0.94,
    metalness: 0.04,
    flatShading: true,
  });
  const mountainRidgeMat = new THREE.MeshStandardMaterial({
    color: 0x353139,
    roughness: 0.91,
    metalness: 0.03,
    flatShading: true,
  });
  const mountainFoothillMat = new THREE.MeshStandardMaterial({
    color: 0x2d2930,
    roughness: 0.96,
    metalness: 0.02,
    flatShading: true,
  });

  const buildCraggyPeakGeometry = (radius: number, height: number, seed: number) => {
    const geo = new THREE.ConeGeometry(radius, height, 9, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const normY = (vy + height * 0.5) / height; // 0 at base -> 1 at peak
      if (normY > 0.05 && normY < 0.97) {
        const wobble =
          Math.sin(vx * 0.14 + seed * 1.7) * 0.16 +
          Math.cos(vz * 0.16 - seed * 2.3) * 0.14;
        const scaleXZ = 1 + wobble * (1 - normY * 0.35);
        pos.setX(i, vx * scaleXZ);
        pos.setZ(i, vz * scaleXZ);
        pos.setY(i, vy + Math.sin(vx * 0.21 + vz * 0.19 + seed) * height * 0.055);
      } else if (normY >= 0.97) {
        pos.setX(i, Math.sin(seed * 3.1) * radius * 0.14);
        pos.setZ(i, Math.cos(seed * 2.7) * radius * 0.12);
      }
    }
    geo.computeVertexNormals();
    return geo;
  };

  const buildMountainMassif = (
    cx: number,
    cz: number,
    baseRadius: number,
    peakHeight: number,
    seed: number,
    primaryMat: THREE.Material,
    secondaryMat: THREE.Material
  ) => {
    const mGroup = new THREE.Group();
    mGroup.position.set(cx, -0.17, cz);

    const mainMesh = new THREE.Mesh(
      buildCraggyPeakGeometry(baseRadius, peakHeight, seed),
      primaryMat
    );
    mainMesh.position.y = peakHeight * 0.5;
    mainMesh.rotation.y = seed * 0.7;
    mGroup.add(mainMesh);

    const leftSpurH = peakHeight * 0.72;
    const leftSpur = new THREE.Mesh(
      buildCraggyPeakGeometry(baseRadius * 0.78, leftSpurH, seed + 2.1),
      secondaryMat
    );
    leftSpur.position.set(-baseRadius * 0.56, leftSpurH * 0.5, baseRadius * 0.16);
    leftSpur.rotation.y = seed * 1.1;
    mGroup.add(leftSpur);

    const rightSpurH = peakHeight * 0.66;
    const rightSpur = new THREE.Mesh(
      buildCraggyPeakGeometry(baseRadius * 0.74, rightSpurH, seed + 4.3),
      secondaryMat
    );
    rightSpur.position.set(baseRadius * 0.58, rightSpurH * 0.5, -baseRadius * 0.12);
    rightSpur.rotation.y = seed * 1.9;
    mGroup.add(rightSpur);

    const frontTalusH = peakHeight * 0.38;
    const frontTalus = new THREE.Mesh(
      buildCraggyPeakGeometry(baseRadius * 0.62, frontTalusH, seed + 6.7),
      mountainFoothillMat
    );
    frontTalus.position.set(Math.sin(seed) * baseRadius * 0.24, frontTalusH * 0.5, -baseRadius * 0.48);
    mGroup.add(frontTalus);

    group.add(mGroup);
  };

  // Expanded Makkah Mountain Range across the Horizon behind the 8-Lane Highway & Viaduct
  [
    { x: -310, z: 196, r: 62, h: 66, s: 0.9 },
    { x: -245, z: 184, r: 54, h: 58, s: 1.4 },
    { x: -182, z: 178, r: 48, h: 52, s: 2.4 },
    { x: -116, z: 182, r: 44, h: 44, s: 3.6 },
    { x: -56, z: 192, r: 38, h: 38, s: 4.8 },
    // Scenic low saddle behind Clock Tower (X = +14, Z = 216) so the tower silhouette stands proud
    { x: 14, z: 268, r: 52, h: 32, s: 5.5 },
    { x: 76, z: 194, r: 42, h: 42, s: 6.3 },
    { x: 136, z: 182, r: 46, h: 54, s: 7.4 },
    { x: 204, z: 178, r: 52, h: 60, s: 8.6 },
    { x: 274, z: 186, r: 58, h: 64, s: 9.8 },
    { x: 344, z: 198, r: 64, h: 70, s: 10.6 },
    // Far Horizon Ridge Layer & Valley Foothills on West/East Flanks
    { x: -260, z: 256, r: 68, h: 72, s: 11.1 },
    { x: -146, z: 252, r: 62, h: 64, s: 12.3 },
    { x: 112, z: 254, r: 60, h: 62, s: 13.5 },
    { x: 228, z: 252, r: 64, h: 68, s: 14.7 },
    { x: 326, z: 262, r: 68, h: 74, s: 15.2 },
    { x: -275, z: 125, r: 34, h: 28, s: 15.9 },
    { x: 320, z: 128, r: 34, h: 30, s: 17.1 },
  ].forEach((m, idx) => {
    buildMountainMassif(
      m.x,
      m.z,
      m.r,
      m.h,
      m.s,
      idx % 2 === 0 ? mountainBasaltMat : mountainRidgeMat,
      idx % 2 === 0 ? mountainRidgeMat : mountainBasaltMat
    );
  });

  // =========================================================================
  // SIDE-TO-SIDE URBAN APARTMENTS & COMMERCIAL TOWERS (with Solid Colliders!)
  // =========================================================================
  const aptFacadeMats = ([0, 1, 2, 3] as const).map((variant) => {
    const tex = createApartmentFacadeTexture(anisotropy, variant);
    return new THREE.MeshStandardMaterial({
      map: tex,
      emissive: variant === 2 ? 0xbae6fd : 0xfbbf24,
      emissiveMap: tex,
      emissiveIntensity: variant === 2 ? 0.14 : 0.16,
      roughness: variant === 2 ? 0.34 : 0.74,
      metalness: variant === 2 ? 0.45 : 0.08,
    });
  });
  const aptRoofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 });
  const aptPlinthMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82 });
  const aptAcMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55, metalness: 0.35 });
  const cityAptTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });

  const buildApartmentBlock = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    variant: 0 | 1 | 2 | 3,
    registerSolid = true
  ) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(cx, 0, cz);

    // Ground-floor stone podium plinth
    const plinthH = Math.min(3.4, h * 0.22);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, plinthH, d + 0.5), aptPlinthMat);
    plinth.position.y = plinthH * 0.5;
    bGroup.add(plinth);

    // Main multi-story facade body
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), aptFacadeMats[variant]);
    body.position.y = h * 0.5;
    bGroup.add(body);

    // Roof parapet cornice & deck
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.7, d + 0.6), cityAptTrimMat);
    cornice.position.y = h + 0.2;
    bGroup.add(cornice);
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 0.4, d - 0.6), aptRoofMat);
    roofDeck.position.y = h + 0.3;
    bGroup.add(roofDeck);

    // Stairwell bulkhead & rooftop AC units
    const bulk = new THREE.Mesh(new THREE.BoxGeometry(Math.min(4.2, w * 0.28), 2.3, Math.min(4.2, d * 0.32)), aptPlinthMat);
    bulk.position.set(-w * 0.18, h + 1.4, 0);
    bGroup.add(bulk);
    const ac = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 1.4), aptAcMat);
    ac.position.set(w * 0.22, h + 0.85, d * 0.12);
    bGroup.add(ac);

    group.add(bGroup);
    if (registerSolid) {
      registerBoxCollider(cx, cz, w + 0.5, d + 0.5);
    }
  };

  // 1. Continuous South-Side Apartment Avenue behind the Rear Service Lane (Z = -41..-54)
  let bSeed = 0;
  for (let bx = -335; bx <= 425; bx += 22) {
    // Keep clean small side alleys every ~4 buildings
    const w = bSeed % 3 === 0 ? 19.6 : 18.2;
    const d = 14.5 + (bSeed % 3) * 1.4;
    const h = 16 + ((bSeed * 7) % 19);
    const variant = ((bSeed + 1) % 4) as 0 | 1 | 2 | 3;
    buildApartmentBlock(bx, -41.5, w, d, h, variant, true);
    bSeed += 1;
  }

  // 2. West District Side-to-Side Apartments (X = -380..-178, North & South of frontage lane)
  for (let bx = -375; bx <= -180; bx += 22) {
    if (Math.abs(bx - -265) < 16) continue; // Keep Outer West Avenue (-265) clear!
    const h = 15 + ((Math.abs(bx) * 3) % 18);
    const variant = (bSeed % 4) as 0 | 1 | 2 | 3;
    buildApartmentBlock(bx, 38.0, 19.2, 14.0, h, variant, true);
    buildApartmentBlock(bx, -2.5, 19.0, 13.5, h + 6, ((variant + 2) % 4) as 0 | 1 | 2 | 3, true);
    bSeed += 1;
  }

  // 3. East District Side-to-Side Apartments (continuing east beside Noor Al-Makkah Residences!)
  for (let bx = 216; bx <= 450; bx += 22) {
    if (Math.abs(bx - 245) < 16 || Math.abs(bx - 335) < 16) continue; // Keep Connector Avenues clear!
    const h = 17 + ((bx * 5) % 20);
    const variant = (bSeed % 4) as 0 | 1 | 2 | 3;
    buildApartmentBlock(bx, 38.0, 19.4, 14.2, h, variant, true);
    buildApartmentBlock(bx, -2.5, 19.2, 13.6, h + 5, ((variant + 1) % 4) as 0 | 1 | 2 | 3, true);
    bSeed += 1;
  }

  // 4. North Corridor Side-to-Side Mid-Rise & Tower Row (between Makkah Highway & Viaduct, Z = 104)
  // Leaves a scenic wide framing gap (-28..+56) straight to the Abraj Al-Bait Clock Tower!
  for (let bx = -390; bx <= 460; bx += 24) {
    if (bx > -36 && bx < 64) continue;
    const h = 18 + ((Math.abs(bx) * 3) % 26);
    const variant = (bSeed % 4) as 0 | 1 | 2 | 3;
    buildApartmentBlock(bx, 105.0, 20.5, 13.5, h, variant, false);
    bSeed += 1;
  }

  // =========================================================================
  // MONUMENTAL MAKKAH ROYAL CLOCK TOWER (ABRAJ AL-BAIT) — ULTRA-REALISTIC
  // =========================================================================
  const clockTowerGroup = new THREE.Group();
  clockTowerGroup.position.set(14, 0, 218);
  clockTowerGroup.scale.setScalar(1.38);

  const ctStoneMat = new THREE.MeshStandardMaterial({
    color: 0xd8cfc2,
    roughness: 0.62,
    metalness: 0.08,
  });
  const ctDarkStoneMat = new THREE.MeshStandardMaterial({
    color: 0x8c8273,
    roughness: 0.72,
    metalness: 0.1,
  });
  const ctEmeraldGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0b4b38,
    emissive: 0x047857,
    emissiveIntensity: 0.32,
    roughness: 0.22,
    metalness: 0.68,
  });
  const ctGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    emissive: 0xb45309,
    emissiveIntensity: 0.22,
    metalness: 0.85,
    roughness: 0.22,
  });
  const ctGoldGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.05,
    metalness: 0.75,
    roughness: 0.2,
  });
  const ctEmeraldGlowMat = new THREE.MeshStandardMaterial({
    color: 0x6ee7b7,
    emissive: 0x10b981,
    emissiveIntensity: 1.55,
    roughness: 0.25,
  });
  const ctDialTex = createMakkahClockDialTexture(anisotropy);
  const ctDialMat = new THREE.MeshStandardMaterial({
    map: ctDialTex,
    emissive: 0xd1fae5,
    emissiveMap: ctDialTex,
    emissiveIntensity: 1.25,
    roughness: 0.22,
    metalness: 0.12,
  });
  const ctTowerFacadeTex = createApartmentFacadeTexture(anisotropy, 3);
  const ctWingMat = new THREE.MeshStandardMaterial({
    map: ctTowerFacadeTex,
    emissive: 0xfde68a,
    emissiveMap: ctTowerFacadeTex,
    emissiveIntensity: 0.18,
    roughness: 0.56,
    metalness: 0.18,
  });

  // Grand Podium Base & Stepped Terraces
  const ctPodium = new THREE.Mesh(new THREE.BoxGeometry(62, 14, 34), ctDarkStoneMat);
  ctPodium.position.y = 7;
  clockTowerGroup.add(ctPodium);
  const ctPodiumCrown = new THREE.Mesh(new THREE.BoxGeometry(64, 1.4, 36), ctGoldMat);
  ctPodiumCrown.position.y = 14.3;
  clockTowerGroup.add(ctPodiumCrown);

  // Flanking Paired Residential Wing Towers (Hajar & Zamzam style!)
  [-21, 21].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(15, 42, 22), ctWingMat);
    wing.position.set(wx, 21, 2);
    clockTowerGroup.add(wing);
    const wingTop = new THREE.Mesh(new THREE.BoxGeometry(12.2, 10, 18.5), ctStoneMat);
    wingTop.position.set(wx, 46, 2);
    clockTowerGroup.add(wingTop);
    const wingCap = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.2, 19.5), ctGoldMat);
    wingCap.position.set(wx, 51.4, 2);
    clockTowerGroup.add(wingCap);
    // Pointed decorative corner crowns
    [-5.2, 5.2].forEach((cx) => {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4.2, 6), ctGoldMat);
      finial.position.set(wx + cx, 54.1, -6.2);
      clockTowerGroup.add(finial);
    });
  });

  // Central Royal Tower Lower & Upper Stepped Shafts
  const ctLowerShaft = new THREE.Mesh(new THREE.BoxGeometry(24, 36, 24), ctWingMat);
  ctLowerShaft.position.y = 32;
  clockTowerGroup.add(ctLowerShaft);

  // Sculpted stone vertical corner pilasters on main shaft
  [-11.8, 11.8].forEach((px) => {
    [-11.8, 11.8].forEach((pz) => {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(2.6, 48, 2.6), ctStoneMat);
      pilaster.position.set(px, 38, pz);
      clockTowerGroup.add(pilaster);
    });
  });

  // Upper Setback Gallery & Illuminated Emerald Mashrabiya Band
  const ctUpperShaft = new THREE.Mesh(new THREE.BoxGeometry(19.6, 16, 19.6), ctStoneMat);
  ctUpperShaft.position.y = 56;
  clockTowerGroup.add(ctUpperShaft);
  const ctGalleryBand = new THREE.Mesh(new THREE.BoxGeometry(20.6, 1.8, 20.6), ctEmeraldGlowMat);
  ctGalleryBand.position.y = 50.2;
  clockTowerGroup.add(ctGalleryBand);
  const ctGoldFrieze = new THREE.Mesh(new THREE.BoxGeometry(21.2, 1.1, 21.2), ctGoldMat);
  ctGoldFrieze.position.y = 63.4;
  clockTowerGroup.add(ctGoldFrieze);

  // Four-Sided Giant Clock Head Housing
  const ctClockHead = new THREE.Mesh(new THREE.BoxGeometry(18.6, 18.6, 18.6), ctEmeraldGlassMat);
  ctClockHead.position.y = 73.2;
  clockTowerGroup.add(ctClockHead);

  // Framing gold corner pilasters around Clock Head
  [-9.3, 9.3].forEach((px) => {
    [-9.3, 9.3].forEach((pz) => {
      const cPil = new THREE.Mesh(new THREE.BoxGeometry(1.8, 19.6, 1.8), ctGoldMat);
      cPil.position.set(px, 73.2, pz);
      clockTowerGroup.add(cPil);
    });
  });

  // 4 High-Resolution Illuminated Royal Clock Dials (North, South, East, West)
  const dialGeo = new THREE.PlaneGeometry(15.2, 15.2);
  const dialConfigs: Array<{ x: number; z: number; ry: number }> = [
    { x: 0, z: -9.42, ry: Math.PI },
    { x: 0, z: 9.42, ry: 0 },
    { x: -9.42, z: 0, ry: -Math.PI / 2 },
    { x: 9.42, z: 0, ry: Math.PI / 2 },
  ];
  dialConfigs.forEach((dc) => {
    const face = new THREE.Mesh(dialGeo, ctDialMat);
    face.position.set(dc.x, 73.2, dc.z);
    face.rotation.y = dc.ry;
    clockTowerGroup.add(face);
  });

  // Ornate Upper Cornice & Emerald Accent Ring above Clock Dials
  const ctUpperCrown = new THREE.Mesh(new THREE.BoxGeometry(21.4, 1.5, 21.4), ctGoldMat);
  ctUpperCrown.position.y = 83.2;
  clockTowerGroup.add(ctUpperCrown);
  const ctEmeraldCrown = new THREE.Mesh(new THREE.BoxGeometry(19.8, 0.9, 19.8), ctEmeraldGlowMat);
  ctEmeraldCrown.position.y = 84.5;
  clockTowerGroup.add(ctEmeraldCrown);

  // Octagonal Observation Lantern, Louvered Cupola & Tapered Spire
  const ctLantern = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.6, 8.5, 8), ctStoneMat);
  ctLantern.position.y = 89.2;
  clockTowerGroup.add(ctLantern);
  const ctLanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.0, 4.2, 8), ctEmeraldGlassMat);
  ctLanternGlass.position.y = 95.4;
  clockTowerGroup.add(ctLanternGlass);
  const ctCupola = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 6.2, 10.5, 12), ctGoldMat);
  ctCupola.position.y = 102.6;
  clockTowerGroup.add(ctCupola);
  const ctDeckRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.42, 8, 24), ctEmeraldGlowMat);
  ctDeckRing.rotation.x = Math.PI / 2;
  ctDeckRing.position.y = 100.4;
  clockTowerGroup.add(ctDeckRing);

  // Tall Slender Pinnacle Spire
  const ctSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 2.2, 16.5, 12), ctGoldGlowMat);
  ctSpire.position.y = 115.6;
  clockTowerGroup.add(ctSpire);
  const ctOrb = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 12), ctGoldGlowMat);
  ctOrb.position.y = 123.6;
  clockTowerGroup.add(ctOrb);

  // Iconic Sculpted 3D Golden Crescent Moon Finial
  const ctCrescent = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.68, 10, 24, Math.PI * 1.48),
    ctGoldGlowMat
  );
  ctCrescent.position.y = 128.4;
  ctCrescent.rotation.z = Math.PI * 0.72;
  clockTowerGroup.add(ctCrescent);

  // Aviation Red Beacons & Subtle Twin Skyward Beams
  const beaconGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: 0xef4444,
    emissiveIntensity: 2.2,
  });
  const ctBeaconTop = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 10), beaconGlowMat);
  ctBeaconTop.position.y = 132.4;
  clockTowerGroup.add(ctBeaconTop);
  [-10.2, 10.2].forEach((bx) => {
    const bSide = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), beaconGlowMat);
    bSide.position.set(bx, 84.8, -9.8);
    clockTowerGroup.add(bSide);
  });

  const skyBeamMat = new THREE.MeshBasicMaterial({
    color: 0xd1fae5,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  [-2.6, 2.6].forEach((sx) => {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 3.2, 68, 10, 1, true), skyBeamMat);
    beam.position.set(sx, 134, 0);
    clockTowerGroup.add(beam);
  });

  group.add(clockTowerGroup);

  // =========================================================================
  // FESTIVAL & HOLIDAY 3D DECORATION GROUPS (Pre-staged, toggled via visible)
  // =========================================================================

  const festGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.72,
    metalness: 0.78,
    roughness: 0.22,
  });
  const festGreenGlowMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x16a34a,
    emissiveIntensity: 1.55,
    roughness: 0.25,
  });
  const festAmberGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.75,
    roughness: 0.2,
  });
  const festPurpleGlowMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x9333ea,
    emissiveIntensity: 1.75,
    roughness: 0.25,
  });
  const festWhiteGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf8fafc,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });

  const addCanopyBulbRow = (
    parent: THREE.Group,
    mats: THREE.Material[],
    y = 4.18,
    z = 8.48,
    xStart = -4.3,
    xEnd = 4.3,
    step = 0.66
  ) => {
    const bulbGeo = new THREE.SphereGeometry(0.068, 8, 6);
    const wireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
    const wire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, xEnd - xStart, 6),
      wireMat
    );
    wire.rotation.z = Math.PI / 2;
    wire.position.set((xStart + xEnd) * 0.5, y + 0.05, z);
    parent.add(wire);
    let idx = 0;
    for (let bx = xStart; bx <= xEnd + 0.01; bx += step) {
      const bulb = new THREE.Mesh(bulbGeo, mats[idx % mats.length]);
      bulb.position.set(bx, y - 0.04 * Math.sin((idx % 3) * 0.6), z);
      parent.add(bulb);
      idx++;
    }
  };

  // 1. NORMAL GROUP (Empty)
  const normalFestGroup = new THREE.Group();
  normalFestGroup.visible = false;

  // 2. EID MUBARAK GROUP
  const eidGroup = new THREE.Group();
  eidGroup.visible = false;
  const buildCrescentPedestal = (x: number, y: number, z: number, scale = 1.0) => {
    const cg = new THREE.Group();
    cg.position.set(x, y, z);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.56, 0.65, 12),
      new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.35 })
    );
    base.position.y = 0.32;
    cg.add(base);
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.11, 10, 20, Math.PI * 1.38),
      festGoldMat
    );
    arc.position.y = 1.45;
    arc.rotation.z = Math.PI * 0.72;
    cg.add(arc);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), festAmberGlowMat);
    star.position.set(0.28, 1.65, 0);
    cg.add(star);
    cg.scale.setScalar(scale);
    return cg;
  };
  eidGroup.add(buildCrescentPedestal(-5.05, 0, 10.6, 1.1));
  eidGroup.add(buildCrescentPedestal(5.15, 0, 10.6, 1.1));
  eidGroup.add(buildCrescentPedestal(0.85, 1.0, 0.65, 0.36));
  const eidBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.85),
    new THREE.MeshBasicMaterial({
      map: makeBannerTexture('EID MUBARAK', '#064e3b', '#facc15', '#ffffff', 'عيد مبارك · ARBISH BITES'),
    })
  );
  eidBanner.position.set(0, 4.82, 8.66);
  eidGroup.add(eidBanner);
  addCanopyBulbRow(eidGroup, [festGreenGlowMat, festGoldMat, festWhiteGlowMat]);
  addCanopyBulbRow(eidGroup, [festGoldMat, festGreenGlowMat], 5.36, 3.08, -4.1, 2.85, 0.7);
  group.add(eidGroup);

  // 3. RAMADAN NIGHTS GROUP
  const ramadanGroup = new THREE.Group();
  ramadanGroup.visible = false;
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    metalness: 0.8,
    roughness: 0.25,
  });
  const buildFanoosLantern = (x: number, y: number, z: number, scale = 1.0) => {
    const fg = new THREE.Group();
    fg.position.set(x, y, z);
    const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 6), brassMat);
    topCap.position.y = 0.42;
    fg.add(topCap);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.34, 6), festAmberGlowMat);
    glass.position.y = 0.16;
    fg.add(glass);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.1, 6), brassMat);
    base.position.y = -0.05;
    fg.add(base);
    fg.scale.setScalar(scale);
    return fg;
  };
  [
    [-3.8, 3.45, 8.5],
    [-1.8, 3.45, 8.5],
    [1.8, 3.45, 8.5],
    [3.8, 3.45, 8.5],
    [-5.05, 0.08, 10.6],
    [5.15, 0.08, 10.6],
    [-2.5, 5.95, 1.5],
    [1.9, 5.95, 1.5],
  ].forEach(([fx, fy, fz]) => {
    ramadanGroup.add(buildFanoosLantern(fx, fy, fz, fy < 1 ? 1.45 : 1.0));
  });
  const ramadanBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.85),
    new THREE.MeshBasicMaterial({
      map: makeBannerTexture('RAMADAN KAREEM', '#1e1b4b', '#f59e0b', '#fef08a', 'رمضان كريم · MAKKAH NIGHTS'),
    })
  );
  ramadanBanner.position.set(0, 4.82, 8.66);
  ramadanGroup.add(ramadanBanner);
  addCanopyBulbRow(ramadanGroup, [festAmberGlowMat, festPurpleGlowMat, festGoldMat]);
  addCanopyBulbRow(ramadanGroup, [festAmberGlowMat, festGoldMat], 5.36, 3.08, -4.1, 2.85, 0.7);
  group.add(ramadanGroup);

  // 4. SHERU BITES ROYAL LION TAKEOVER GROUP
  const sheruGroup = new THREE.Group();
  sheruGroup.visible = false;
  const sheruObsidianMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.28,
    metalness: 0.45,
  });
  const buildSheruTrophyPedestal = (x: number, y: number, z: number, scale = 1.0) => {
    const sg = new THREE.Group();
    sg.position.set(x, y, z);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.54, 0.68, 12),
      sheruObsidianMat
    );
    base.position.y = 0.34;
    sg.add(base);
    const goldRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.04, 8, 20),
      festGoldMat
    );
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = 0.68;
    sg.add(goldRing);
    const crestOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), festGoldMat);
    crestOrb.position.y = 1.15;
    sg.add(crestOrb);
    const crownHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.032, 8, 20),
      festAmberGlowMat
    );
    crownHalo.position.y = 1.15;
    sg.add(crownHalo);
    sg.scale.setScalar(scale);
    return sg;
  };
  sheruGroup.add(buildSheruTrophyPedestal(-5.05, 0, 10.6, 1.08));
  sheruGroup.add(buildSheruTrophyPedestal(5.15, 0, 10.6, 1.08));
  sheruGroup.add(buildSheruTrophyPedestal(0.85, 1.0, 0.65, 0.34));
  const sheruBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 0.86),
    new THREE.MeshBasicMaterial({
      map: makeBannerTexture('SHERU BITES', '#09090b', '#facc15', '#ffffff', 'ROYAL LION KITCHEN · MAKKAH'),
    })
  );
  sheruBanner.position.set(0, 4.82, 8.66);
  sheruGroup.add(sheruBanner);
  addCanopyBulbRow(sheruGroup, [festGoldMat, festWhiteGlowMat, festAmberGlowMat]);
  addCanopyBulbRow(sheruGroup, [festGoldMat, festWhiteGlowMat], 5.36, 3.08, -4.1, 2.85, 0.7);
  group.add(sheruGroup);

  const festivalGroups: Record<FestivalThemeId, THREE.Group> = {
    normal: normalFestGroup,
    eid: eidGroup,
    ramadan: ramadanGroup,
    sheru: sheruGroup,
  };

  return {
    group,
    leftDoorPivot,
    rightDoorPivot,
    bathroomDoorPivot,
    storageExitDoorPivot,
    storageBroomMesh,
    signMesh,
    skyUniforms,
    starsMat,
    sunDisc,
    moonDisc,
    streetLampGlowMat,
    streetLampBeamMat,
    streetLampPoolMat,
    carHeadlightBeamMat,
    carTaillightPoolMat,
    beaconGlowMat,
    skylineWindowMat: winGlowMat,
    facadeSignMat,
    bladeSignMat,
    canopyLedMat,
    exteriorRedGlowMat,
    exteriorBlueGlowMat,
    columnBeamMats,
    lanternMat,
    neighborSignMat,
    fountainGlowMat,
    asphaltMat,
    sidewalkMat,
    cloudGroup,
    cloudMat,
    rainSystem,
    rainPositions,
    trafficCars,
    dropOffCar,
    playerCar,
    deliveryBikes,
    homeDoorPivot,
    homeParkingBeacon,
    homeParkingArrow,
    homeBedBeacon,
    homeBedArrow,
    workParkingBeacon,
    workParkingArrow,
    festivalGroups,
    festivalParticleSystem,
    festivalParticlePositions,
    festivalParticleColors,
    festivalParticleMat,
    neighborDoors,
    cityColliders,
  };
}

export interface KitchenAndDiningRefs {
  group: THREE.Group;
  grillPatties: Array<THREE.Group | null>;
  grillSlotAnchors: THREE.Vector3[];
  grillProgressBars: THREE.Mesh[];
  bunSlotMesh: THREE.Group | null;
  bunToasterAnchor: THREE.Vector3;
  fryerBaskets: THREE.Group[];
  fryerOilMeshes: THREE.Mesh[];
  fryerProgressBars: THREE.Mesh[];
  fryerSlotAnchors: THREE.Vector3[];
  assemblyAnchor: THREE.Group;
  ticketRailGroup: THREE.Group;
  registerScreenMat: THREE.MeshStandardMaterial;
  serveMatGlow: THREE.MeshStandardMaterial;
  onlineTabletScreenMat: THREE.MeshStandardMaterial;
  onlineDispatchGlow: THREE.MeshStandardMaterial;
  onlineDeliveryBag: THREE.Group;
  counterGatePivot: THREE.Group;
}

export function buildKitchenAndDining(
  anisotropy: number,
  isLightweight = false
): KitchenAndDiningRefs {
  const group = new THREE.Group();

  const brushedMetal = createBrushedMetalTextures(anisotropy);
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xc9cdd4,
    bumpMap: brushedMetal.bumpMap,
    roughnessMap: brushedMetal.roughnessMap,
    bumpScale: 0.006,
    metalness: 0.88,
    roughness: 0.45,
    envMapIntensity: 1.25,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x2a2d34,
    metalness: 0.72,
    roughness: 0.34,
  });
  const counterBaseMat = new THREE.MeshStandardMaterial({
    color: 0x1e2025,
    roughness: 0.65,
    metalness: 0.14,
  });
  const quartzTopMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f3ef,
    roughness: 0.2,
    metalness: 0.05,
    clearcoat: 0.35,
    clearcoatRoughness: 0.18,
  });
  const redAccentMat = new THREE.MeshStandardMaterial({
    color: 0xd91b1b,
    roughness: 0.32,
    metalness: 0.2,
  });

  // =========================================================================
  // 1. GROUND FLOOR OPEN ORDER & PICKUP LOBBY (All downstairs tables removed)
  // =========================================================================

  // =========================================================================
  // 2. FRONT ORDER & PICKUP COUNTER (Z = +0.65, X = -4.58 to +1.24)
  //    + HINGED STAFF COUNTER GATE (X = +1.26..+2.28 meeting Back Kitchen Divider)
  // =========================================================================
  const frontCounter = new THREE.Group();
  frontCounter.position.set(0, 0, 0.65);

  // Fluted Light-Oak Front Counter with Glowing Red Under-Lip LED
  const frontWoodMat = new THREE.MeshStandardMaterial({
    map: createWoodSlatTexture(anisotropy),
    roughness: 0.56,
    metalness: 0.04,
  });

  const counterBody = new THREE.Mesh(new THREE.BoxGeometry(5.82, 0.92, 0.82), frontWoodMat);
  counterBody.position.set(-1.67, 0.46, 0);
  counterBody.castShadow = true;
  counterBody.receiveShadow = true;
  frontCounter.add(counterBody);

  // Signature Crimson-Red LED Accent Strip along Upper Counter Lip
  const counterStripe = new THREE.Mesh(
    new THREE.BoxGeometry(5.84, 0.05, 0.86),
    new THREE.MeshStandardMaterial({
      color: 0xff2b2b,
      emissive: 0xff1111,
      emissiveIntensity: 1.7,
    })
  );
  counterStripe.position.set(-1.67, 0.9, 0);
  frontCounter.add(counterStripe);

  // Base Plinth Strip
  const toeLed = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.04, 0.85),
    new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.6,
    })
  );
  toeLed.position.set(-1.67, 0.025, 0);
  frontCounter.add(toeLed);

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.07, 0.9), quartzTopMat);
  counterTop.position.set(-1.67, 0.955, 0);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  frontCounter.add(counterTop);

  // Black Perforated Metal Mesh Overhead Valance across Counter Pass
  const perfMeshTex = createCounterPerforatedMeshTexture(anisotropy);
  const perfMeshMat = new THREE.MeshStandardMaterial({
    map: perfMeshTex,
    transparent: true,
    alphaTest: 0.25,
    roughness: 0.52,
    metalness: 0.65,
    side: THREE.DoubleSide,
  });
  const perfValance = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 0.92), perfMeshMat);
  perfValance.position.set(-1.13, 3.58, -0.22);
  frontCounter.add(perfValance);

  // Slim matte-black structural frame bars around the perforated valance + vertical struts
  const valanceTopRail = new THREE.Mesh(new THREE.BoxGeometry(6.96, 0.055, 0.06), darkSteelMat);
  valanceTopRail.position.set(-1.13, 4.02, -0.22);
  frontCounter.add(valanceTopRail);
  const valanceBotRail = new THREE.Mesh(new THREE.BoxGeometry(6.96, 0.055, 0.06), darkSteelMat);
  valanceBotRail.position.set(-1.13, 3.12, -0.22);
  frontCounter.add(valanceBotRail);
  [-4.58, -2.55, -0.55, 1.35, 2.32].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.96, 0.06), darkSteelMat);
    strut.position.set(sx, 3.57, -0.22);
    frontCounter.add(strut);
  });

  // Blue/Indigo Cove Accent LED Strip along Right Edge of Perforated Valance
  const rightCoveLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.96, 0.05),
    new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x4f46e5,
      emissiveIntensity: 2.6,
    })
  );
  rightCoveLed.position.set(2.33, 3.57, -0.2);
  frontCounter.add(rightCoveLed);
  if (!isLightweight) {
    const rightCoveGlow = new THREE.PointLight(0x4f46e5, 0.95, 3.4);
    rightCoveGlow.position.set(2.28, 3.45, -0.05);
    frontCounter.add(rightCoveGlow);
  }

  // 4 Bright White Backlit Digital TV Menu Screens
  (
    [
      { x: -3.35, variant: 'screen1' },
      { x: -2.15, variant: 'screen2' },
      { x: -0.95, variant: 'screen3' },
      { x: 0.25, variant: 'screen4' },
    ] as const
  ).forEach((tv) => {
    const tvGroup = new THREE.Group();
    tvGroup.position.set(tv.x, 2.74, -0.2);
    tvGroup.rotation.x = 0.06;

    const tvHousing = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.5, 0.05), darkSteelMat);
    tvGroup.add(tvHousing);

    const tvTex = createCounterTvScreenTexture(anisotropy, tv.variant);
    const tvScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.44),
      new THREE.MeshStandardMaterial({
        map: tvTex,
        emissive: 0xffffff,
        emissiveMap: tvTex,
        emissiveIntensity: 0.92,
        roughness: 0.16,
      })
    );
    tvScreen.position.z = 0.028;
    tvGroup.add(tvScreen);

    // Ceiling suspension brackets connecting TV to valance rail
    [-0.26, 0.26].forEach((bx) => {
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.38, 0.032), darkSteelMat);
      mount.position.set(bx, 0.42, -0.01);
      tvGroup.add(mount);
    });

    frontCounter.add(tvGroup);
  });

  // Glowing Cursive Warm-Gold "Order" & "Pick Up" Neon Signs on Clear Acrylic Plates
  const acrylicBackingMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.12,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
  });
  const pickUpSignTex = createNeonScriptSignTexture(anisotropy, 'Pick Up', '#FDE047', true);
  const orderSignTex = createNeonScriptSignTexture(anisotropy, 'Order', '#FDE047', true);

  const orderPlate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.015), acrylicBackingMat);
  orderPlate.position.set(-2.65, 3.22, -0.14);
  frontCounter.add(orderPlate);
  const orderSignMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.28),
    new THREE.MeshBasicMaterial({ map: orderSignTex, transparent: true, side: THREE.DoubleSide })
  );
  orderSignMesh.position.set(-2.65, 3.22, -0.125);
  frontCounter.add(orderSignMesh);

  const pickUpPlate = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.3, 0.015), acrylicBackingMat);
  pickUpPlate.position.set(-0.95, 3.22, -0.14);
  frontCounter.add(pickUpPlate);
  const pickUpSignMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.28),
    new THREE.MeshBasicMaterial({ map: pickUpSignTex, transparent: true, side: THREE.DoubleSide })
  );
  pickUpSignMesh.position.set(-0.95, 3.22, -0.125);
  frontCounter.add(pickUpSignMesh);

  // Two Decorative Perforated Brass/Gold Cylindrical Cage Pendant Lamps beside "Order" & "Pick Up"
  const cageMat = new THREE.MeshStandardMaterial({
    map: perfMeshTex,
    color: 0xd4a373,
    transparent: true,
    alphaTest: 0.25,
    metalness: 0.72,
    roughness: 0.28,
    side: THREE.DoubleSide,
  });
  const cageBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff7ed,
    emissive: 0xffc864,
    emissiveIntensity: 1.8,
  });
  [-1.8, -0.1].forEach((px) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.24, 8), darkSteelMat);
    cord.position.set(px, 3.44, 0.04);
    frontCounter.add(cord);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.05, 14), darkSteelMat);
    cap.position.set(px, 2.83, 0.04);
    frontCounter.add(cap);

    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.24, 18, 1, true), cageMat);
    cage.position.set(px, 2.7, 0.04);
    frontCounter.add(cage);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), cageBulbMat);
    bulb.position.set(px, 2.7, 0.04);
    frontCounter.add(bulb);
  });

  // Concentric White Ceiling Diffusers + Downlights above Counter

  const counterVentWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const counterVentGapMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
  [
    [-3.1, 1.45],
    [0.2, 1.05],
    [2.6, 0.35],
  ].forEach(([vx, vz]) => {
    const ventGroup = new THREE.Group();
    ventGroup.position.set(vx, 3.99, vz);
    ventGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.24, 0.04, 22), counterVentWhiteMat));
    ventGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.046, 20), counterVentGapMat));
    ventGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.054, 18), counterVentWhiteMat));
    ventGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.064, 14), counterVentWhiteMat));
    frontCounter.add(ventGroup);
  });

  // Recessed Round Warm Ceiling Downlights above Counter
  const downlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfde68a,
    emissiveIntensity: 1.65,
  });
  [-3.4, -2.0, -0.6, 0.8].forEach((dx) => {
    const dl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 14), downlightMat);
    dl.position.set(dx, 4.02, 1.05);
    frontCounter.add(dl);
  });

  // White Ceiling Dome Security Camera + Silver Louvered Wall Diffuser + Left Permits
  const cctvDomeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.12, 0.05, 14),
    counterVentWhiteMat
  );
  cctvDomeBase.position.set(-3.95, 3.98, 1.12);
  frontCounter.add(cctvDomeBase);
  const cctvLensDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 10),
    darkSteelMat
  );
  cctvLensDome.position.set(-3.95, 3.93, 1.12);
  frontCounter.add(cctvLensDome);

  const wallDiffuser = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.56), steelMat);
  wallDiffuser.position.set(4.55, 3.2, 0.85);
  frontCounter.add(wallDiffuser);
  for (let ly = -0.11; ly <= 0.12; ly += 0.055) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.014, 0.48), darkSteelMat);
    slat.position.set(4.54, 3.2 + ly, 0.85);
    frontCounter.add(slat);
  }

  const permitTex = createPermitGridTexture(anisotropy);
  [0.52, 1.08].forEach((pz) => {
    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.48, 0.36), darkSteelMat);
    pFrame.position.set(-4.57, 2.08, pz);
    frontCounter.add(pFrame);
    const pFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.44),
      new THREE.MeshStandardMaterial({ map: permitTex, roughness: 0.4 })
    );
    pFace.rotation.y = Math.PI / 2;
    pFace.position.set(-4.55, 2.08, pz);
    frontCounter.add(pFace);
  });

  // POS Register at X = -2.45
  const posGroup = new THREE.Group();
  posGroup.position.set(-2.45, 0.99, 0);

  const posStand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), darkSteelMat);
  posStand.position.y = 0.12;
  posGroup.add(posStand);

  const posScreenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.28, 0.05), darkSteelMat);
  posScreenFrame.position.set(0, 0.3, 0);
  posScreenFrame.rotation.x = 0.42;
  posGroup.add(posScreenFrame);

  const registerScreenMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });

  const cashDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.36), darkSteelMat);
  cashDrawer.position.set(0, 0.045, 0);
  posGroup.add(cashDrawer);

  // Tip Jar with visible green bills inside
  const tipJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.085, 0.21, 14),
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.45,
      roughness: 0.1,
    })
  );
  tipJar.position.set(0.38, 0.105, 0.15);
  posGroup.add(tipJar);
  const tipCash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.085, 8),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 })
  );
  tipCash.position.set(0.38, 0.055, 0.15);
  posGroup.add(tipCash);

  tagInteractive(posGroup, {
    id: 'register',
    kind: 'register',
    label: 'Order Register (Take Customer Order)',
  });
  frontCounter.add(posGroup);

  // Acrylic Menu QR Counter Stand at X = -3.12 facing lobby guests (+Z)
  const counterMenuQrMat = new THREE.MeshStandardMaterial({
    map: createMenuQrPosterTexture(anisotropy),
    roughness: 0.32,
  });
  const counterQrGroup = new THREE.Group();
  counterQrGroup.position.set(-3.12, 0.99, 0.24);
  const cQrBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.024, 0.11), darkSteelMat);
  cQrBase.position.y = 0.012;
  counterQrGroup.add(cQrBase);
  const cQrBoard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.21, 0.018), darkSteelMat);
  cQrBoard.position.set(0, 0.125, 0);
  cQrBoard.rotation.x = -0.18;
  counterQrGroup.add(cQrBoard);
  const cQrFace = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.195), counterMenuQrMat);
  cQrFace.position.set(0, 0.125, 0.011);
  cQrFace.rotation.x = -0.18;
  counterQrGroup.add(cQrFace);
  frontCounter.add(counterQrGroup);

  // Serve / Pickup Pass Mat at X = -1.15
  const serveGroup = new THREE.Group();
  serveGroup.position.set(-1.15, 0.995, 0);
  const serveMatGlow = new THREE.MeshStandardMaterial({
    color: 0x26282e,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.15,
    roughness: 0.4,
  });
  const servePad = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.025, 0.58), serveMatGlow);
  serveGroup.add(servePad);

  const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.02, 16), darkSteelMat);
  bellBase.position.set(-0.36, 0.02, 0.18);
  serveGroup.add(bellBase);
  const bellDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    steelMat
  );
  bellDome.position.set(-0.36, 0.03, 0.18);
  serveGroup.add(bellDome);

  tagInteractive(serveGroup, {
    id: 'serve-pass',
    kind: 'serve-pass',
    label: 'Pickup Pass (Serve Walk-In Guest)',
  });
  frontCounter.add(serveGroup);

  // Online Order Tablet Stand at X = +0.15
  const tabletGroup = new THREE.Group();
  tabletGroup.position.set(0.15, 0.99, 0.02);

  const tabBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.18), darkSteelMat);
  tabBase.position.y = 0.015;
  tabletGroup.add(tabBase);

  const tabNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.14, 10), steelMat);
  tabNeck.position.set(0, 0.08, 0.02);
  tabletGroup.add(tabNeck);

  const tabBezel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.025), darkSteelMat);
  tabBezel.position.set(0, 0.19, 0);
  tabBezel.rotation.x = 0.45;
  tabletGroup.add(tabBezel);

  const onlineTabletScreenMat = new THREE.MeshStandardMaterial({
    color: 0x052e16,
    emissive: 0x10b981,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });

  tagInteractive(tabletGroup, {
    id: 'online-tablet',
    kind: 'online-tablet',
    label: 'Online Orders Tablet (Incoming App Order)',
  });
  frontCounter.add(tabletGroup);

  // Online Delivery Dispatch Pad + Arbish Delivery Bag at X = -3.95
  const onlineDispatchGroup = new THREE.Group();
  onlineDispatchGroup.position.set(-3.95, 0.995, 0);

  const onlineDispatchGlow = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    emissive: 0x10b981,
    emissiveIntensity: 0.2,
    roughness: 0.4,
  });
  const dispatchPad = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.025, 0.52), onlineDispatchGlow);
  onlineDispatchGroup.add(dispatchPad);

  const onlineDeliveryBag = new THREE.Group();
  onlineDeliveryBag.position.set(0, 0.02, 0);
  const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.24), redAccentMat);
  bagBody.position.y = 0.18;
  bagBody.castShadow = true;
  onlineDeliveryBag.add(bagBody);

  const bagFlap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.26), darkSteelMat);
  bagFlap.position.y = 0.36;
  onlineDeliveryBag.add(bagFlap);

  const bagHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.014, 8, 16, Math.PI),
    darkSteelMat
  );
  bagHandle.position.set(0, 0.39, 0);
  onlineDeliveryBag.add(bagHandle);

  onlineDeliveryBag.visible = false;
  onlineDispatchGroup.add(onlineDeliveryBag);

  tagInteractive(onlineDispatchGroup, {
    id: 'online-dispatch',
    kind: 'online-dispatch',
    label: 'Online Delivery Dispatch (Send App Order)',
  });
  frontCounter.add(onlineDispatchGroup);

  // Overhead Aluminum Ticket Rail with anchored Top Mount Beam
  const ticketRailGroup = new THREE.Group();
  ticketRailGroup.position.set(-1.67, 2.05, 0);
  const railBar = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.07, 0.06), steelMat);
  ticketRailGroup.add(railBar);
  const railTopBeam = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.05, 0.08), darkSteelMat);
  railTopBeam.position.set(0, 2.03, 0);
  ticketRailGroup.add(railTopBeam);
  [-1.75, 1.75].forEach((rx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.04, 8), darkSteelMat);
    rod.position.set(rx, 1.02, 0);
    ticketRailGroup.add(rod);
  });
  frontCounter.add(ticketRailGroup);

  // Small Hinged Staff Counter Gate bridging walkway gap (X = +1.26..+2.28, Z = +0.65)
  const gateLatchPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.99, 0.16), steelMat);
  gateLatchPost.position.set(2.28, 0.495, 0);
  gateLatchPost.castShadow = true;
  frontCounter.add(gateLatchPost);

  const strikeBar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.12, 0.08), darkSteelMat);
  strikeBar.position.set(2.235, 0.8, 0);
  frontCounter.add(strikeBar);

  const counterGatePivot = new THREE.Group();
  counterGatePivot.position.set(1.26, 0, 0);

  const gateWoodPanel = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.88, 0.12), frontWoodMat);
  gateWoodPanel.position.set(0.49, 0.46, 0);
  gateWoodPanel.castShadow = true;
  gateWoodPanel.receiveShadow = true;
  counterGatePivot.add(gateWoodPanel);

  const gateLedLip = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.045, 0.135),
    new THREE.MeshStandardMaterial({
      color: 0xff2b2b,
      emissive: 0xff1111,
      emissiveIntensity: 1.65,
    })
  );
  gateLedLip.position.set(0.49, 0.9, 0);
  counterGatePivot.add(gateLedLip);

  const gateCapTop = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.055, 0.16), quartzTopMat);
  gateCapTop.position.set(0.49, 0.955, 0);
  gateCapTop.castShadow = true;
  counterGatePivot.add(gateCapTop);

  const gatePlinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.94, 0.04, 0.125),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6 })
  );
  gatePlinth.position.set(0.49, 0.025, 0);
  counterGatePivot.add(gatePlinth);

  const gateHingeRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.94, 0.13), darkSteelMat);
  gateHingeRail.position.set(0.02, 0.47, 0);
  counterGatePivot.add(gateHingeRail);

  [0.24, 0.72].forEach((hy) => {
    const hingePin = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.08, 8), steelMat);
    hingePin.position.set(0.0, hy, 0.065);
    counterGatePivot.add(hingePin);
  });

  const gateLatchHandle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.05), steelMat);
  gateLatchHandle.position.set(0.88, 0.78, 0.075);
  counterGatePivot.add(gateLatchHandle);

  tagInteractive(counterGatePivot, {
    id: 'counter-gate',
    kind: 'counter-gate',
    label: 'Staff Counter Gate (Open / Close)',
  });
  frontCounter.add(counterGatePivot);

  group.add(frontCounter);

  // =========================================================================
  // 3. COMPACT COLD FRIDGE, GLASS DISPLAY COOLER & BUN RACK (Left Wall: X = -4.24, Z = -2.18)
  // =========================================================================
  const fridgeGroup = new THREE.Group();
  fridgeGroup.position.set(-4.24, 0, -2.18);
  fridgeGroup.rotation.y = Math.PI / 2;
  fridgeGroup.scale.set(0.78, 0.82, 0.84);

  const whiteCoolerFrameMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    roughness: 0.28,
    metalness: 0.25,
  });
  const fridgeBody = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.3, 0.86), whiteCoolerFrameMat);
  fridgeBody.position.y = 1.15;
  fridgeBody.castShadow = true;
  fridgeGroup.add(fridgeBody);

  const fridgeHeader = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.22, 0.88), steelMat);
  fridgeHeader.position.y = 2.19;
  fridgeGroup.add(fridgeHeader);

  // Warm-lit glass-door interior window displaying stocked green/orange juice cartons & water packs
  const coolerWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 0.96),
    new THREE.MeshStandardMaterial({
      color: 0xfefce8,
      emissive: 0xfef3c7,
      emissiveIntensity: 0.55,
      roughness: 0.15,
    })
  );
  coolerWindow.position.set(0, 1.56, 0.436);
  fridgeGroup.add(coolerWindow);

  // Stocked upper Sun Top juice carton shelves inside the white glass-door cooler
  const sunTopShelfGroup = new THREE.Group();
  [
    { y: 1.88, color: 0x16a34a, flavor: 'APPLE' },
    { y: 1.62, color: 0xea580c, flavor: 'ORANGE' },
    { y: 1.36, color: 0x0284c7, flavor: 'BERRY' },
  ].forEach((shelf) => {
    const shelfBar = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.024, 0.08), steelMat);
    shelfBar.position.set(0, shelf.y - 0.1, 0.45);
    sunTopShelfGroup.add(shelfBar);

    const cartonBodyMat = new THREE.MeshStandardMaterial({ color: shelf.color, roughness: 0.35 });
    const cartonFrontMat = new THREE.MeshStandardMaterial({
      map: createSunTopCartonTexture(shelf.color, shelf.flavor, anisotropy),
      roughness: 0.32,
    });
    const cartonMats = [
      cartonBodyMat,
      cartonBodyMat,
      cartonBodyMat,
      cartonBodyMat,
      cartonFrontMat,
      cartonBodyMat,
    ];

    for (let px = -0.56; px <= 0.56; px += 0.16) {
      const carton = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.06), cartonMats);
      carton.position.set(px, shelf.y, 0.455);
      sunTopShelfGroup.add(carton);
    }
  });
  const sunTopHitBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.88, 0.14),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  sunTopHitBox.position.set(0, 1.62, 0.46);
  sunTopShelfGroup.add(sunTopHitBox);
  tagInteractive(sunTopShelfGroup, {
    id: 'suntop-cooler',
    kind: 'suntop-cooler',
    label: 'Take Sun Top (3 SAR)',
  });
  fridgeGroup.add(sunTopShelfGroup);

  // Raw Patty Crate (Frosted Icy Cyan Display + Textured Smash Patties)
  const pattyCrate = new THREE.Group();
  pattyCrate.position.set(-0.37, 0.68, 0.46);
  const crateBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.52, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.45 })
  );
  pattyCrate.add(crateBox);

  const frostTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.48, 0.025),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    })
  );
  frostTrim.position.set(0, 0, 0.068);
  pattyCrate.add(frostTrim);

  const crateInner = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.42, 0.025),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 })
  );
  crateInner.position.set(0, 0, 0.072);
  pattyCrate.add(crateInner);

  const cratePattyTex = createBeefPattyTexture(anisotropy, 'raw');
  const cratePattyMat = new THREE.MeshPhysicalMaterial({
    map: cratePattyTex,
    bumpMap: cratePattyTex,
    bumpScale: 0.014,
    roughness: 0.36,
    clearcoat: 0.24,
    clearcoatRoughness: 0.26,
  });
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.086, 0.032, 16), cratePattyMat);
    p.rotation.x = Math.PI / 2;
    p.position.set(-0.145 + col * 0.145, 0.09 - row * 0.18, 0.092);
    pattyCrate.add(p);
  }
  tagInteractive(pattyCrate, {
    id: 'fridge-patty',
    kind: 'fridge-patty',
    label: 'Take Raw Beef Patty',
  });
  fridgeGroup.add(pattyCrate);

  // Brioche Bun Rack
  const bunCrate = new THREE.Group();
  bunCrate.position.set(0.37, 0.68, 0.46);
  const bunBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.52, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 })
  );
  bunCrate.add(bunBox);
  const bunIcon = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: createSesameBunTexture(anisotropy), roughness: 0.6 })
  );
  bunIcon.position.set(0, 0.0, 0.09);
  bunIcon.rotation.x = Math.PI / 2;
  bunCrate.add(bunIcon);
  tagInteractive(bunCrate, {
    id: 'fridge-bun',
    kind: 'fridge-bun',
    label: 'Take Brioche Bun',
  });
  fridgeGroup.add(bunCrate);

  group.add(fridgeGroup);

  // =========================================================================
  // 3B. FULL BACK-KITCHEN CORRIDOR LINEUP (مطبخ خلفي: X = +2.45..+4.59, Z = -5.15..-0.55)
  // =========================================================================
  const washSinkGroup = new THREE.Group();
  washSinkGroup.position.set(4.22, 0, -2.95);
  washSinkGroup.rotation.y = Math.PI;
  const sinkCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.86, 1.56), steelMat);
  sinkCabinet.position.y = 0.43;
  sinkCabinet.castShadow = true;
  washSinkGroup.add(sinkCabinet);
  const sinkBacksplash = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 1.56), steelMat);
  sinkBacksplash.position.set(-0.31, 1.03, 0);
  washSinkGroup.add(sinkBacksplash);
  [-0.36, 0.36].forEach((bz) => {
    const basinWater = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.62),
      new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.1, clearcoat: 0.85 })
    );
    basinWater.rotation.x = -Math.PI / 2;
    basinWater.position.set(0.03, 0.865, bz);
    washSinkGroup.add(basinWater);
    // Dual stainless gooseneck faucets
    const fStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.26, 10), steelMat);
    fStem.position.set(-0.26, 1.05, bz);
    washSinkGroup.add(fStem);
    const fCurve = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.013, 8, 14, Math.PI),
      steelMat
    );
    fCurve.position.set(-0.175, 1.18, bz);
    washSinkGroup.add(fCurve);
  });
  // Green/yellow scrub sponge, soap cup & blue spray bottle on sink deck
  const sponge = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.035, 0.13),
    new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.9 })
  );
  sponge.position.set(0.2, 0.88, 0.46);
  washSinkGroup.add(sponge);
  const soapCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.034, 0.1, 10),
    new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.25, transparent: true, opacity: 0.85 })
  );
  soapCup.position.set(0.18, 0.91, 0.24);
  washSinkGroup.add(soapCup);
  const sinkSprayBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.044, 0.18, 10),
    new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.3, transparent: true, opacity: 0.85 })
  );
  sinkSprayBottle.position.set(0.2, 0.95, -0.58);
  washSinkGroup.add(sinkSprayBottle);
  const sprayNozzle = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.035, 0.028),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  sprayNozzle.position.set(0.22, 1.055, -0.58);
  washSinkGroup.add(sprayNozzle);
  // Wall-mounted white soap dispenser + framed handwash safety chart
  const wallSoapDispenser = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.22, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.32 })
  );
  wallSoapDispenser.position.set(-0.32, 1.42, -0.78);
  washSinkGroup.add(wallSoapDispenser);
  const handwashPoster = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.34),
    new THREE.MeshStandardMaterial({ map: createHandwashChartTexture(anisotropy), roughness: 0.38 })
  );
  handwashPoster.rotation.y = Math.PI / 2;
  handwashPoster.position.set(-0.36, 1.56, 0.02);
  washSinkGroup.add(handwashPoster);
  // Vertical stainless plumbing risers + black heater/control box on wall behind sink
  [-0.72, -0.66].forEach((pz) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.35, 8), steelMat);
    pipe.position.set(-0.34, 1.45, pz);
    washSinkGroup.add(pipe);
  });
  const wallHeaterBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.24, 0.18),
    darkSteelMat
  );
  wallHeaterBox.position.set(-0.31, 1.88, -0.76);
  washSinkGroup.add(wallHeaterBox);
  // Overhead Stainless Utensil / Pot Shelf above Wash Station
  const wallPotShelf = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 1.48), steelMat);
  wallPotShelf.position.set(-0.18, 2.08, 0);
  washSinkGroup.add(wallPotShelf);
  group.add(washSinkGroup);

  // 3B-1. GENERAL TECH Floor Water Dispenser + Blue 5-Gallon Jug + Steel Mug (X = 4.30, Z = -4.92)
  const backDispenserGroup = new THREE.Group();
  backDispenserGroup.position.set(4.3, 0, -4.92);
  backDispenserGroup.rotation.y = -Math.PI / 2;
  const dispWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
  const dispBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.96, 0.38), dispWhiteMat);
  dispBody.position.y = 0.48;
  dispBody.castShadow = true;
  backDispenserGroup.add(dispBody);
  const dispDripTray = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.12), darkSteelMat);
  dispDripTray.position.set(0, 0.64, 0.18);
  backDispenserGroup.add(dispDripTray);
  const dispSticker = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.15),
    new THREE.MeshStandardMaterial({ map: createGeneralWaterCoolerStickerTexture(anisotropy), roughness: 0.35 })
  );
  dispSticker.position.set(0, 0.82, 0.193);
  backDispenserGroup.add(dispSticker);
  [-0.08, 0, 0.08].forEach((tx, idx) => {
    const tab = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.04, 0.03),
      new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xdc2626 : idx === 1 ? 0xe2e8f0 : 0x2563eb, roughness: 0.3 })
    );
    tab.position.set(tx, 0.72, 0.2);
    backDispenserGroup.add(tab);
  });
  const blueJug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.44, 18),
    new THREE.MeshPhysicalMaterial({
      color: 0x1d4ed8,
      transparent: true,
      opacity: 0.78,
      roughness: 0.14,
      clearcoat: 0.85,
    })
  );
  blueJug.position.y = 1.18;
  backDispenserGroup.add(blueJug);
  const steelMug = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.064, 0.11, 14), steelMat);
  steelMug.position.y = 1.455;
  backDispenserGroup.add(steelMug);
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 12, Math.PI), steelMat);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.072, 1.455, 0);
  backDispenserGroup.add(mugHandle);
  tagInteractive(backDispenserGroup, {
    id: 'back-water-cooler',
    kind: 'water-cooler',
    label: 'General Tech Water Dispenser (Take Bottled Water)',
  });
  group.add(backDispenserGroup);

  // 3B-2. Digital Wall Thermostat ("18°"), Black Outlets & White Conduit (X = 4.57, Z = -4.65..-4.30)
  const thermoBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.16, 0.16),
    new THREE.MeshStandardMaterial({ map: createDigitalThermostatTexture(anisotropy), roughness: 0.35 })
  );
  thermoBox.position.set(4.565, 1.54, -4.68);
  group.add(thermoBox);
  [-4.48, -4.34, -4.2].forEach((sz) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.1), darkSteelMat);
    sw.position.set(4.57, 1.52, sz);
    group.add(sw);
    if (sz !== -4.2) {
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.1, 0.1), darkSteelMat);
      sock.position.set(4.57, 1.38, sz);
      group.add(sock);
    }
  });
  const cableConduit = new THREE.Mesh(new THREE.BoxGeometry(0.024, 1.35, 0.035), dispWhiteMat);
  cableConduit.position.set(4.58, 0.72, -4.42);
  group.add(cableConduit);

  // 3B-3. Large Black Commercial Flip-Lid Trash Bin with Liner (X = 4.28, Z = -4.22)
  const backTrashGroup = new THREE.Group();
  backTrashGroup.position.set(4.28, 0, -4.22);
  const backBinMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.58 });
  const backBinBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.74, 0.54), backBinMat);
  backBinBody.position.y = 0.37;
  backBinBody.castShadow = true;
  backTrashGroup.add(backBinBody);
  const backBinLiner = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.06, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.35 })
  );
  backBinLiner.position.y = 0.75;
  backTrashGroup.add(backBinLiner);
  const backBinLid = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.1, 0.57), backBinMat);
  backBinLid.position.y = 0.82;
  backTrashGroup.add(backBinLid);
  tagInteractive(backTrashGroup, {
    id: 'back-trash-bin',
    kind: 'trash',
    label: 'Back Trash Bin (Discard Held Item)',
  });
  group.add(backTrashGroup);

  // 3B-4. Tall Royal-Blue "Centra" Upright Glass-Door Beverage Chiller (X = 4.22, Z = -1.68)
  const centraGroup = new THREE.Group();
  centraGroup.position.set(4.22, 0, -1.68);
  centraGroup.rotation.y = -Math.PI / 2;
  const centraBlueMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    roughness: 0.25,
    metalness: 0.18,
    clearcoat: 0.65,
  });
  const centraSideLogoMat = new THREE.MeshPhysicalMaterial({
    map: createCentraFridgeSideTexture(anisotropy),
    roughness: 0.26,
    clearcoat: 0.6,
  });
  const centraCab = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.02, 0.66), [
    centraSideLogoMat,
    centraSideLogoMat,
    centraBlueMat,
    centraBlueMat,
    centraBlueMat,
    centraBlueMat,
  ]);
  centraCab.position.y = 1.01;
  centraCab.castShadow = true;
  centraGroup.add(centraCab);
  const centraInterior = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 1.54),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.48,
      roughness: 0.22,
    })
  );
  centraInterior.position.set(0, 1.04, 0.335);
  centraGroup.add(centraInterior);
  const centraGlassDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 1.62, 0.03),
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.32,
      roughness: 0.08,
      clearcoat: 1.0,
    })
  );
  centraGlassDoor.position.set(0, 1.04, 0.35);
  centraGroup.add(centraGlassDoor);
  const centraHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 8), steelMat);
  centraHandle.position.set(-0.26, 1.04, 0.38);
  centraGroup.add(centraHandle);
  group.add(centraGroup);

  // 3B-5. Back Stainless Prep Station Table past Centra Fridge (X = 4.28, Z = -0.92)
  const backPrepTable = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.86, 0.66), steelMat);
  backPrepTable.position.set(4.28, 0.43, -0.92);
  backPrepTable.castShadow = true;
  group.add(backPrepTable);

  // 3B-6. Opposite Corridor Wall (X = 2.72, facing +X): 4-Tier Chrome Wire Rack + Stock Pot + Waste Bucket + Chest Freezer
  const wireRackMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.28 });
  const corridorRack = new THREE.Group();
  corridorRack.position.set(2.72, 0, -1.78);
  [
    [-0.2, -0.48],
    [0.2, -0.48],
    [-0.2, 0.48],
    [0.2, 0.48],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.88, 8), wireRackMat);
    post.position.set(px, 0.94, pz);
    corridorRack.add(post);
  });
  [0.18, 0.72, 1.24, 1.76].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.025, 1.02), wireRackMat);
    shelf.position.y = sy;
    corridorRack.add(shelf);
  });
  // Top shelf white foam takeaway containers & trays
  const foamMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
  const foamStack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.36), foamMat);
  foamStack.position.set(0, 1.84, -0.18);
  corridorRack.add(foamStack);
  const foamTray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.4), foamMat);
  foamTray.position.set(0, 1.81, 0.24);
  corridorRack.add(foamTray);
  // 2nd shelf blue spray cleaner + stainless canisters
  const rackSpray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.042, 0.18, 10),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
  );
  rackSpray.position.set(0.04, 1.34, 0.12);
  corridorRack.add(rackSpray);
  const rackCanister = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 14), steelMat);
  rackCanister.position.set(0, 1.33, -0.22);
  corridorRack.add(rackCanister);
  // 3rd shelf tall stack of shiny stainless steel circular plates/trays + pans
  for (let p = 0; p < 7; p++) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.018, 16), steelMat);
    plate.position.set(0.02, 0.75 + p * 0.022, 0.22);
    corridorRack.add(plate);
  }
  const rackPan = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.34), steelMat);
  rackPan.position.set(0, 0.78, -0.22);
  corridorRack.add(rackPan);
  // Floor bottom: large deep stainless stock pot + side handles
  const stockPot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.32, 16), steelMat);
  stockPot.position.set(0.02, 0.35, -0.18);
  corridorRack.add(stockPot);
  group.add(corridorRack);

  // Small White Plastic Utility Bag / Bucket beside the rack on floor (X = 2.74, Z = -2.48)
  const utilityBucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.12, 0.26, 14),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 })
  );
  utilityBucket.position.set(2.74, 0.13, -2.48);
  group.add(utilityBucket);
  const bucketTag = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.09, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
  );
  bucketTag.position.set(2.87, 0.15, -2.48);
  group.add(bucketTag);

  // White Commercial Chest Freezer against divider wall (X = 2.71, Z = -3.12)
  const chestFreezer = new THREE.Group();
  chestFreezer.position.set(2.71, 0, -3.12);
  const freezerBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.82, 0.9), dispWhiteMat);
  freezerBody.position.y = 0.41;
  freezerBody.castShadow = true;
  chestFreezer.add(freezerBody);
  const freezerLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.05, 0.92),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28 })
  );
  freezerLid.position.y = 0.84;
  chestFreezer.add(freezerLid);
  const freezerVent = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.28), darkSteelMat);
  freezerVent.position.set(0.225, 0.2, -0.26);
  chestFreezer.add(freezerVent);
  group.add(chestFreezer);

  // =========================================================================
  // 4. FRONT KITCHEN BACK-WALL 6-ZONE FLAT-TOP GRILL & BUN TOASTER
  //    (X = -2.85, Z = -4.62, facing cook aisle +Z)
  // =========================================================================
  const grillX = -2.85;
  const grillZ = -4.62;
  const grillRot = 0;
  const grillRotAxis = new THREE.Vector3(0, 1, 0);
  const grillGroup = new THREE.Group();
  grillGroup.position.set(grillX, 0, grillZ);
  grillGroup.rotation.y = grillRot;

  // Refrigerated Stainless Under-Grill Chef Base with Two Doors + Perforated Compressor Grille
  const grillBaseTex = createGrillBaseGrilleTexture(anisotropy);
  const grillBaseFrontMat = new THREE.MeshStandardMaterial({
    map: grillBaseTex,
    metalness: 0.58,
    roughness: 0.34,
  });
  const grillStand = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.82, 0.88), [
    steelMat,
    steelMat,
    steelMat,
    steelMat,
    grillBaseFrontMat,
    steelMat,
  ]);
  grillStand.position.y = 0.41;
  grillStand.castShadow = true;
  grillGroup.add(grillStand);

  // Chef Base Top Prep Deck + Raised Stainless Side/Back Splash + Warm Cutting Trim
  const chefBaseTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.045, 0.94),
    new THREE.MeshStandardMaterial({ color: 0xe7d9be, roughness: 0.55 })
  );
  chefBaseTop.position.set(0, 0.835, 0.02);
  grillGroup.add(chefBaseTop);

  // Glowing Amber Burner Strip beneath the grill plate
  const burnerGlow = new THREE.Mesh(
    new THREE.BoxGeometry(2.06, 0.04, 0.05),
    new THREE.MeshStandardMaterial({
      color: 0xff6b00,
      emissive: 0xff5500,
      emissiveIntensity: 1.85,
    })
  );
  burnerGlow.position.set(0, 0.86, 0.43);
  grillGroup.add(burnerGlow);

  const grillPlate = new THREE.Mesh(
    new THREE.BoxGeometry(2.16, 0.06, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x383a40, metalness: 0.8, roughness: 0.32 })
  );
  grillPlate.position.y = 0.91;
  grillPlate.receiveShadow = true;
  grillGroup.add(grillPlate);

  // Stainless Burger Press / Scraper + White Squeeze Bottle & Hotel Pan beside Grill
  const spatulaBlade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.015, 0.14), steelMat);
  spatulaBlade.position.set(1.0, 0.95, 0.22);
  grillGroup.add(spatulaBlade);
  const spatulaHandle = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.025, 0.2), darkSteelMat);
  spatulaHandle.position.set(1.0, 0.965, 0.36);
  grillGroup.add(spatulaHandle);
  const grillOilBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.034, 0.2, 10),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  grillOilBottle.position.set(-1.02, 0.96, 0.34);
  grillGroup.add(grillOilBottle);
  const grillHotelPan = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.2), steelMat);
  grillHotelPan.position.set(1.02, 0.91, -0.22);
  grillGroup.add(grillHotelPan);

  [-1.1, 1.1].forEach((sx) => {
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.82), steelMat);
    guard.position.set(sx, 1.01, 0);
    grillGroup.add(guard);
  });
  const backGuard = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.28, 0.06), steelMat);
  backGuard.position.set(0, 1.04, -0.4);
  grillGroup.add(backGuard);

  [-0.85, -0.51, -0.17, 0.17, 0.51, 0.85].forEach((kx) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 12), redAccentMat);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(kx, 0.77, 0.46);
    grillGroup.add(knob);
  });

  // Straight Continuous Back-Wall Commercial Stainless Exhaust Hood Canopy spanning Grill & Fryer
  const lHoodMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4d9e0,
    metalness: 0.86,
    roughness: 0.22,
    clearcoat: 0.28,
  });
  const backHoodWing = new THREE.Mesh(new THREE.BoxGeometry(4.32, 1.62, 1.04), lHoodMat);
  backHoodWing.position.set(1.05, 3.19, -0.02);
  grillGroup.add(backHoodWing);

  // Angled Stainless Grease Baffle Filter Louvers + Ansul Fire Nozzles + Warm Task Light Strip
  for (let bx = -0.95; bx <= 3.0; bx += 0.32) {
    const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.46, 0.03), darkSteelMat);
    baffle.position.set(bx, 2.34, -0.26);
    baffle.rotation.x = 0.55;
    grillGroup.add(baffle);
  }
  [-0.85, 0.05, 0.95, 1.85, 2.75].forEach((nx) => {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.14, 8), steelMat);
    nozzle.position.set(nx, 2.32, 0.34);
    grillGroup.add(nozzle);
  });
  const hoodLightStrip = new THREE.Mesh(
    new THREE.BoxGeometry(4.06, 0.03, 0.14),
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xffd580,
      emissiveIntensity: 2.2,
    })
  );
  hoodLightStrip.position.set(1.05, 2.36, 0.02);
  grillGroup.add(hoodLightStrip);

  const grillSlotAnchors: THREE.Vector3[] = [];
  const grillProgressBars: THREE.Mesh[] = [];
  const slotOffsets: Array<[number, number]> = [
    [-0.82, -0.17],
    [-0.4, -0.17],
    [0.02, -0.17],
    [-0.82, 0.19],
    [-0.4, 0.19],
    [0.02, 0.19],
  ];

  slotOffsets.forEach(([sx, sz], idx) => {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.012, 18),
      new THREE.MeshStandardMaterial({ color: 0x222328, metalness: 0.7, roughness: 0.35 })
    );
    pad.position.set(sx, 0.946, sz);
    tagInteractive(pad, {
      id: `grill-slot-${idx}`,
      kind: 'grill-slot',
      slotIndex: idx,
      label: `Grill Zone ${idx + 1}`,
    });
    grillGroup.add(pad);

    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.025, 0.03),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    bar.position.set(sx, 1.11, sz - 0.15);
    bar.visible = false;
    grillGroup.add(bar);
    grillProgressBars.push(bar);

    grillSlotAnchors.push(
      new THREE.Vector3(sx, 0.955, sz).applyAxisAngle(grillRotAxis, grillRot).add(grillGroup.position)
    );
  });

  // Bun Toaster Zone on right side of Flat-Top Grill
  const toasterZone = new THREE.Group();
  toasterZone.position.set(0.68, 0.95, 0.02);
  const toasterPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.03, 0.64),
    new THREE.MeshStandardMaterial({ color: 0x454952, metalness: 0.85, roughness: 0.25 })
  );
  toasterZone.add(toasterPlate);
  tagInteractive(toasterZone, {
    id: 'bun-toaster',
    kind: 'bun-toaster',
    label: 'Bun Toaster Plate',
  });
  grillGroup.add(toasterZone);
  const bunToasterAnchor = new THREE.Vector3(0.68, 0.97, 0.02)
    .applyAxisAngle(grillRotAxis, grillRot)
    .add(grillGroup.position);

  group.add(grillGroup);

  // =========================================================================
  // 5. 4-VAT COMMERCIAL DEEP FRYER STATION (Front Kitchen Back Wall: X = -0.65, Z = -4.62)
  // =========================================================================
  const fryerX = -0.65;
  const fryerZ = -4.62;
  const fryerGroup = new THREE.Group();
  fryerGroup.position.set(fryerX, 0, fryerZ);
  fryerGroup.rotation.y = grillRot;

  const fryerBody = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.88, 0.88), steelMat);
  fryerBody.position.y = 0.44;
  fryerBody.castShadow = true;
  fryerGroup.add(fryerBody);

  const fryerBack = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.48, 0.1), steelMat);
  fryerBack.position.set(0, 1.1, -0.39);
  fryerGroup.add(fryerBack);

  const fryerBaskets: THREE.Group[] = [];
  const fryerOilMeshes: THREE.Mesh[] = [];
  const fryerProgressBars: THREE.Mesh[] = [];
  const fryerSlotAnchors: THREE.Vector3[] = [];

  [-0.66, -0.22, 0.22, 0.66].forEach((vx, idx) => {
    const kind =
      idx === 0 || idx === 3
        ? 'Fries Basket'
        : idx === 1
          ? 'Chicken Strips'
          : 'Sides Basket (Rings / Mozz / Bites)';
    const oilMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xb45309,
      emissiveIntensity: 0.42,
      roughness: 0.12,
      metalness: 0.1,
    });
    const oil = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.56), oilMat);
    oil.position.set(vx, 0.87, 0.02);
    fryerGroup.add(oil);
    fryerOilMeshes.push(oil);

    const basket = new THREE.Group();
    basket.position.set(vx, 1.02, 0.05);

    const wireMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.85,
      roughness: 0.25,
    });
    const basketFrame = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.44), wireMat);
    basket.add(basketFrame);

    const handleArm = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.32), wireMat);
    handleArm.position.set(0, 0.1, 0.34);
    basket.add(handleArm);

    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10),
      idx === 0 || idx === 3 ? redAccentMat : idx === 2 ? new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 }) : darkSteelMat
    );
    grip.rotation.x = Math.PI / 2;
    grip.position.set(0, 0.11, 0.5);
    basket.add(grip);

    tagInteractive(basket, {
      id: `fryer-slot-${idx}`,
      kind: 'fryer-slot',
      slotIndex: idx,
      label: `Deep Fryer — ${kind}`,
    });
    fryerGroup.add(basket);
    fryerBaskets.push(basket);
    fryerSlotAnchors.push(
      new THREE.Vector3(vx, 0.94, 0.02).applyAxisAngle(grillRotAxis, grillRot).add(fryerGroup.position)
    );

    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.035, 0.03),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    bar.position.set(vx, 1.28, -0.28);
    bar.visible = false;
    fryerGroup.add(bar);
    fryerProgressBars.push(bar);
  });

  group.add(fryerGroup);

  // =========================================================================
  // 6. CHILLED BEVERAGE DISPLAY FRIDGE (Left Kitchen Wall: X = -4.16, Z = -0.58)
  // =========================================================================
  const drinksFridge = new THREE.Group();
  drinksFridge.position.set(-4.16, 0, -0.58);
  drinksFridge.rotation.y = Math.PI / 2;

  const dfBody = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.28, 0.86), darkSteelMat);
  dfBody.position.y = 1.14;
  dfBody.castShadow = true;
  dfBody.receiveShadow = true;
  drinksFridge.add(dfBody);

  // Glowing Pepsi Illuminated Header Sign above Beverage Fridge
  const pepsiHeaderTex = createPepsiFridgeHeaderTexture(anisotropy);
  const pepsiHeaderMat = new THREE.MeshStandardMaterial({
    map: pepsiHeaderTex,
    emissive: 0xffffff,
    emissiveMap: pepsiHeaderTex,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  const dfHeader = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.28, 0.88), [
    darkSteelMat,
    darkSteelMat,
    darkSteelMat,
    darkSteelMat,
    pepsiHeaderMat,
    darkSteelMat,
  ]);
  dfHeader.position.y = 2.14;
  drinksFridge.add(dfHeader);

  // Cool backlit interior recess
  const dfInterior = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 1.72),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.42,
      roughness: 0.22,
    })
  );
  dfInterior.position.set(0, 1.06, 0.435);
  drinksFridge.add(dfInterior);

  const dfHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.68, 10), steelMat);
  dfHandle.position.set(0.48, 1.12, 0.5);
  drinksFridge.add(dfHandle);

  const pepsiCanMat = new THREE.MeshStandardMaterial({
    map: createPepsiCanTexture(anisotropy, false),
    metalness: 0.48,
    roughness: 0.24,
  });
  const dietPepsiCanMat = new THREE.MeshStandardMaterial({
    map: createPepsiCanTexture(anisotropy, true),
    metalness: 0.52,
    roughness: 0.24,
  });

  // 3 Interactive Beverage Shelves: Pepsi (Top), Diet Pepsi (Middle), Bottled Water (Bottom)
  const shelfRows: Array<{
    y: number;
    kind: 'soda-dispenser' | 'water-cooler';
    flavor?: 'Cola' | 'Diet';
    label: string;
    id: string;
    color: number;
    isBottle?: boolean;
  }> = [
    {
      y: 1.54,
      id: 'fridge-soda-cola',
      kind: 'soda-dispenser',
      flavor: 'Cola',
      label: 'Take Pepsi (4 SAR)',
      color: 0x004b93,
    },
    {
      y: 1.06,
      id: 'fridge-soda-diet',
      kind: 'soda-dispenser',
      flavor: 'Diet',
      label: 'Take Diet Pepsi (4 SAR)',
      color: 0x94a3b8,
    },
    {
      y: 0.58,
      id: 'water-cooler',
      kind: 'water-cooler',
      label: 'Take Bottled Water (1 SAR)',
      color: 0x38bdf8,
      isBottle: true,
    },
  ];

  shelfRows.forEach((row) => {
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(0, row.y, 0.46);

    const shelfDeck = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.03, 0.14), steelMat);
    shelfDeck.position.y = -0.11;
    shelfGroup.add(shelfDeck);

    const shelfTag = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.036, 0.02),
      new THREE.MeshStandardMaterial({
        color: row.color,
        emissive: row.color,
        emissiveIntensity: 0.45,
      })
    );
    shelfTag.position.set(0, -0.11, 0.072);
    shelfGroup.add(shelfTag);

    for (let cx = -0.36; cx <= 0.36; cx += 0.18) {
      if (row.isBottle) {
        const bottle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.034, 0.2, 10),
          new THREE.MeshPhysicalMaterial({
            color: 0xbae6fd,
            transparent: true,
            opacity: 0.82,
            roughness: 0.1,
          })
        );
        bottle.position.set(cx, 0.01, 0.02);
        shelfGroup.add(bottle);

        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016, 0.016, 0.025, 8),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 })
        );
        cap.position.set(cx, 0.12, 0.02);
        shelfGroup.add(cap);
      } else {
        const can = new THREE.Mesh(
          new THREE.CylinderGeometry(0.042, 0.042, 0.15, 14),
          row.flavor === 'Diet' ? dietPepsiCanMat : pepsiCanMat
        );
        can.position.set(cx, -0.02, 0.02);
        can.rotation.y = -Math.PI / 2;
        shelfGroup.add(can);

        const topRim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.042, 0.012, 14),
          steelMat
        );
        topRim.position.set(cx, 0.06, 0.02);
        shelfGroup.add(topRim);
      }
    }

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 0.36, 0.18),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitBox.position.set(0, 0.03, 0.03);
    shelfGroup.add(hitBox);

    tagInteractive(shelfGroup, {
      id: row.id,
      kind: row.kind,
      flavor: row.flavor,
      label: row.label,
    });
    drinksFridge.add(shelfGroup);
  });

  group.add(drinksFridge);

  // =========================================================================
  // 7. STAINLESS PREP & ASSEMBLY ISLAND CENTERED IN MIDDLE OF FRONT KITCHEN
  //    (X = -1.12, Z = -2.00; dead center between Counter, Fridges, Grill & Fryer)
  // =========================================================================
  const prepGroup = new THREE.Group();
  prepGroup.position.set(-1.12, 0, -2.0);

  const prepBody = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.78, 0.78), steelMat);
  prepBody.position.y = 0.49;
  prepBody.castShadow = true;
  prepBody.receiveShadow = true;
  prepGroup.add(prepBody);

  const prepCounterSlab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.82), steelMat);
  prepCounterSlab.position.y = 0.885;
  prepCounterSlab.castShadow = true;
  prepCounterSlab.receiveShadow = true;
  prepGroup.add(prepCounterSlab);

  const casterMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
  [
    [-1.44, -0.31],
    [1.44, -0.31],
    [-1.44, 0.31],
    [1.44, 0.31],
  ].forEach(([cx, cz]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), casterMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(cx, 0.05, cz);
    prepGroup.add(wheel);
  });

  const wireBasketFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.46, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.35 })
  );
  wireBasketFrame.position.set(1.61, 0.48, 0.04);
  prepGroup.add(wireBasketFrame);

  [
    [-1.44, -0.31],
    [1.44, -0.31],
    [-1.44, 0.31],
    [1.44, 0.31],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.16, 0.05), steelMat);
    post.position.set(px, 1.48, pz);
    post.castShadow = true;
    prepGroup.add(post);
  });

  // Middle Shelf (Y = 1.54): Thermal Receipt Printer, Pink Glove Box, Foil Wraps & Brown Box Stack
  const midShelf = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.045, 0.66), steelMat);
  midShelf.position.set(0, 1.54, 0);
  midShelf.castShadow = true;
  prepGroup.add(midShelf);

  const printerBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.18), darkSteelMat);
  printerBody.position.set(-1.18, 1.63, 0.16);
  prepGroup.add(printerBody);
  const gloveBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.09, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.45 })
  );
  gloveBox.position.set(-0.9, 1.61, 0.16);
  prepGroup.add(gloveBox);

  const foilStack = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.08, 0.32),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
  );
  foilStack.position.set(-0.18, 1.6, 0.1);
  prepGroup.add(foilStack);

  const kraftBoxStack = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.15, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x9a6b43, roughness: 0.78 })
  );
  kraftBoxStack.position.set(0.92, 1.64, 0.08);
  prepGroup.add(kraftBoxStack);

  // Top Shelf (Y = 2.02) + Warm Heat-Lamp Strip + Standing "ARBISH BITES" Paper Bags
  const expoShelf = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.05, 0.68), steelMat);
  expoShelf.position.set(0, 2.02, 0);
  expoShelf.castShadow = true;
  prepGroup.add(expoShelf);

  const heatLampStrip = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.028, 0.09),
    new THREE.MeshStandardMaterial({
      color: 0xffedd5,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
    })
  );
  heatLampStrip.position.set(0, 1.98, -0.18);
  prepGroup.add(heatLampStrip);

  const bagFrontMat = new THREE.MeshStandardMaterial({
    map: createArbishPaperBagTexture(anisotropy),
    roughness: 0.72,
  });
  const bagSideMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.75 });
  const bagTopMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.8 });
  const bagMaterials = [bagSideMat, bagSideMat, bagTopMat, bagTopMat, bagFrontMat, bagFrontMat];

  [-1.12, -0.56, 0.0, 0.56, 1.12].forEach((bx, idx) => {
    const bagMesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.44, 0.22), bagMaterials);
    bagMesh.position.set(bx, 2.26, 0.12);
    bagMesh.rotation.y = (idx % 2 === 0 ? 1 : -1) * 0.04;
    bagMesh.castShadow = true;
    prepGroup.add(bagMesh);
  });

  // Tabletop Stainless Tray Stack + Branded Wrap Papers
  const blackServingTray = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.28), darkSteelMat);
  blackServingTray.position.set(1.36, 0.915, 0.1);
  prepGroup.add(blackServingTray);
  for (let t = 0; t < 4; t++) {
    const steelTray = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.024, 0.2), steelMat);
    steelTray.position.set(1.36, 0.935 + t * 0.025, 0.1);
    prepGroup.add(steelTray);
  }
  const wrapPaperStack = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.04, 0.24),
    new THREE.MeshStandardMaterial({ map: createWrapPaperStackTexture(anisotropy), roughness: 0.72 })
  );
  wrapPaperStack.position.set(-1.42, 0.925, 0.26);
  prepGroup.add(wrapPaperStack);

  const receiptStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 })
  );
  receiptStrip.rotation.x = -Math.PI / 2;
  receiptStrip.rotation.z = 0.14;
  receiptStrip.position.set(-0.76, 0.916, 0.34);
  prepGroup.add(receiptStrip);

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.045, 0.44),
    new THREE.MeshStandardMaterial({ map: createWoodBoardTexture(anisotropy), roughness: 0.72 })
  );
  board.position.set(-0.34, 0.905, 0.13);
  prepGroup.add(board);

  // Interactive Makkah Arbish 5-Sauce Rack (Classic, Cheese, Spicy, Maple, Cherry)
  const sauceRackGroup = new THREE.Group();
  sauceRackGroup.position.set(0.92, 0.91, -0.22);
  const sauceRack = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.2), steelMat);
  sauceRackGroup.add(sauceRack);
  prepGroup.add(sauceRackGroup);

  const sauceBottles: Array<{ id: IngredientId; label: string; color: number; x: number }> = [
    { id: 'classic-sauce', label: 'Add Classic Sauce', color: 0xea580c, x: -0.22 },
    { id: 'cheese-sauce', label: 'Add Cheese Sauce', color: 0xfbbf24, x: -0.11 },
    { id: 'spicy-sauce', label: 'Add Spicy Sauce', color: 0xef4444, x: 0.0 },
    { id: 'maple-sauce', label: 'Add Maple Sauce', color: 0xd97706, x: 0.11 },
    { id: 'cherry-sauce', label: 'Add Cherry Sauce', color: 0xbe123c, x: 0.22 },
  ];
  sauceBottles.forEach((s) => {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.032, 0.21, 12),
      new THREE.MeshStandardMaterial({ color: s.color, roughness: 0.35 })
    );
    bottle.position.set(0.92 + s.x, 1.03, -0.22);
    tagInteractive(bottle, {
      id: `prep-${s.id}`,
      kind: 'prep-ingredient',
      ingredient: s.id,
      label: s.label,
    });
    prepGroup.add(bottle);
  });

  const ingredientBins: Array<{
    id: IngredientId;
    label: string;
    color: number;
    x: number;
  }> = [
    { id: 'cheese', label: 'Add Cheddar Cheese', color: 0xfbbf24, x: -1.22 },
    { id: 'lettuce', label: 'Add Crisp Lettuce', color: 0x4ade80, x: -0.9 },
    { id: 'tomato', label: 'Add Fresh Tomato', color: 0xef4444, x: -0.58 },
    { id: 'jalapeno', label: 'Add Sliced Jalapeño', color: 0x16a34a, x: -0.26 },
    { id: 'mozzarella', label: 'Add Mozzarella Cheese', color: 0xfef3c7, x: 0.06 },
  ];

  ingredientBins.forEach((bin) => {
    const pan = new THREE.Group();
    pan.position.set(bin.x, 0.91, -0.22);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.24), steelMat);
    pan.add(rim);

    const foodFill = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.06, 0.2),
      new THREE.MeshStandardMaterial({ color: bin.color, roughness: 0.5 })
    );
    foodFill.position.y = 0.025;
    pan.add(foodFill);

    tagInteractive(pan, {
      id: `prep-${bin.id}`,
      kind: 'prep-ingredient',
      ingredient: bin.id,
      label: bin.label,
    });
    prepGroup.add(pan);
  });

  const assemblyAnchor = new THREE.Group();
  assemblyAnchor.position.set(-0.34, 0.935, 0.13);

  const prepTrayBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.02, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x1e2025, roughness: 0.4, metalness: 0.3 })
  );
  prepTrayBase.position.y = 0.01;
  assemblyAnchor.add(prepTrayBase);

  tagInteractive(assemblyAnchor, {
    id: 'prep-assembly',
    kind: 'prep-plate',
    label: 'Assembly Board (Add Held Item / Pick Up Tray)',
  });
  prepGroup.add(assemblyAnchor);

  const wrapStation = new THREE.Group();
  wrapStation.position.set(0.48, 0.91, 0.13);
  const wrapMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.04, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xe61919, roughness: 0.38 })
  );
  wrapStation.add(wrapMat);
  tagInteractive(wrapStation, {
    id: 'prep-plate',
    kind: 'prep-plate',
    label: 'Pick Up Plated Order',
  });
  prepGroup.add(wrapStation);

  const clearStation = new THREE.Group();
  clearStation.position.set(1.02, 0.91, 0.13);
  const clearPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.04, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.5 })
  );
  clearStation.add(clearPad);
  tagInteractive(clearStation, {
    id: 'prep-clear',
    kind: 'prep-clear',
    label: 'Clear Assembly Board',
  });
  prepGroup.add(clearStation);

  // Interactive Arbish Kids Meal Box Stack on Left End of Prep Island
  const kidsBoxStack = new THREE.Group();
  kidsBoxStack.position.set(-1.26, 0.91, 0.16);
  for (let kb = 0; kb < 2; kb++) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.14, 0.16),
      new THREE.MeshStandardMaterial({ color: kb === 0 ? 0xdc2626 : 0xfacc15, roughness: 0.55 })
    );
    box.position.set(0, 0.07 + kb * 0.14, 0);
    box.rotation.y = kb * 0.12;
    kidsBoxStack.add(box);
  }
  tagInteractive(kidsBoxStack, {
    id: 'prep-kids-box',
    kind: 'kids-box-bin',
    label: 'Add Kids Meal Box (+ Kids Meal)',
  });
  prepGroup.add(kidsBoxStack);

  // Interactive Arbish Kids Surprise Toy Bin next to Kids Meal Box Stack
  const kidsToyBin = new THREE.Group();
  kidsToyBin.position.set(-0.94, 0.91, 0.16);
  const toyTray = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.06, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
  );
  toyTray.position.y = 0.03;
  kidsToyBin.add(toyTray);
  [
    { x: -0.05, z: -0.025, color: 0xef4444 },
    { x: 0.05, z: -0.015, color: 0xfacc15 },
    { x: 0.0, z: 0.045, color: 0x22c55e },
  ].forEach((tc, idx) => {
    const miniCar = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.036, 0.095),
      new THREE.MeshPhysicalMaterial({ color: tc.color, roughness: 0.22, clearcoat: 0.75 })
    );
    miniCar.position.set(tc.x, 0.075, tc.z);
    miniCar.rotation.y = idx * 0.45 - 0.3;
    kidsToyBin.add(miniCar);
  });
  tagInteractive(kidsToyBin, {
    id: 'prep-kids-toy',
    kind: 'kids-toy-bin',
    label: 'Take Kids Surprise Toy (+ Kids Meal)',
  });
  prepGroup.add(kidsToyBin);

  group.add(prepGroup);

  // =========================================================================
  // 8. KITCHEN TRASH BIN, FIRE EXTINGUISHER & DIVIDER OUTLETS
  //    (Along Back Kitchen Divider X = +2.36, facing Front Kitchen cook aisle -X)
  // =========================================================================
  const trashGroup = new THREE.Group();
  trashGroup.position.set(2.04, 0, -2.95);
  trashGroup.rotation.y = -Math.PI / 2;

  const trashDarkMat = new THREE.MeshStandardMaterial({ color: 0x3f444e, roughness: 0.55 });
  const trashFrontMat = new THREE.MeshStandardMaterial({
    map: createTrashBinFrontTexture(anisotropy),
    roughness: 0.5,
  });
  const binBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.42), [
    trashDarkMat,
    trashDarkMat,
    trashDarkMat,
    trashDarkMat,
    trashFrontMat,
    trashDarkMat,
  ]);
  binBody.position.y = 0.34;
  binBody.castShadow = true;
  trashGroup.add(binBody);

  const binLid = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.44), darkSteelMat);
  binLid.position.y = 0.72;
  trashGroup.add(binLid);

  tagInteractive(trashGroup, {
    id: 'trash-bin',
    kind: 'trash',
    label: 'Trash Bin (Discard Held Item)',
  });
  group.add(trashGroup);

  const kitchenExtStand = new THREE.Group();
  kitchenExtStand.position.set(2.04, 0, -2.35);
  kitchenExtStand.rotation.y = -Math.PI / 2;
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.32), redAccentMat);
  standBase.position.y = 0.015;
  kitchenExtStand.add(standBase);
  const standPost = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.76, 8), redAccentMat);
  standPost.position.set(0, 0.38, -0.13);
  kitchenExtStand.add(standPost);
  const kExtTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.46, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.18, clearcoat: 0.85 })
  );
  kExtTank.position.set(0, 0.44, 0.02);
  kExtTank.castShadow = true;
  kitchenExtStand.add(kExtTank);
  const kExtValve = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.09, 10), darkSteelMat);
  kExtValve.position.set(0, 0.71, 0.02);
  kitchenExtStand.add(kExtValve);
  const kExtHose = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.34, 8), darkSteelMat);
  kExtHose.position.set(-0.06, 0.48, 0.06);
  kExtHose.rotation.z = 0.22;
  kitchenExtStand.add(kExtHose);
  group.add(kitchenExtStand);

  [-0.96, -0.68].forEach((oz) => {
    const isoBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.14, 0.11),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 })
    );
    isoBox.position.set(2.46, 0.84, oz);
    group.add(isoBox);
    const isoDial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10), darkSteelMat);
    isoDial.rotation.z = Math.PI / 2;
    isoDial.position.set(2.49, 0.85, oz);
    group.add(isoDial);
  });
  const blueHoseLoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.016, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 })
  );
  blueHoseLoop.rotation.y = Math.PI / 2;
  blueHoseLoop.position.set(2.47, 0.56, -0.82);
  group.add(blueHoseLoop);

  return {
    group,
    grillPatties: [null, null, null, null, null, null],
    grillSlotAnchors,
    grillProgressBars,
    bunSlotMesh: null,
    bunToasterAnchor,
    fryerBaskets,
    fryerOilMeshes,
    fryerProgressBars,
    fryerSlotAnchors,
    assemblyAnchor,
    ticketRailGroup,
    registerScreenMat,
    serveMatGlow,
    onlineTabletScreenMat,
    onlineDispatchGlow,
    onlineDeliveryBag,
    counterGatePivot,
  };
}

// ===========================================================================
// COMPOSITE 3D FOOD ITEM BUILDERS (MATCHED TO ARBISH BITES MENU)
// ===========================================================================
const BRIOCHE_BOTTOM_GEO = new THREE.LatheGeometry(
  [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.124, 0.0),
    new THREE.Vector2(0.144, 0.014),
    new THREE.Vector2(0.148, 0.032),
    new THREE.Vector2(0.142, 0.044),
    new THREE.Vector2(0.01, 0.044),
  ],
  22
);

const STRIPS_PLATTER_GEO = (() => {
  const w = 0.43;
  const d = 0.27;
  const r = 0.068;
  const hw = w * 0.5;
  const hd = d * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
})();

function buildSauceRamekinMesh(colorHex: number, radiusScale = 1): THREE.Group {
  const g = new THREE.Group();
  const cupMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.36 });
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046 * radiusScale, 0.035 * radiusScale, 0.04 * radiusScale, 18),
    cupMat
  );
  body.position.y = 0.02 * radiusScale;
  body.castShadow = true;
  g.add(body);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.046 * radiusScale, 0.004 * radiusScale, 8, 18),
    cupMat
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.039 * radiusScale;
  g.add(rim);

  const sauceMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.14,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });
  const pool = new THREE.Mesh(
    new THREE.CylinderGeometry(0.041 * radiusScale, 0.041 * radiusScale, 0.009 * radiusScale, 18),
    sauceMat
  );
  pool.position.y = 0.038 * radiusScale;
  g.add(pool);

  const swirl = new THREE.Mesh(
    new THREE.TorusGeometry(0.018 * radiusScale, 0.004 * radiusScale, 6, 14),
    sauceMat
  );
  swirl.rotation.x = Math.PI / 2;
  swirl.position.y = 0.042 * radiusScale;
  g.add(swirl);
  return g;
}

function buildDrapedCheddarSlice(angle = Math.PI / 6): THREE.Group {
  const g = new THREE.Group();
  g.rotation.y = angle;
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    roughness: 0.22,
    clearcoat: 0.58,
    clearcoatRoughness: 0.18,
  });
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.012, 0.245), mat);
  core.position.y = 0.006;
  g.add(core);

  // Melted drooping cheese corners wrapping down the patty edge
  [
    { x: 0.115, z: 0.115, rotY: Math.PI * 0.25 },
    { x: -0.115, z: 0.115, rotY: -Math.PI * 0.25 },
    { x: 0.115, z: -0.115, rotY: Math.PI * 0.75 },
    { x: -0.115, z: -0.115, rotY: -Math.PI * 0.75 },
  ].forEach((c) => {
    const flapPivot = new THREE.Group();
    flapPivot.position.set(c.x, 0.006, c.z);
    flapPivot.rotation.y = c.rotY;
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.01, 0.054), mat);
    flap.position.set(0, -0.014, 0.022);
    flap.rotation.x = 0.65;
    flapPivot.add(flap);
    g.add(flapPivot);
  });
  return g;
}

function buildFrillyLettuceBed(): THREE.Group {
  const g = new THREE.Group();
  const matLight = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.48 });
  const matRich = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.52 });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.138, 0.014, 14), matRich);
  core.position.y = 0.008;
  g.add(core);

  for (let i = 0; i < 11; i++) {
    const ang = (i / 11) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.036, 0.014, 6),
      i % 2 === 0 ? matLight : matRich
    );
    leaf.position.set(Math.cos(ang) * 0.128, 0.01 + (i % 3) * 0.003, Math.sin(ang) * 0.128);
    leaf.rotation.y = ang + 0.4;
    leaf.rotation.x = (i % 2 === 0 ? 1 : -1) * 0.18;
    leaf.scale.set(1.25, 1, 0.9);
    g.add(leaf);
  }
  return g;
}

function buildCrispyChickenStrip(isNashville: boolean, anisotropy: number): THREE.Group {
  const g = new THREE.Group();
  const breadingTex = createCrispyBreadingTexture(
    anisotropy,
    isNashville ? 'nashville' : 'golden'
  );
  const bumpTex = createCrispyBreadingBumpTexture(anisotropy);
  const mat = isNashville
    ? new THREE.MeshPhysicalMaterial({
        map: breadingTex,
        bumpMap: bumpTex,
        bumpScale: 0.02,
        roughness: 0.34,
        clearcoat: 0.48,
        clearcoatRoughness: 0.22,
      })
    : new THREE.MeshStandardMaterial({
        map: breadingTex,
        bumpMap: bumpTex,
        bumpScale: 0.022,
        roughness: 0.62,
      });

  // Tapered organic breaded tender built from sculpted overlapping crust nodes
  const segs = [
    { z: -0.048, r: 0.026, sx: 1.05, sy: 0.72, sz: 1.4 },
    { z: -0.01, r: 0.029, sx: 1.12, sy: 0.76, sz: 1.5 },
    { z: 0.032, r: 0.024, sx: 1.0, sy: 0.7, sz: 1.45 },
    { z: 0.064, r: 0.017, sx: 0.9, sy: 0.66, sz: 1.25 },
  ];
  segs.forEach((s, idx) => {
    const node = new THREE.Mesh(new THREE.DodecahedronGeometry(s.r, 1), mat);
    node.position.set((idx % 2 === 0 ? -1 : 1) * 0.004, s.r * s.sy * 0.82, s.z);
    node.scale.set(s.sx, s.sy, s.sz);
    node.rotation.set(idx * 0.3, idx * 0.7, idx * 0.2);
    node.castShadow = true;
    g.add(node);
  });
  return g;
}

function buildSpicedFriesCluster(count: number, spreadX: number, spreadZ: number, height: number): THREE.Group {
  const g = new THREE.Group();
  const fryMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 });
  const spiceMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.65 });
  for (let i = 0; i < count; i++) {
    const h = height * (0.78 + (i % 4) * 0.12);
    const fry = new THREE.Mesh(new THREE.BoxGeometry(0.015, h, 0.015), fryMat);
    const t = i / Math.max(1, count - 1);
    const ang = t * Math.PI * 2 + (i % 3) * 0.55;
    const rad = 0.2 + (i % 3) * 0.32;
    fry.position.set(
      Math.cos(ang) * spreadX * rad,
      h * 0.46,
      Math.sin(ang) * spreadZ * rad
    );
    fry.rotation.z = -Math.cos(ang) * 0.36;
    fry.rotation.x = Math.sin(ang) * 0.32;
    fry.rotation.y = ang;
    fry.castShadow = true;
    g.add(fry);

    if (i % 3 === 0) {
      const fleck = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.005, 0.005), spiceMat);
      fleck.position.set(fry.position.x, fry.position.y + h * 0.22, fry.position.z + 0.007);
      g.add(fleck);
    }
  }
  return g;
}

function buildStripsPlatterMesh(isNashville: boolean, anisotropy: number): THREE.Group {
  const platter = new THREE.Group();

  // Matte dark charcoal rounded-rectangle platter tray (matching menu photo)
  const platterMat = new THREE.MeshStandardMaterial({
    color: 0x16171b,
    roughness: 0.38,
    metalness: 0.08,
  });
  const basePlate = new THREE.Mesh(STRIPS_PLATTER_GEO, platterMat);
  basePlate.position.y = 0.022;
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  platter.add(basePlate);

  // Subtle glossy inner floor sheen
  const innerBed = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.004, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x202127, roughness: 0.45 })
  );
  innerBed.position.y = 0.026;
  platter.add(innerBed);

  // Left side mound of crispy golden fries
  const friesMound = buildSpicedFriesCluster(18, 0.055, 0.075, 0.1);
  friesMound.position.set(-0.135, 0.026, 0.015);
  platter.add(friesMound);

  // Upper center-left black sauce ramekin cup filled with orange dipping sauce
  const sauceCup = buildSauceRamekinMesh(0xfb923c, 0.78);
  sauceCup.position.set(-0.045, 0.026, -0.072);
  platter.add(sauceCup);

  // Shredded purple & pale-green coleslaw cabbage bed underneath the strips
  const slawPurpleMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.65 });
  const slawCreamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 });
  for (let i = 0; i < (isNashville ? 12 : 7); i++) {
    const strand = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.006, 0.01),
      i % 2 === 0 ? slawPurpleMat : slawCreamMat
    );
    strand.position.set(
      0.03 + (i % 4) * 0.042,
      0.03,
      -0.05 + Math.floor(i / 4) * 0.045
    );
    strand.rotation.y = i * 0.7;
    platter.add(strand);
  }

  // 4 diagonal crispy chicken tender strips laid side-by-side on the right
  [-0.012, 0.042, 0.096, 0.15].forEach((sx, idx) => {
    const strip = buildCrispyChickenStrip(isNashville, anisotropy);
    strip.position.set(sx, 0.03, 0.018 + (idx % 2 === 0 ? 0.008 : -0.006));
    strip.rotation.y = -0.28 + idx * 0.04;
    platter.add(strip);
  });

  return platter;
}

function buildWhiteSideCupBase(anisotropy: number): THREE.Group {
  const g = new THREE.Group();
  const cupMat = new THREE.MeshStandardMaterial({
    map: createArbishSideCupTexture(anisotropy),
    roughness: 0.62,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.068, 0.112, 22), cupMat);
  body.position.y = 0.056;
  body.rotation.y = -Math.PI * 0.5; // Face circular Arbish Bites logo forward
  body.castShadow = true;
  g.add(body);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.094, 0.006, 8, 22),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.111;
  g.add(rim);
  return g;
}

export function buildFoodMesh(
  type:
    | 'raw-patty'
    | 'cooked-patty'
    | 'burnt-patty'
    | 'raw-bun'
    | 'toasted-bun'
    | 'bottom-bun'
    | 'top-bun'
    | 'cheese'
    | 'lettuce'
    | 'tomato'
    | 'jalapeno'
    | 'mozzarella'
    | 'sauce'
    | 'classic-sauce'
    | 'cheese-sauce'
    | 'spicy-sauce'
    | 'maple-sauce'
    | 'cherry-sauce'
    | 'fries-cup'
    | 'chicken-box'
    | 'sides-box'
    | 'soda-cup'
    | 'diet-soda-cup'
    | 'water-bottle'
    | 'sun-top'
    | 'kids-box'
    | 'kids-toy',
  anisotropy = 4
): THREE.Group {
  const g = new THREE.Group();

  if (type === 'raw-patty' || type === 'cooked-patty' || type === 'burnt-patty') {
    const pattyState =
      type === 'raw-patty' ? 'raw' : type === 'cooked-patty' ? 'cooked' : 'burnt';
    const pattyTex = createBeefPattyTexture(anisotropy, pattyState);
    const mat = new THREE.MeshPhysicalMaterial({
      map: pattyTex,
      bumpMap: pattyTex,
      bumpScale: 0.016,
      roughness: type === 'raw-patty' ? 0.36 : type === 'cooked-patty' ? 0.46 : 0.88,
      metalness: 0.05,
      clearcoat: type === 'cooked-patty' ? 0.45 : type === 'raw-patty' ? 0.2 : 0.04,
      clearcoatRoughness: 0.24,
    });
    const patty = new THREE.Mesh(new THREE.CylinderGeometry(0.144, 0.152, 0.036, 20), mat);
    patty.position.y = 0.02;
    patty.castShadow = true;
    g.add(patty);

    // Lacy crispy smash-burger skirt rim + caramelized edge nibs
    const skirtColor =
      type === 'raw-patty' ? 0x991b1b : type === 'cooked-patty' ? 0x3f1d0b : 0x111111;
    const skirtMat = new THREE.MeshStandardMaterial({
      map: pattyTex,
      color: skirtColor,
      roughness: type === 'cooked-patty' ? 0.56 : 0.78,
      metalness: 0.04,
    });
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.158, 0.013, 18), skirtMat);
    skirt.position.y = 0.009;
    skirt.scale.set(1.03, 1, 0.97);
    skirt.castShadow = true;
    g.add(skirt);

    if (type === 'cooked-patty') {
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2 + 0.3;
        const nib = new THREE.Mesh(new THREE.DodecahedronGeometry(0.018, 0), skirtMat);
        nib.scale.set(1.3, 0.55, 1.0);
        nib.position.set(Math.cos(ang) * 0.152, 0.011, Math.sin(ang) * 0.148);
        nib.rotation.y = ang;
        g.add(nib);
      }
    }
    return g;
  }

  if (type === 'raw-bun' || type === 'toasted-bun' || type === 'bottom-bun') {
    const baseColor = type === 'raw-bun' ? 0xe5b77b : 0xd68c3e;
    const baseMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.55 });
    const base = new THREE.Mesh(BRIOCHE_BOTTOM_GEO, baseMat);
    base.castShadow = true;
    g.add(base);

    if (type !== 'bottom-bun') {
      const top = new THREE.Mesh(
        new THREE.SphereGeometry(0.146, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshPhysicalMaterial({
          map: createSesameBunTexture(anisotropy),
          roughness: type === 'raw-bun' ? 0.52 : 0.28,
          clearcoat: type === 'raw-bun' ? 0.12 : 0.58,
          clearcoatRoughness: 0.22,
        })
      );
      top.scale.y = 0.58;
      top.position.y = 0.044;
      top.castShadow = true;
      g.add(top);
    }
    return g;
  }

  if (type === 'top-bun') {
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.141, 0.012, 22),
      new THREE.MeshStandardMaterial({ color: 0xeac07b, roughness: 0.6 })
    );
    rim.position.y = 0.006;
    g.add(rim);
    const top = new THREE.Mesh(
      new THREE.SphereGeometry(0.147, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshPhysicalMaterial({
        map: createSesameBunTexture(anisotropy),
        roughness: 0.28,
        clearcoat: 0.58,
        clearcoatRoughness: 0.22,
      })
    );
    top.scale.y = 0.6;
    top.position.y = 0.01;
    top.castShadow = true;
    g.add(top);
    return g;
  }

  if (type === 'cheese') {
    return buildDrapedCheddarSlice(Math.PI / 6);
  }

  if (type === 'lettuce') {
    return buildFrillyLettuceBed();
  }

  if (type === 'tomato') {
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xef4444,
      roughness: 0.16,
      clearcoat: 0.75,
      clearcoatRoughness: 0.12,
    });
    [-0.05, 0.05].forEach((tx) => {
      const slice = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.018, 14), mat);
      slice.position.set(tx, 0.01, tx * 0.4);
      g.add(slice);
    });
    return g;
  }

  if (type === 'jalapeno') {
    const jMat = new THREE.MeshPhysicalMaterial({
      color: 0x16a34a,
      roughness: 0.24,
      clearcoat: 0.48,
    });
    [
      [-0.048, 0.024],
      [0.044, -0.026],
      [0.004, 0.052],
      [-0.018, -0.045],
      [0.052, 0.032],
    ].forEach(([jx, jz]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0085, 8, 14), jMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(jx, 0.01, jz);
      g.add(ring);
    });
    return g;
  }

  if (type === 'mozzarella') {
    const mozzMat = new THREE.MeshStandardMaterial({
      map: createCrispyBreadingTexture(anisotropy, 'golden'),
      bumpMap: createCrispyBreadingBumpTexture(anisotropy),
      bumpScale: 0.018,
      roughness: 0.58,
    });
    for (let i = 0; i < 4; i++) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 12), mozzMat);
      stick.rotation.z = Math.PI / 2;
      stick.position.set(0, 0.018, -0.06 + i * 0.04);
      g.add(stick);
    }
    return g;
  }

  if (
    type === 'sauce' ||
    type === 'classic-sauce' ||
    type === 'cheese-sauce' ||
    type === 'spicy-sauce' ||
    type === 'maple-sauce' ||
    type === 'cherry-sauce'
  ) {
    const sauceColor =
      type === 'cheese-sauce'
        ? 0xfbbf24
        : type === 'spicy-sauce'
          ? 0xdc2626
          : type === 'classic-sauce'
            ? 0xfb923c
            : type === 'cherry-sauce'
              ? 0x9f1239
              : 0xd97706;
    const sauceMat = new THREE.MeshPhysicalMaterial({
      color: sauceColor,
      roughness: 0.14,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });
    const glaze = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.122, 0.012, 16), sauceMat);
    glaze.position.y = 0.007;
    g.add(glaze);
    const accentRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.012, 8, 18),
      sauceMat
    );
    accentRing.rotation.x = Math.PI / 2;
    accentRing.position.y = 0.012;
    g.add(accentRing);
    return g;
  }

  if (type === 'fries-cup') {
    // Menu-matched Brushed Metallic Mini Fries Pail with Wire Bail Handle & Spiced Fries
    const pailMat = new THREE.MeshStandardMaterial({
      color: 0xc8b59a,
      metalness: 0.78,
      roughness: 0.3,
    });
    const pailBody = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.066, 0.145, 22), pailMat);
    pailBody.position.y = 0.0725;
    pailBody.castShadow = true;
    g.add(pailBody);

    const pailRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.0055, 8, 22),
      pailMat
    );
    pailRim.rotation.x = Math.PI / 2;
    pailRim.position.y = 0.144;
    g.add(pailRim);

    // Side wire bail lugs + arched wire handle resting naturally toward front
    const wireMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.88,
      roughness: 0.22,
    });
    [-0.096, 0.096].forEach((lx) => {
      const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.016, 8), wireMat);
      lug.rotation.z = Math.PI / 2;
      lug.position.set(lx, 0.132, 0);
      g.add(lug);
    });
    const bailPivot = new THREE.Group();
    bailPivot.position.set(0, 0.132, 0);
    bailPivot.rotation.x = 0.82;
    const bailArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.096, 0.0042, 8, 22, Math.PI),
      wireMat
    );
    bailPivot.add(bailArc);
    g.add(bailPivot);

    const fryBed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.076, 0.032, 16),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.56 })
    );
    fryBed.position.y = 0.132;
    g.add(fryBed);

    const friesCluster = buildSpicedFriesCluster(18, 0.072, 0.072, 0.125);
    friesCluster.position.y = 0.135;
    g.add(friesCluster);
    return g;
  }

  if (type === 'chicken-box') {
    // Dark rounded platter with 4 golden crispy chicken strips, fries & orange sauce cup
    const platter = buildStripsPlatterMesh(false, anisotropy);
    platter.scale.setScalar(0.82);
    return platter;
  }

  if (type === 'sides-box') {
    // Clean matte white flared Arbish Bites cup with crispy breaded onion rings
    const cup = buildWhiteSideCupBase(anisotropy);
    g.add(cup);
    const ringMat = new THREE.MeshStandardMaterial({
      map: createCrispyBreadingTexture(anisotropy, 'golden'),
      bumpMap: createCrispyBreadingBumpTexture(anisotropy),
      bumpScale: 0.018,
      roughness: 0.58,
    });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 10, 18), ringMat);
      ring.rotation.x = Math.PI / 2 + 0.32;
      ring.rotation.z = ang * 0.4;
      ring.position.set(Math.cos(ang) * 0.024, 0.105 + i * 0.008, Math.sin(ang) * 0.024);
      ring.castShadow = true;
      g.add(ring);
    }
    return g;
  }

  if (type === 'water-bottle') {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.04, 0.21, 14),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.85,
        roughness: 0.1,
      })
    );
    bottle.position.y = 0.105;
    g.add(bottle);
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.06, 14),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
    );
    label.position.y = 0.1;
    g.add(label);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.025, 10),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.35 })
    );
    cap.position.y = 0.22;
    g.add(cap);
    return g;
  }

  if (type === 'sun-top') {
    const sunTopFrontMat = new THREE.MeshStandardMaterial({
      map: createSunTopCartonTexture(0xea580c, 'ORANGE', anisotropy),
      roughness: 0.34,
    });
    const sunTopSideMat = new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.38,
    });
    const carton = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.145, 0.056), [
      sunTopSideMat,
      sunTopSideMat,
      sunTopSideMat,
      sunTopSideMat,
      sunTopFrontMat,
      sunTopFrontMat,
    ]);
    carton.position.y = 0.073;
    carton.castShadow = true;
    g.add(carton);

    const strawMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 });
    const strawStem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.055, 8), strawMat);
    strawStem.position.set(0.022, 0.165, 0.005);
    g.add(strawStem);
    const strawTip = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.032, 8), strawMat);
    strawTip.rotation.z = -0.85;
    strawTip.position.set(0.034, 0.193, 0.005);
    g.add(strawTip);
    return g;
  }

  if (type === 'kids-box') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.15, 0.17),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
    );
    box.position.y = 0.075;
    g.add(box);
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.035, 0.18),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
    );
    roof.position.y = 0.16;
    g.add(roof);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.038, 0.008, 6, 12, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.35 })
    );
    handle.position.y = 0.175;
    g.add(handle);
    return g;
  }

  if (type === 'kids-toy') {
    // Arbish Racer Surprise Toy Car (red chassis, yellow spoiler/roof, windshield & 4 wheels)
    const toyBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.032, 0.155),
      new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.22, clearcoat: 0.85 })
    );
    toyBody.position.y = 0.028;
    toyBody.castShadow = true;
    g.add(toyBody);

    const toyCabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.074, 0.026, 0.078),
      new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.25, clearcoat: 0.8 })
    );
    toyCabin.position.set(0, 0.056, -0.01);
    g.add(toyCabin);

    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.018, 0.025),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.12, metalness: 0.3 })
    );
    visor.position.set(0, 0.054, 0.022);
    g.add(visor);

    const spoiler = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.01, 0.022),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
    );
    spoiler.position.set(0, 0.054, -0.065);
    g.add(spoiler);

    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    [
      [-0.05, 0.048],
      [0.05, 0.048],
      [-0.05, -0.048],
      [0.05, -0.048],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.014, 12), wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.017, wz);
      g.add(wheel);
    });
    return g;
  }

  const isDiet = type === 'diet-soda-cup';
  const canBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.044, 0.165, 18),
    new THREE.MeshStandardMaterial({
      map: createPepsiCanTexture(anisotropy, isDiet),
      metalness: 0.48,
      roughness: 0.24,
    })
  );
  canBody.position.y = 0.086;
  canBody.rotation.y = -Math.PI * 0.3;
  canBody.castShadow = true;
  g.add(canBody);

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.85,
    roughness: 0.22,
  });
  const topChime = new THREE.Mesh(
    new THREE.CylinderGeometry(0.039, 0.044, 0.012, 18),
    aluminumMat
  );
  topChime.position.y = 0.172;
  g.add(topChime);

  const pullTab = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.006, 0.028),
    aluminumMat
  );
  pullTab.position.set(0, 0.179, 0.008);
  g.add(pullTab);

  return g;
}

export function buildBroomMesh(): THREE.Group {
  const g = new THREE.Group();

  const handleMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    roughness: 0.44,
    metalness: 0.08,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.42,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.48,
    metalness: 0.25,
  });
  const bristleMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.88,
  });
  const bristleEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    roughness: 0.92,
  });

  // Wooden broom shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, 1.12, 12), handleMat);
  shaft.position.y = 0.72;
  shaft.castShadow = true;
  g.add(shaft);

  // Red ergonomic top grip & hang loop cap
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.021, 0.16, 12), gripMat);
  grip.position.y = 1.24;
  g.add(grip);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.023, 10, 8), collarMat);
  cap.position.y = 1.325;
  g.add(cap);

  // Broom head shroud / block
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.078), gripMat);
  block.position.y = 0.165;
  block.castShadow = true;
  g.add(block);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.065, 12), collarMat);
  collar.position.y = 0.21;
  g.add(collar);

  // Dense flared sweeping bristles
  const bristleBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.125, 0.086), bristleMat);
  bristleBody.position.y = 0.082;
  bristleBody.castShadow = true;
  g.add(bristleBody);

  const bristleTip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.032, 0.094), bristleEdgeMat);
  bristleTip.position.y = 0.018;
  g.add(bristleTip);

  return g;
}

export function buildPlatedTrayMesh(itemId: MenuItemId, anisotropy = 4): THREE.Group {
  const trayGroup = new THREE.Group();
  const tray = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.025, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 })
  );
  tray.position.y = 0.0125;
  trayGroup.add(tray);

  const liner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.34),
    new THREE.MeshStandardMaterial({
      map: createArbishTrayPaperTexture(anisotropy),
      roughness: 0.82,
    })
  );
  liner.rotation.x = -Math.PI / 2;
  liner.position.y = 0.027;
  trayGroup.add(liner);

  const addBurger = (
    x: number,
    z: number,
    variant: 'classic' | 'double' | 'supreme'
  ) => {
    const burger = new THREE.Group();
    burger.position.set(x, 0.028, z);
    let y = 0;

    // 1. Pillowy brioche bottom bun
    const bottomBun = buildFoodMesh('bottom-bun', anisotropy);
    bottomBun.position.y = y;
    burger.add(bottomBun);
    y += 0.04;

    if (variant === 'classic') {
      // ARBISH CLASSIC: Special sauce + lush frilly green lettuce + thick seared beef patty + draped cheese + glossy brioche bun
      const classicSauce = buildFoodMesh('classic-sauce', anisotropy);
      classicSauce.position.y = y;
      burger.add(classicSauce);
      y += 0.008;

      const lettuce = buildFrillyLettuceBed();
      lettuce.position.y = y;
      burger.add(lettuce);
      y += 0.016;

      const thickPatty = buildFoodMesh('cooked-patty', anisotropy);
      thickPatty.scale.set(1.02, 1.38, 1.02);
      thickPatty.position.y = y;
      burger.add(thickPatty);
      y += 0.05;

      const cheese = buildDrapedCheddarSlice(0.42);
      cheese.position.y = y;
      burger.add(cheese);
      y += 0.012;
    } else if (variant === 'double') {
      // DOUBLE SMASH: Special sauce + 2 lacy smash beef patties + double draped melted cheese + glossy brioche bun
      const baseSauce = buildFoodMesh('classic-sauce', anisotropy);
      baseSauce.position.y = y;
      burger.add(baseSauce);
      y += 0.008;

      const p1 = buildFoodMesh('cooked-patty', anisotropy);
      p1.scale.set(1.04, 0.9, 1.04);
      p1.position.y = y;
      burger.add(p1);
      y += 0.032;

      const c1 = buildDrapedCheddarSlice(0.28);
      c1.position.y = y;
      burger.add(c1);
      y += 0.011;

      const p2 = buildFoodMesh('cooked-patty', anisotropy);
      p2.scale.set(1.02, 0.9, 1.02);
      p2.position.y = y;
      burger.add(p2);
      y += 0.032;

      const c2 = buildDrapedCheddarSlice(-0.48);
      c2.position.y = y;
      burger.add(c2);
      y += 0.012;
    } else {
      // SUPREME SMASH: 2 smash beef patties + melted cheese + creamy pale-gold oregano special sauce + glossy brioche bun
      const p1 = buildFoodMesh('cooked-patty', anisotropy);
      p1.scale.set(1.03, 0.9, 1.03);
      p1.position.y = y;
      burger.add(p1);
      y += 0.032;

      const c1 = buildDrapedCheddarSlice(0.35);
      c1.position.y = y;
      burger.add(c1);
      y += 0.011;

      const p2 = buildFoodMesh('cooked-patty', anisotropy);
      p2.scale.set(1.02, 0.9, 1.02);
      p2.position.y = y;
      burger.add(p2);
      y += 0.032;

      const c2 = buildDrapedCheddarSlice(-0.35);
      c2.position.y = y;
      burger.add(c2);
      y += 0.01;

      const oreganoMat = new THREE.MeshPhysicalMaterial({
        map: createOreganoSauceTexture(anisotropy),
        roughness: 0.16,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      });
      const oreganoLayer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.132, 0.138, 0.014, 20),
        oreganoMat
      );
      oreganoLayer.position.y = y + 0.005;
      burger.add(oreganoLayer);
      y += 0.014;
    }

    const topBun = buildFoodMesh('top-bun', anisotropy);
    topBun.position.y = y;
    burger.add(topBun);
    trayGroup.add(burger);
  };

  const addLoadedArbishBowl = (kind: 'brisket' | 'nashville' | 'arbish') => {
    const bowl = new THREE.Group();
    bowl.position.set(0, 0.028, 0);

    const bowlBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.142, 0.104, 0.108, 24),
      new THREE.MeshStandardMaterial({
        map: createArbishBowlTexture(anisotropy, kind),
        roughness: 0.68,
      })
    );
    bowlBody.position.y = 0.054;
    bowlBody.rotation.y = -Math.PI * 0.5; // Face printed ARBISH badge forward
    bowlBody.castShadow = true;
    bowl.add(bowlBody);

    const bowlRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.142, 0.006, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xd6a46e, roughness: 0.65 })
    );
    bowlRim.rotation.x = Math.PI / 2;
    bowlRim.position.y = 0.108;
    bowl.add(bowlRim);

    const friesBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.132, 0.114, 0.028, 20),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.54 })
    );
    friesBase.position.y = 0.102;
    bowl.add(friesBase);

    // Individual crispy fry sticks poking around the bowl perimeter
    const bowlFries = buildSpicedFriesCluster(14, 0.105, 0.105, 0.055);
    bowlFries.position.y = 0.092;
    bowl.add(bowlFries);

    // Crispy chicken / braised brisket chunks piled across the center
    const chunkMat =
      kind === 'brisket'
        ? new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.68 })
        : new THREE.MeshStandardMaterial({
            map: createCrispyBreadingTexture(
              anisotropy,
              kind === 'nashville' ? 'nashville' : 'golden'
            ),
            bumpMap: createCrispyBreadingBumpTexture(anisotropy),
            bumpScale: 0.018,
            roughness: kind === 'nashville' ? 0.38 : 0.6,
          });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.2;
      const rad = i < 6 ? 0.068 : 0.024;
      const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.026, 1), chunkMat);
      chunk.scale.set(1.2, 0.78, 0.95);
      chunk.position.set(Math.cos(ang) * rad, 0.128 + (i % 2) * 0.008, Math.sin(ang) * rad);
      chunk.rotation.set(i * 0.5, ang, i * 0.3);
      chunk.castShadow = true;
      bowl.add(chunk);
    }

    // Creamy cheese sauce zig-zag drizzle ribbons
    const cheeseDrizzleMat = new THREE.MeshPhysicalMaterial({
      color: kind === 'brisket' ? 0xfde68a : 0xfbbf24,
      roughness: 0.18,
      clearcoat: 0.82,
    });
    for (let s = -2; s <= 2; s++) {
      const ribbon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.007, 0.007, 0.19, 8),
        cheeseDrizzleMat
      );
      ribbon.rotation.z = Math.PI / 2;
      ribbon.rotation.y = 0.35 + (s % 2) * 0.18;
      ribbon.position.set(0, 0.144, s * 0.028);
      bowl.add(ribbon);
    }

    // Sliced green jalapeño rings (present on all 3 loaded bowls in menu)
    const jal = buildFoodMesh('jalapeno', anisotropy);
    jal.position.y = 0.146;
    bowl.add(jal);

    if (kind === 'brisket') {
      // Ruby-red pomegranate arils & dark glossy pomegranate molasses drizzle
      const pomMat = new THREE.MeshPhysicalMaterial({
        color: 0xbe123c,
        roughness: 0.16,
        clearcoat: 0.92,
      });
      [
        [-0.055, 0.01],
        [-0.02, -0.045],
        [0.03, 0.05],
        [0.06, -0.02],
        [0.0, 0.012],
        [-0.042, 0.055],
        [0.045, 0.015],
      ].forEach(([px, pz]) => {
        const seed = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 8, 8), pomMat);
        seed.position.set(px, 0.152, pz);
        bowl.add(seed);
      });

      const molassesMat = new THREE.MeshPhysicalMaterial({
        color: 0x4c0519,
        roughness: 0.1,
        clearcoat: 0.96,
      });
      [-0.025, 0.025].forEach((mz, idx) => {
        const drizzle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0055, 0.0055, 0.18, 8),
          molassesMat
        );
        drizzle.rotation.z = Math.PI / 2;
        drizzle.rotation.y = idx === 0 ? -0.45 : 0.25;
        drizzle.position.set(0, 0.151, mz);
        bowl.add(drizzle);
      });
    }

    trayGroup.add(bowl);
  };

  if (itemId === 'classic-burger') {
    addBurger(0, 0, 'classic');
  } else if (itemId === 'double-burger') {
    addBurger(0, 0, 'double');
  } else if (itemId === 'truffle-smash') {
    addBurger(0, 0, 'supreme');
  } else if (itemId === 'crispy-chicken-burger') {
    // NASHVILLE STRIPS: Dark platter with 4 crimson Nashville strips, purple slaw, fries & orange sauce cup
    const platter = buildStripsPlatterMesh(true, anisotropy);
    platter.position.set(0, 0.028, 0);
    trayGroup.add(platter);
  } else if (itemId === 'chicken-bites') {
    // CHICKEN STRIPS: Dark platter with 4 golden crispy strips, fries & orange sauce cup
    const platter = buildStripsPlatterMesh(false, anisotropy);
    platter.position.set(0, 0.028, 0);
    trayGroup.add(platter);
  } else if (itemId === 'brisket-fries') {
    addLoadedArbishBowl('brisket');
  } else if (itemId === 'nashville-fries') {
    addLoadedArbishBowl('nashville');
  } else if (itemId === 'arbish-fries') {
    addLoadedArbishBowl('arbish');
  } else if (itemId === 'loaded-fries') {
    const fries = buildFoodMesh('fries-cup', anisotropy);
    fries.position.set(0, 0.028, 0);
    trayGroup.add(fries);
  } else if (itemId === 'jalapeno-bites' || itemId === 'cheesy-bites') {
    const isJalapeno = itemId === 'jalapeno-bites';
    const cup = buildWhiteSideCupBase(anisotropy);
    cup.position.set(0, 0.028, 0);
    trayGroup.add(cup);

    const biteMat = new THREE.MeshStandardMaterial({
      map: createCrispyBreadingTexture(anisotropy, isJalapeno ? 'popper' : 'golden'),
      bumpMap: createCrispyBreadingBumpTexture(anisotropy),
      bumpScale: 0.02,
      roughness: 0.56,
    });
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      const bite = isJalapeno
        ? new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), biteMat)
        : new THREE.Mesh(new THREE.DodecahedronGeometry(0.032, 1), biteMat);
      if (isJalapeno) {
        bite.scale.set(0.95, 1.38, 0.95);
        bite.rotation.z = Math.cos(ang) * 0.28;
      }
      bite.position.set(Math.cos(ang) * 0.034, 0.142, Math.sin(ang) * 0.034);
      bite.castShadow = true;
      trayGroup.add(bite);

      if (!isJalapeno) {
        const meltSpot = new THREE.Mesh(
          new THREE.SphereGeometry(0.011, 8, 8),
          new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.22, clearcoat: 0.6 })
        );
        meltSpot.position.set(Math.cos(ang) * 0.034, 0.165, Math.sin(ang) * 0.034 + 0.014);
        trayGroup.add(meltSpot);
      }
    }
  } else if (itemId === 'mozzarella-sticks') {
    const cup = buildWhiteSideCupBase(anisotropy);
    cup.position.set(-0.075, 0.093, 0);
    cup.rotation.z = -Math.PI * 0.42; // Tilted on its side like the menu photo
    trayGroup.add(cup);

    const stickMat = new THREE.MeshStandardMaterial({
      map: createCrispyBreadingTexture(anisotropy, 'golden'),
      bumpMap: createCrispyBreadingBumpTexture(anisotropy),
      bumpScale: 0.018,
      roughness: 0.58,
    });
    const gooeyCheeseMat = new THREE.MeshPhysicalMaterial({
      color: 0xfef9c3,
      roughness: 0.18,
      clearcoat: 0.72,
    });
    [
      { x: 0.055, y: 0.048, z: -0.045, rz: Math.PI / 2, ry: 0.16 },
      { x: 0.065, y: 0.048, z: -0.012, rz: Math.PI / 2, ry: -0.08 },
      { x: 0.062, y: 0.048, z: 0.024, rz: Math.PI / 2, ry: 0.12 },
      { x: 0.072, y: 0.074, z: 0.008, rz: Math.PI / 2 - 0.18, ry: -0.22 },
    ].forEach((st, idx) => {
      const stick = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.115, 6, 12), stickMat);
      stick.rotation.set(0, st.ry, st.rz);
      stick.position.set(st.x, st.y, st.z);
      stick.castShadow = true;
      trayGroup.add(stick);
      if (idx === 3) {
        // Gooey white melted mozzarella pull peeking out of the top stick
        const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.04, 10), gooeyCheeseMat);
        pull.rotation.z = Math.PI / 2;
        pull.rotation.y = -0.3;
        pull.position.set(st.x + 0.075, st.y - 0.008, st.z + 0.015);
        trayGroup.add(pull);
      }
    });
  } else if (itemId === 'onion-rings') {
    const cup = buildWhiteSideCupBase(anisotropy);
    cup.position.set(-0.085, 0.093, 0);
    cup.rotation.z = -Math.PI * 0.44;
    trayGroup.add(cup);

    const ringMat = new THREE.MeshStandardMaterial({
      map: createCrispyBreadingTexture(anisotropy, 'golden'),
      bumpMap: createCrispyBreadingBumpTexture(anisotropy),
      bumpScale: 0.02,
      roughness: 0.6,
    });
    [
      { x: 0.04, y: 0.042, z: -0.036, rx: Math.PI / 2, ry: 0.15 },
      { x: 0.085, y: 0.042, z: 0.015, rx: Math.PI / 2, ry: -0.1 },
      { x: 0.055, y: 0.056, z: 0.048, rx: Math.PI / 2 - 0.25, ry: 0.2 },
      { x: 0.12, y: 0.052, z: -0.028, rx: Math.PI / 2 - 0.2, ry: -0.2 },
      { x: 0.095, y: 0.068, z: 0.01, rx: Math.PI / 2 + 0.28, ry: 0.1 },
      { x: 0.018, y: 0.072, z: 0.005, rx: Math.PI / 2 - 0.35, ry: 0.0 },
    ].forEach((r) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0125, 10, 20), ringMat);
      ring.rotation.set(r.rx, r.ry, 0);
      ring.position.set(r.x, r.y, r.z);
      ring.castShadow = true;
      trayGroup.add(ring);
    });
  } else if (
    itemId === 'cheese-sauce' ||
    itemId === 'spicy-sauce' ||
    itemId === 'classic-sauce' ||
    itemId === 'maple-sauce' ||
    itemId === 'cherry-sauce'
  ) {
    const color =
      itemId === 'cheese-sauce'
        ? 0xfbbf24
        : itemId === 'spicy-sauce'
          ? 0xdc2626
          : itemId === 'classic-sauce'
            ? 0xfb923c
            : itemId === 'cherry-sauce'
              ? 0x9f1239
              : 0xd97706;
    const cup = buildSauceRamekinMesh(color, 1.15);
    cup.position.set(0, 0.028, 0);
    trayGroup.add(cup);
  } else if (itemId === 'soft-drink') {
    const soda = buildFoodMesh('soda-cup', anisotropy);
    soda.position.set(0, 0.028, 0);
    trayGroup.add(soda);
  } else if (itemId === 'diet-soda') {
    const diet = buildFoodMesh('diet-soda-cup', anisotropy);
    diet.position.set(0, 0.028, 0);
    trayGroup.add(diet);
  } else if (itemId === 'water-bottle') {
    const water = buildFoodMesh('water-bottle', anisotropy);
    water.position.set(0, 0.028, 0);
    trayGroup.add(water);
  } else if (itemId === 'sun-top') {
    const sunTop = buildFoodMesh('sun-top', anisotropy);
    sunTop.position.set(0, 0.028, 0);
    trayGroup.add(sunTop);
  } else if (itemId === 'kids-meal') {
    const kidsBox = buildFoodMesh('kids-box', anisotropy);
    kidsBox.position.set(-0.11, 0.028, 0.04);
    trayGroup.add(kidsBox);
    const kidsToy = buildFoodMesh('kids-toy', anisotropy);
    kidsToy.position.set(-0.11, 0.028, -0.12);
    kidsToy.rotation.y = 0.38;
    trayGroup.add(kidsToy);
    const fries = buildFoodMesh('fries-cup', anisotropy);
    fries.scale.setScalar(0.85);
    fries.position.set(0.14, 0.028, 0.05);
    trayGroup.add(fries);
    const soda = buildFoodMesh('soda-cup', anisotropy);
    soda.scale.setScalar(0.85);
    soda.position.set(0.14, 0.028, -0.09);
    trayGroup.add(soda);
  } else if (itemId === 'bites-combo') {
    addBurger(-0.12, 0.02, 'classic');
    const fries = buildFoodMesh('fries-cup', anisotropy);
    fries.position.set(0.14, 0.028, 0.05);
    trayGroup.add(fries);
    const soda = buildFoodMesh('soda-cup', anisotropy);
    soda.position.set(0.14, 0.028, -0.09);
    trayGroup.add(soda);
  } else if (itemId === 'spicy-chicken-meal') {
    const platter = buildStripsPlatterMesh(false, anisotropy);
    platter.scale.setScalar(0.68);
    platter.position.set(-0.11, 0.028, 0.01);
    trayGroup.add(platter);
    const fries = buildFoodMesh('fries-cup', anisotropy);
    fries.position.set(0.16, 0.028, 0.06);
    trayGroup.add(fries);
    const soda = buildFoodMesh('soda-cup', anisotropy);
    soda.position.set(0.16, 0.028, -0.09);
    trayGroup.add(soda);
  } else if (itemId === 'double-smash-meal') {
    addBurger(-0.12, 0.02, 'double');
    const fries = buildFoodMesh('fries-cup', anisotropy);
    fries.position.set(0.14, 0.028, 0.05);
    trayGroup.add(fries);
    const soda = buildFoodMesh('soda-cup', anisotropy);
    soda.position.set(0.14, 0.028, -0.09);
    trayGroup.add(soda);
  }

  return trayGroup;
}

// ===========================================================================
// COMPOSITE ARTICULATED REALISTIC 3D HUMAN BUILDERS
// ===========================================================================
export interface CustomerRig {
  group: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftKneePivot: THREE.Group;
  rightKneePivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  headGroup: THREE.Group;
  torsoMesh?: THREE.Mesh;
  leftEyelid?: THREE.Mesh;
  rightEyelid?: THREE.Mesh;
  statusHalo: THREE.Mesh;
  heldTrayAnchor: THREE.Group;
  cashProp?: THREE.Group;
  updateOutfitColor?: (nextColor: number) => void;
  updatePantsColor?: (nextColor: number) => void;
  setOwnerRoyalPants?: (enabled: boolean) => void;
  setOutfitStyle?: (style: HumanOutfitStyle, shirtColor: number) => void;
  setFestivalTheme?: (theme: FestivalThemeId, suppressHeadwear?: boolean) => void;
  setCustomClothesTexture?: (dataUrl: string | null) => void;
  setCustomFaceTexture?: (dataUrl: string | null) => void;
  disposeOutfitTextures?: () => void;
}

const TORSO_LATHE_PROFILE: THREE.Vector2[] = [
  new THREE.Vector2(0.01, 0.0),
  new THREE.Vector2(0.128, 0.018),
  new THREE.Vector2(0.114, 0.145),
  new THREE.Vector2(0.126, 0.275),
  new THREE.Vector2(0.158, 0.425),
  new THREE.Vector2(0.148, 0.535),
  new THREE.Vector2(0.09, 0.592),
  new THREE.Vector2(0.056, 0.622),
  new THREE.Vector2(0.01, 0.63),
];

const HUMAN_TORSO_GEO = new THREE.LatheGeometry(TORSO_LATHE_PROFILE, 24, -Math.PI / 2, Math.PI * 2);
const HUMAN_TORSO_GEO_LIGHT = new THREE.LatheGeometry(TORSO_LATHE_PROFILE, 14, -Math.PI / 2, Math.PI * 2);

const makeLimbLathe = (pts: Array<[number, number]>, segs: number) =>
  new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    segs
  );

// Muscular anatomical limb geometries (shared across all characters, zero runtime allocation)
const THIGH_PTS: Array<[number, number]> = [
  [0.064, -0.36],
  [0.073, -0.26],
  [0.088, -0.14],
  [0.092, -0.05],
  [0.085, 0.0],
];
const CALF_PTS: Array<[number, number]> = [
  [0.043, -0.36],
  [0.048, -0.27],
  [0.068, -0.15],
  [0.069, -0.07],
  [0.063, 0.0],
];
const UPPER_ARM_PTS: Array<[number, number]> = [
  [0.045, -0.24],
  [0.052, -0.16],
  [0.058, -0.08],
  [0.06, -0.02],
  [0.054, 0.0],
];
const FOREARM_PTS: Array<[number, number]> = [
  [0.032, -0.23],
  [0.038, -0.15],
  [0.048, -0.06],
  [0.047, -0.01],
  [0.043, 0.0],
];

const HUMAN_THIGH_GEO = makeLimbLathe(THIGH_PTS, 16);
const HUMAN_THIGH_GEO_LIGHT = makeLimbLathe(THIGH_PTS, 10);
const HUMAN_CALF_GEO = makeLimbLathe(CALF_PTS, 16);
const HUMAN_CALF_GEO_LIGHT = makeLimbLathe(CALF_PTS, 10);
const HUMAN_UPPER_ARM_GEO = makeLimbLathe(UPPER_ARM_PTS, 14);
const HUMAN_UPPER_ARM_GEO_LIGHT = makeLimbLathe(UPPER_ARM_PTS, 9);
const HUMAN_FOREARM_GEO = makeLimbLathe(FOREARM_PTS, 14);
const HUMAN_FOREARM_GEO_LIGHT = makeLimbLathe(FOREARM_PTS, 9);

function createSculptedHeadGeometry(segW: number, segH: number, jawSharpness: number): THREE.BufferGeometry {
  // SphereGeometry rotated y=-PI/2 later means local +X is face front, +Y is crown, +/-Z are left/right sides
  const geo = new THREE.SphereGeometry(0.116, segW, segH);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const absZ = Math.abs(z);

    // Slight natural vertical skull elongation
    y *= 1.12;

    // Taper side temples for realistic human cranium silhouette instead of a round ball
    if (absZ > 0.045) {
      z *= 0.9;
    }

    // Back of skull occiput tuck at base
    if (x < -0.015 && y < -0.02) {
      y += (-0.02 - y) * 0.22;
      x += 0.008;
    }

    // Supraorbital brow ridge
    if (x > 0.055 && y > 0.02 && y < 0.05 && absZ < 0.066) {
      const m = (1 - Math.abs(y - 0.035) / 0.016) * (1 - absZ / 0.068);
      if (m > 0) x += 0.006 * m;
    }

    // Subtle orbital curves aligned to painted eyes (y ~ +0.018)
    if (x > 0.055 && y > -0.002 && y < 0.032 && absZ > 0.016 && absZ < 0.056) {
      const dy = 1 - Math.abs(y - 0.016) / 0.018;
      const dz = 1 - Math.abs(absZ - 0.036) / 0.022;
      if (dy > 0 && dz > 0) {
        x -= 0.0045 * dy * dz;
      }
    }

    // Zygomatic cheekbones
    if (x > 0.038 && y > -0.032 && y < 0.006 && absZ > 0.032 && absZ < 0.078) {
      const dy = 1 - Math.abs(y + 0.012) / 0.02;
      const dz = 1 - Math.abs(absZ - 0.054) / 0.026;
      if (dy > 0 && dz > 0) {
        const m = dy * dz;
        x += 0.007 * m;
        z += Math.sign(z) * 0.006 * m;
      }
    }

    // Continuous anatomical nasal bridge & sculpted nose tip + mouth mound
    if (x > 0.072 && absZ < 0.019 && y > -0.024 && y < 0.02) {
      const wZ = 1 - absZ / 0.019;
      const tipBoost = y < -0.004 ? (1 - Math.abs(y + 0.013) / 0.012) * 0.0085 : 0;
      x += (0.0085 + Math.max(0, tipBoost)) * wZ;
    }
    if (x > 0.07 && absZ < 0.036 && y > -0.068 && y < -0.034) {
      x += 0.005 * (1 - absZ / 0.036);
    }

    // Lower face cheek hollow + sculpted mandibular jawline & forward chin
    if (y < -0.018) {
      const t = Math.min(1, (-0.018 - y) / 0.105);
      // Cheek hollow below zygoma
      if (x > 0.015 && absZ > 0.042 && y > -0.065) {
        z -= Math.sign(z) * 0.0065 * Math.sin(t * Math.PI);
      }
      // Taper lower jaw width toward chin while keeping defined jaw corners
      const widthScale = 1 - t * (0.28 - jawSharpness * 0.09);
      z *= widthScale;
      if (x > 0.025) {
        x += t * (0.013 + jawSharpness * 0.005);
      }
      if (absZ < 0.038 && x > 0.04 && y < -0.06) {
        y -= 0.011 * (1 - absZ / 0.038);
      }
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

const HUMAN_HEAD_GEO_CHISELED = createSculptedHeadGeometry(28, 22, 1.0);
const HUMAN_HEAD_GEO_SOFT = createSculptedHeadGeometry(28, 22, 0.35);
const HUMAN_HEAD_GEO_LIGHT = createSculptedHeadGeometry(18, 14, 0.7);

const SHOE_SOLE_SHAPE = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.048, -0.082);
  s.quadraticCurveTo(0, -0.098, 0.048, -0.082);
  s.lineTo(0.056, 0.068);
  s.quadraticCurveTo(0.054, 0.148, 0, 0.152);
  s.quadraticCurveTo(-0.054, 0.148, -0.056, 0.068);
  s.closePath();
  return s;
})();

const SHOE_SOLE_GEO = (() => {
  const geo = new THREE.ExtrudeGeometry(SHOE_SOLE_SHAPE, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
})();

const CAP_VISOR_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.088, 0);
  s.quadraticCurveTo(0, -0.018, 0.088, 0);
  s.quadraticCurveTo(0.082, 0.095, 0, 0.115);
  s.quadraticCurveTo(-0.082, 0.095, -0.088, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.01,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2 + 0.12);
  return geo;
})();

// Shared zero-allocation geometries for 3D Islamic festival headwear & garments
const FEST_GHUTRA_DOME_GEO = new THREE.SphereGeometry(0.129, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52);
const FEST_GHUTRA_DRAPE_GEO = new THREE.CylinderGeometry(
  0.128,
  0.148,
  0.24,
  16,
  1,
  true,
  Math.PI * 0.35,
  Math.PI * 1.3
);
const FEST_AGAL_RING_GEO = new THREE.TorusGeometry(0.118, 0.015, 8, 22);
const FEST_KUFI_CROWN_GEO = new THREE.CylinderGeometry(0.122, 0.125, 0.064, 18);
const FEST_KUFI_TOP_GEO = new THREE.SphereGeometry(0.122, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42);
const FEST_KUFI_TRIM_GEO = new THREE.CylinderGeometry(0.127, 0.127, 0.02, 18);
const FEST_CAPE_GEO = new THREE.BoxGeometry(0.38, 0.62, 0.022);
const FEST_SASH_GEO = new THREE.BoxGeometry(0.052, 0.58, 0.018);
const FEST_BISHT_TRIM_GEO = new THREE.BoxGeometry(0.036, 0.64, 0.028);

type FestivalHatKind =
  | 'ghutra-white'
  | 'ghutra-red'
  | 'kufi'
  | 'sheru-cap';

type FestivalBodyAccentKind =
  | 'bisht-eid'
  | 'sash-ramadan'
  | 'sheru-sash';

interface FestivalOutfitConfig {
  style: HumanOutfitStyle;
  shirtHex: number;
  pantsHex: number;
  hatKind: FestivalHatKind;
  hatPrimaryHex: number;
  hatAccentHex: number;
  bodyAccent: FestivalBodyAccentKind;
  accentHex: number;
  accentSecondaryHex: number;
}

function getFestivalOutfitConfig(
  theme: FestivalThemeId,
  numericSeed: number,
  isVip: boolean
): FestivalOutfitConfig | null {
  switch (theme) {
    case 'eid': {
      const shirtHex = isVip
        ? 0xf8fafc
        : [0xf8fafc, 0xf3efe4, 0xe8e2d5, 0x065f46][numericSeed % 4];
      const hatKind: FestivalHatKind =
        numericSeed % 3 === 0 && !isVip
          ? 'kufi'
          : numericSeed % 2 === 0
            ? 'ghutra-white'
            : 'ghutra-red';
      return {
        style: 'eid-thobe',
        shirtHex,
        pantsHex: shirtHex,
        hatKind,
        hatPrimaryHex: 0xf8fafc,
        hatAccentHex: 0xfacc15,
        bodyAccent: 'bisht-eid',
        accentHex: isVip ? 0x09090b : [0x09090b, 0x78350f, 0x064e3b][numericSeed % 3],
        accentSecondaryHex: 0xfacc15,
      };
    }
    case 'ramadan': {
      const shirtHex = isVip
        ? 0x1e1b4b
        : [0x1e1b4b, 0x451a03, 0x7f1d1d, 0xf5efe6][numericSeed % 4];
      const hatKind: FestivalHatKind = numericSeed % 2 === 0 && !isVip ? 'kufi' : 'ghutra-white';
      return {
        style: 'ramadan-kaftan',
        shirtHex,
        pantsHex: shirtHex === 0xf5efe6 ? 0xf5efe6 : 0x0f172a,
        hatKind,
        hatPrimaryHex: 0xf8fafc,
        hatAccentHex: 0xf59e0b,
        bodyAccent: 'sash-ramadan',
        accentHex: 0xf59e0b,
        accentSecondaryHex: 0x312e81,
      };
    }
    case 'sheru': {
      const shirtHex = isVip
        ? 0xf8fafc
        : [0xf8fafc, 0x111318, 0xf1f5f9][numericSeed % 3];
      const style: HumanOutfitStyle = isVip
        ? 'blazer'
        : (['blazer', 'waiter-vest', 'polo'][numericSeed % 3] as HumanOutfitStyle);
      return {
        style,
        shirtHex,
        pantsHex: 0x09090b,
        hatKind: 'sheru-cap',
        hatPrimaryHex: 0x09090b,
        hatAccentHex: 0xfacc15,
        bodyAccent: 'sheru-sash',
        accentHex: 0xfacc15,
        accentSecondaryHex: 0x09090b,
      };
    }
    case 'normal':
    default:
      return null;
  }
}

export function buildCustomerRig(
  id: string,
  shirtColor: number,
  pantsColor: number,
  skinColor: number,
  hairColor: number,
  label: string,
  allowCap = true,
  anisotropy = 4,
  isVip = false,
  explicitOutfitStyle?: HumanOutfitStyle,
  isLightweight = false,
  initialFestivalTheme: FestivalThemeId = 'normal',
  ageGroup: 'adult' | 'kid' = 'adult',
  isBusinessman = false
): CustomerRig {
  const group = new THREE.Group();
  const numericSeed = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const castHumanShadows = !isLightweight;
  const isKid = ageGroup === 'kid';

  // Subtle realistic GTA 6 body stature diversity (or compact child proportions for family kids)
  const buildVariant = numericSeed % 5;
  const heightScale = isKid
    ? [0.65, 0.68, 0.71, 0.665, 0.695][buildVariant]
    : [0.97, 1.0, 1.03, 0.985, 1.015][buildVariant];
  const breadthScale = isKid
    ? [0.70, 0.72, 0.75, 0.71, 0.73][buildVariant]
    : [0.95, 1.01, 1.045, 0.98, 1.02][buildVariant];
  group.scale.set(breadthScale, heightScale, breadthScale);

  const outfitStyles: HumanOutfitStyle[] = [
    'hoodie',
    'open-shirt',
    'bomber',
    'linen-camp',
    'tee',
    'polo',
    'jersey',
    'striped',
    'blazer',
  ];
  let baseOutfitStyle: HumanOutfitStyle =
    explicitOutfitStyle ??
    (isBusinessman || isVip
      ? 'blazer'
      : isKid
        ? (['hoodie', 'tee', 'jersey', 'striped'] as HumanOutfitStyle[])[numericSeed % 4]
        : allowCap
          ? outfitStyles[numericSeed % outfitStyles.length]
          : 'polo');
  let outfitStyle: HumanOutfitStyle = baseOutfitStyle;
  let basePrimaryHex = shirtColor;
  let basePantsHex = isBusinessman || isVip ? shirtColor : pantsColor;
  let activeFestivalTheme: FestivalThemeId = 'normal';

  const isLongSleeveStyle = (st: HumanOutfitStyle) =>
    st === 'jersey' ||
    st === 'striped' ||
    st === 'blazer' ||
    st === 'hoodie' ||
    st === 'open-shirt' ||
    st === 'bomber' ||
    st === 'chef-coat' ||
    st === 'rider-jacket' ||
    st === 'waiter-vest' ||
    st === 'eid-thobe' ||
    st === 'ramadan-kaftan' ||
    st === 'anas-thobe' ||
    st === 'owner-royal';

  const getSleeveHex = (st: HumanOutfitStyle, primary: number) =>
    st === 'blazer' ||
    st === 'hoodie' ||
    st === 'open-shirt' ||
    st === 'chef-coat' ||
    st === 'rider-jacket' ||
    st === 'waiter-vest' ||
    st === 'eid-thobe' ||
    st === 'ramadan-kaftan' ||
    st === 'anas-thobe' ||
    st === 'owner-royal'
      ? primary
      : st === 'bomber'
        ? 0x18181b
        : st === 'jersey'
          ? 0xe5e7eb
          : st === 'striped'
            ? 0xe2e8f0
            : st === 'arbish-staff'
              ? primary
              : primary;

  const getCollarHex = (st: HumanOutfitStyle, primary: number) =>
    st === 'owner-royal'
      ? 0xfbbf24
      : st === 'blazer' ||
          st === 'waiter-vest' ||
          st === 'open-shirt'
        ? 0xf8fafc
        : st === 'ramadan-kaftan'
          ? 0xfbbf24
          : st === 'jersey'
            ? 0xe5e7eb
            : st === 'rider-jacket' ||
                st === 'fry-crew' ||
                st === 'bomber'
              ? 0x0f172a
              : primary;

  const effectivePrimaryHex = shirtColor;
  const effectivePantsHex = isVip ? shirtColor : pantsColor;

  const faceTex = createHumanFaceTexture(skinColor, hairColor, numericSeed, anisotropy);
  const hairTex = createHairStrandTexture(hairColor, anisotropy);
  const skinNormalTex = isLightweight ? null : createSkinNormalTexture(anisotropy);
  const fabricNormalTex = isLightweight ? null : createFabricNormalTexture(anisotropy);
  let outfitTex = createHumanOutfitTexture(outfitStyle, effectivePrimaryHex, anisotropy);
  let pantsTex = createHumanPantsTexture(effectivePantsHex, anisotropy);

  const skinMat: THREE.MeshStandardMaterial = isLightweight
    ? new THREE.MeshStandardMaterial({
        color: skinColor,
        roughness: 0.56,
        metalness: 0.0,
      })
    : new THREE.MeshPhysicalMaterial({
        color: skinColor,
        normalMap: skinNormalTex,
        normalScale: new THREE.Vector2(0.24, 0.24),
        roughness: 0.48,
        metalness: 0.0,
        clearcoat: 0.08,
        clearcoatRoughness: 0.52,
        sheen: 0.42,
        sheenRoughness: 0.62,
        sheenColor: new THREE.Color(0xffcdb2),
      });
  const faceMat: THREE.MeshStandardMaterial = isLightweight
    ? new THREE.MeshStandardMaterial({
        map: faceTex,
        roughness: 0.52,
        metalness: 0.0,
      })
    : new THREE.MeshPhysicalMaterial({
        map: faceTex,
        normalMap: skinNormalTex,
        normalScale: new THREE.Vector2(0.26, 0.26),
        roughness: 0.46,
        metalness: 0.0,
        clearcoat: 0.09,
        clearcoatRoughness: 0.48,
        sheen: 0.38,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color(0xffcdb2),
      });
  const outfitMat = new THREE.MeshStandardMaterial({
    map: outfitTex,
    normalMap: fabricNormalTex,
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughness: outfitStyle === 'blazer' || outfitStyle === 'rider-jacket' ? 0.4 : 0.72,
    metalness: outfitStyle === 'blazer' || outfitStyle === 'rider-jacket' ? 0.08 : 0.02,
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: getSleeveHex(outfitStyle, effectivePrimaryHex),
    normalMap: fabricNormalTex,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: outfitStyle === 'blazer' || outfitStyle === 'rider-jacket' ? 0.4 : 0.72,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    map: pantsTex,
    normalMap: fabricNormalTex,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughness: outfitStyle === 'blazer' ? 0.56 : 0.76,
  });
  const shoeUpperMat = new THREE.MeshStandardMaterial({
    color: outfitStyle === 'blazer' ? 0x09090b : 0x1e293b,
    roughness: outfitStyle === 'blazer' ? 0.22 : 0.44,
    metalness: outfitStyle === 'blazer' ? 0.14 : 0.02,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: outfitStyle === 'blazer' ? 0x18181b : 0xf1f5f9,
    roughness: 0.58,
  });
  const hairMat: THREE.MeshStandardMaterial = isLightweight
    ? new THREE.MeshStandardMaterial({
        map: hairTex,
        roughness: 0.56,
        metalness: 0.02,
      })
    : new THREE.MeshPhysicalMaterial({
        map: hairTex,
        roughness: 0.5,
        metalness: 0.02,
        sheen: 0.58,
        sheenRoughness: 0.42,
        sheenColor: new THREE.Color(0xffffff),
      });

  // 1. Articulated Muscular Anatomical Legs + Sculpted Modern Sneakers/Loafers
  const thighGeo = isLightweight ? HUMAN_THIGH_GEO_LIGHT : HUMAN_THIGH_GEO;
  const calfGeo = isLightweight ? HUMAN_CALF_GEO_LIGHT : HUMAN_CALF_GEO;
  const upperArmGeo = isLightweight ? HUMAN_UPPER_ARM_GEO_LIGHT : HUMAN_UPPER_ARM_GEO;
  const forearmGeo = isLightweight ? HUMAN_FOREARM_GEO_LIGHT : HUMAN_FOREARM_GEO;

  const buildLeg = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.8, 0);

    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.castShadow = castHumanShadows;
    pivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.36, 0);
    pivot.add(kneePivot);

    const knee = new THREE.Mesh(
      new THREE.SphereGeometry(0.064, isLightweight ? 9 : 14, isLightweight ? 8 : 12),
      pantsMat
    );
    kneePivot.add(knee);

    const calf = new THREE.Mesh(calfGeo, pantsMat);
    calf.castShadow = castHumanShadows;
    kneePivot.add(calf);

    // Sculpted trouser hem cuff + ankle collar
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.0085, 8, 16), pantsMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.345;
    kneePivot.add(cuff);

    const ankleSock = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.039, 0.055, 12), soleMat);
    ankleSock.position.y = -0.365;
    kneePivot.add(ankleSock);

    // Multi-part sculpted modern GTA 6 sneaker / loafer
    const soleMesh = new THREE.Mesh(SHOE_SOLE_GEO, soleMat);
    soleMesh.position.set(0, -0.414, 0.015);
    soleMesh.castShadow = castHumanShadows;
    kneePivot.add(soleMesh);

    const heelCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.049, 0.052, 0.072, isLightweight ? 9 : 14),
      shoeUpperMat
    );
    heelCup.position.set(0, -0.382, -0.025);
    heelCup.castShadow = castHumanShadows;
    kneePivot.add(heelCup);

    const vamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, isLightweight ? 10 : 16, isLightweight ? 8 : 12),
      shoeUpperMat
    );
    vamp.scale.set(0.95, 0.68, 1.8);
    vamp.position.set(0, -0.388, 0.062);
    vamp.castShadow = castHumanShadows;
    kneePivot.add(vamp);

    if (!isLightweight) {
      const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.036, 4, 8), shoeUpperMat);
      tongue.rotation.x = -0.55;
      tongue.position.set(0, -0.358, 0.022);
      kneePivot.add(tongue);

      const heelTab = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.026, 0.016), soleMat);
      heelTab.position.set(0, -0.362, -0.068);
      kneePivot.add(heelTab);
    }

    group.add(pivot);
    return { pivot, kneePivot };
  };
  const leftLeg = buildLeg(-0.095);
  const rightLeg = buildLeg(0.095);
  const leftLegPivot = leftLeg.pivot;
  const rightLegPivot = rightLeg.pivot;
  const leftKneePivot = leftLeg.kneePivot;
  const rightKneePivot = rightLeg.kneePivot;

  // Pelvis & Sculpted 3D Leather Belt + Metallic Buckle
  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.144, 0.136, 0.16, isLightweight ? 12 : 18),
    pantsMat
  );
  pelvis.scale.set(0.76, 1, 1.24);
  pelvis.rotation.y = -Math.PI / 2;
  pelvis.position.y = 0.81;
  pelvis.castShadow = castHumanShadows;
  group.add(pelvis);

  const beltLeatherMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.48 });
  const beltBuckleMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.86, roughness: 0.2 });
  const isStaffBeltLayout = outfitStyle === 'arbish-staff';
  const waistBelt = new THREE.Mesh(
    new THREE.TorusGeometry(0.132, 0.015, 6, isLightweight ? 14 : 22),
    beltLeatherMat
  );
  waistBelt.rotation.x = Math.PI / 2;
  waistBelt.scale.set(1.25, 0.78, 1.0);
  waistBelt.position.set(0, isStaffBeltLayout ? 0.842 : 0.865, 0);
  group.add(waistBelt);
  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.028, 0.014), beltBuckleMat);
  beltBuckle.position.set(0, isStaffBeltLayout ? 0.842 : 0.865, isStaffBeltLayout ? 0.114 : 0.106);
  group.add(beltBuckle);

  // 2. Sculpted Contoured Torso + Layered 3D Collar/Hem/Hoodie Hood
  const torso = new THREE.Mesh(
    isLightweight ? HUMAN_TORSO_GEO_LIGHT : HUMAN_TORSO_GEO,
    outfitMat
  );
  torso.position.y = 0.82;
  torso.scale.set(0.76, 1.0, 1.24);
  torso.rotation.y = -Math.PI / 2;
  torso.castShadow = castHumanShadows;
  torso.receiveShadow = castHumanShadows;
  group.add(torso);

  const collarMat = new THREE.MeshStandardMaterial({
    color: getCollarHex(outfitStyle, effectivePrimaryHex),
    roughness: 0.7,
  });
  const collarRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.015, 8, isLightweight ? 12 : 20),
    collarMat
  );
  collarRing.rotation.x = Math.PI / 2 + 0.14;
  collarRing.scale.set(1.12, 1.0, 1.0);
  collarRing.position.set(0, 1.415, 0.012);
  group.add(collarRing);

  // 3D Draped Shirt/Jacket Hem Ring so casual tops sit naturally over trouser waistband
  const shirtHemRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.136, 0.142, 0.065, isLightweight ? 12 : 20),
    outfitMat
  );
  shirtHemRing.scale.set(
    isStaffBeltLayout ? 0.77 : 0.78,
    isStaffBeltLayout ? 0.72 : 1.0,
    isStaffBeltLayout ? 1.25 : 1.26
  );
  shirtHemRing.rotation.y = -Math.PI / 2;
  shirtHemRing.position.set(0, isStaffBeltLayout ? 0.878 : 0.855, 0);
  shirtHemRing.visible =
    outfitStyle === 'hoodie' ||
    outfitStyle === 'bomber' ||
    outfitStyle === 'open-shirt' ||
    outfitStyle === 'linen-camp' ||
    outfitStyle === 'tee' ||
    outfitStyle === 'arbish-staff';
  group.add(shirtHemRing);

  // 3D Draped Hoodie Hood at Back of Neck
  const hoodieHoodGroup = new THREE.Group();
  const hoodCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.095, 0.032, 8, isLightweight ? 10 : 16, Math.PI * 1.35),
    sleeveMat
  );
  hoodCollar.rotation.set(Math.PI / 2 - 0.35, 0, Math.PI * 0.82);
  hoodCollar.position.set(0, 1.415, -0.032);
  hoodieHoodGroup.add(hoodCollar);
  hoodieHoodGroup.visible = outfitStyle === 'hoodie';
  group.add(hoodieHoodGroup);

  // Tailored Executive Silk Necktie & Gold Pocket Square for the Shift 5 Businessman
  if (isBusinessman) {
    const tieMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.34,
      metalness: 0.12,
    });
    const tieKnot = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.024), tieMat);
    tieKnot.position.set(0, 1.385, 0.092);
    group.add(tieKnot);

    const tieBlade = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.27, 0.014), tieMat);
    tieBlade.position.set(0, 1.24, 0.118);
    tieBlade.rotation.x = -0.06;
    group.add(tieBlade);

    const goldPocketSquare = new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.024, 0.014),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.38, metalness: 0.35 })
    );
    goldPocketSquare.position.set(0.095, 1.26, 0.115);
    goldPocketSquare.rotation.z = -0.18;
    group.add(goldPocketSquare);
  }

  // Optional GTA 6 Gold/Silver Cuban Chain Necklace on streetwear outfits
  if (!isLightweight && (outfitStyle === 'tee' || outfitStyle === 'open-shirt' || outfitStyle === 'hoodie') && numericSeed % 3 === 0) {
    const chainMat = new THREE.MeshStandardMaterial({
      color: numericSeed % 2 === 0 ? 0xfbbf24 : 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.2,
    });
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.0055, 8, 18), chainMat);
    chain.rotation.x = Math.PI / 2 + 0.38;
    chain.position.set(0, 1.39, 0.042);
    group.add(chain);
  }

  // Optional Crossbody Street Sling Bag on casual guests
  if (!isLightweight && allowCap && !isVip && numericSeed % 6 === 2) {
    const bagMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.52, metalness: 0.14 });
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.014, 6, 20), bagMat);
    strap.scale.set(0.75, 1.32, 0.82);
    strap.rotation.set(0.12, 0.2, 0.56);
    strap.position.set(0, 1.15, 0);
    group.add(strap);
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.065), bagMat);
    pouch.position.set(-0.11, 0.96, -0.115);
    pouch.rotation.y = -0.32;
    pouch.rotation.z = 0.22;
    group.add(pouch);
  }

  // 3. Articulated Muscular Arms with Dynamic Long/Short Sleeves, Forearms, Wrists & Sculpted Hands
  const armParts: Array<{
    elbow: THREE.Mesh;
    forearm: THREE.Mesh;
    sleeveCuff: THREE.Mesh;
  }> = [];
  const initialLongSleeve = isLongSleeveStyle(outfitStyle);
  const buildArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.224, 1.355, 0);

    const shoulder = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, isLightweight ? 9 : 14, isLightweight ? 8 : 12),
      sleeveMat
    );
    shoulder.castShadow = castHumanShadows;
    pivot.add(shoulder);

    const upperArm = new THREE.Mesh(upperArmGeo, sleeveMat);
    upperArm.castShadow = castHumanShadows;
    pivot.add(upperArm);

    const elbow = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, isLightweight ? 8 : 12, isLightweight ? 7 : 10),
      initialLongSleeve ? sleeveMat : skinMat
    );
    elbow.position.y = -0.24;
    pivot.add(elbow);

    const sleeveCuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.048, 0.007, 6, isLightweight ? 10 : 14),
      sleeveMat
    );
    sleeveCuff.rotation.x = Math.PI / 2;
    sleeveCuff.position.y = -0.225;
    sleeveCuff.visible = !initialLongSleeve;
    pivot.add(sleeveCuff);

    const forearm = new THREE.Mesh(forearmGeo, initialLongSleeve ? sleeveMat : skinMat);
    forearm.position.y = -0.24;
    forearm.castShadow = castHumanShadows;
    pivot.add(forearm);

    armParts.push({ elbow, forearm, sleeveCuff });

    // Optional metallic wristwatch on left wrist
    if (!isLightweight && side === -1 && numericSeed % 2 === 0) {
      const watchMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.72,
        roughness: 0.25,
      });
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0055, 8, 16), watchMat);
      strap.rotation.x = Math.PI / 2;
      strap.position.y = -0.445;
      pivot.add(strap);
    }

    // Sculpted anatomical hand (mobile lightweight uses compact mitt+thumb to save 14 meshes/actor)
    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.492, 0.008);

    const palm = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, isLightweight ? 8 : 12, isLightweight ? 6 : 10),
      skinMat
    );
    palm.scale.set(0.62, 1.05, 0.94);
    handGroup.add(palm);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.028, 3, 6), skinMat);
    thumb.position.set(-side * 0.015, -0.012, 0.032);
    thumb.rotation.x = 0.55;
    thumb.rotation.z = side * 0.38;
    handGroup.add(thumb);

    if (isLightweight) {
      const fingerMitten = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.044, 0.048), skinMat);
      fingerMitten.position.set(-side * 0.005, -0.048, 0.001);
      fingerMitten.rotation.z = side * 0.2;
      handGroup.add(fingerMitten);
    } else {
      for (let f = 0; f < 4; f++) {
        const fingerLen = f === 1 || f === 2 ? 0.026 : f === 0 ? 0.023 : 0.019;
        const prox = new THREE.Mesh(new THREE.CapsuleGeometry(0.0068, fingerLen, 4, 8), skinMat);
        prox.position.set(-side * 0.003, -0.042, -0.019 + f * 0.013);
        prox.rotation.z = side * 0.12;
        handGroup.add(prox);

        const dist = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, fingerLen * 0.78, 4, 6), skinMat);
        dist.position.set(-side * 0.008, -0.064, -0.019 + f * 0.013);
        dist.rotation.z = side * 0.34;
        handGroup.add(dist);
      }
    }

    pivot.add(handGroup);
    group.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // Executive Leather Briefcase held in left hand for Businessman VIP
  if (isBusinessman) {
    const briefcaseGroup = new THREE.Group();
    briefcaseGroup.position.set(-0.045, -0.57, 0.02);
    briefcaseGroup.rotation.y = Math.PI / 2;

    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0x3b2314,
      roughness: 0.42,
      metalness: 0.12,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.24,
      metalness: 0.85,
    });

    const caseBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.25, 0.085), leatherMat);
    caseBody.castShadow = castHumanShadows;
    briefcaseGroup.add(caseBody);

    const caseHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.05, 0.009, 6, 12, Math.PI),
      leatherMat
    );
    caseHandle.position.set(0, 0.128, 0);
    briefcaseGroup.add(caseHandle);

    [-0.085, 0.085].forEach((cx) => {
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.024, 0.094), brassMat);
      clasp.position.set(cx, 0.065, 0);
      briefcaseGroup.add(clasp);
    });

    leftArmPivot.add(briefcaseGroup);
  }

  // Fanned SAR Cash Bills Prop held in right hand while queuing
  const cashProp = new THREE.Group();
  cashProp.position.set(-0.02, -0.51, 0.065);
  cashProp.rotation.set(0.35, -0.2, 0.18);
  const billMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const billAccentMat = new THREE.MeshStandardMaterial({
    color: 0x166534,
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  [-0.14, 0.02, 0.18].forEach((ang, idx) => {
    const bill = new THREE.Mesh(
      new THREE.BoxGeometry(0.004, 0.075, 0.145),
      idx === 1 ? billAccentMat : billMat
    );
    bill.rotation.x = ang;
    bill.position.set((idx - 1) * 0.005, 0, idx * 0.01);
    cashProp.add(bill);
  });
  cashProp.visible = false;
  rightArmPivot.add(cashProp);

  // 4. Sculpted Neck + GTA 6 Chiseled Cranium/Jawline + Eye Sockets + 3D Brows + Modern Hairstyles
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.545, 0);
  if (isKid) {
    headGroup.scale.setScalar(1.13);
  }

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.062, 0.155, isLightweight ? 10 : 16),
    skinMat
  );
  neck.position.y = -0.105;
  headGroup.add(neck);

  const headGeo = isLightweight
    ? HUMAN_HEAD_GEO_LIGHT
    : numericSeed % 3 === 1
      ? HUMAN_HEAD_GEO_SOFT
      : HUMAN_HEAD_GEO_CHISELED;
  const headMesh = new THREE.Mesh(headGeo, faceMat);
  headMesh.scale.set(0.97, 1.0, 0.94);
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.castShadow = castHumanShadows;
  headGroup.add(headMesh);

  // Subtle sub-jaw neck blend & optional 3D sculpted chin beard contour
  const jaw = new THREE.Mesh(
    new THREE.SphereGeometry(0.056, isLightweight ? 8 : 14, isLightweight ? 6 : 12),
    skinMat
  );
  jaw.scale.set(0.86, 0.65, 0.92);
  jaw.position.set(0, -0.068, 0.018);
  headGroup.add(jaw);

  if (!isKid && numericSeed % 6 === 0) {
    const beardWrap = new THREE.Mesh(
      new THREE.SphereGeometry(0.088, isLightweight ? 10 : 16, isLightweight ? 8 : 12, 0, Math.PI, Math.PI * 0.48, Math.PI * 0.44),
      hairMat
    );
    beardWrap.scale.set(0.84, 1.06, 0.96);
    beardWrap.position.set(0, -0.025, 0.018);
    headGroup.add(beardWrap);
  }

  // Clean UV-painted anatomical eyes, brows & sculpted continuous nasal profile (no overlapping 3D eyeball/brow artifacts)
  const leftEyelid: THREE.Mesh | undefined = undefined;
  const rightEyelid: THREE.Mesh | undefined = undefined;

  // Left & Right Sculpted Ears (with angled helix fit)
  [-0.098, 0.098].forEach((ex, eIdx) => {
    const ear = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, isLightweight ? 8 : 12, isLightweight ? 6 : 10),
      skinMat
    );
    ear.scale.set(0.38, 1.12, 0.66);
    ear.position.set(ex, -0.008, -0.004);
    ear.rotation.y = eIdx === 0 ? -0.18 : 0.18;
    headGroup.add(ear);
  });

  // 5 Modern GTA 6 Hairstyles (raised slightly over cranium to prevent forehead Z-fighting sawtooths)
  const realisticHairGroup = new THREE.Group();
  const hairStyle = isBusinessman ? 2 : numericSeed % 5;
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.1195, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.51),
    hairMat
  );
  hairCap.scale.set(0.95, 1.04, 0.97);
  hairCap.position.set(0, 0.037, -0.012);
  hairCap.rotation.x = -0.22;
  realisticHairGroup.add(hairCap);

  const backHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.114, 18, 12, 0, Math.PI * 2, Math.PI * 0.18, Math.PI * 0.5),
    hairMat
  );
  backHair.scale.set(0.92, 0.96, 0.92);
  backHair.position.set(0, 0.01, -0.029);
  realisticHairGroup.add(backHair);

  if (hairStyle === 0) {
    // GTA 6 Textured Modern Quiff + Tapered Temple Fade
    const crestCenter = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.078, 6, 12), hairMat);
    crestCenter.rotation.x = Math.PI / 2 - 0.3;
    crestCenter.scale.set(1.28, 1.0, 0.72);
    crestCenter.position.set(0, 0.122, 0.02);
    realisticHairGroup.add(crestCenter);

    [-0.044, 0.044].forEach((sx, i) => {
      const waveLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.072, 5, 10), hairMat);
      waveLock.rotation.x = Math.PI / 2 - 0.24;
      waveLock.rotation.z = i === 0 ? 0.16 : -0.16;
      waveLock.position.set(sx, 0.11, 0.008);
      realisticHairGroup.add(waveLock);
    });
  } else if (hairStyle === 1) {
    // Textured Curly Crop Taper (dense sculpted curl locks, not giant spheres)
    const curlCoords: Array<[number, number, number, number]> = [
      [0, 0.132, 0.016, 0.038],
      [-0.042, 0.122, 0.024, 0.034],
      [0.042, 0.122, 0.024, 0.034],
      [-0.068, 0.098, -0.008, 0.032],
      [0.068, 0.098, -0.008, 0.032],
      [0, 0.126, -0.036, 0.038],
      [-0.034, 0.112, -0.048, 0.032],
      [0.034, 0.112, -0.048, 0.032],
    ];
    curlCoords.forEach(([px, py, pz, r], idx) => {
      const curl = new THREE.Mesh(new THREE.CapsuleGeometry(r, 0.024, 4, 8), hairMat);
      curl.rotation.set(0.3 + idx * 0.4, idx * 0.7, 0.25);
      curl.position.set(px, py, pz);
      realisticHairGroup.add(curl);
    });
  } else if (hairStyle === 2) {
    // Clean Vice City Executive Slick-Back / Side-Part
    const sweep = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.09, 6, 12), hairMat);
    sweep.rotation.x = Math.PI / 2 - 0.14;
    sweep.scale.set(1.25, 1.0, 0.56);
    sweep.position.set(0.012, 0.112, 0.006);
    sweep.rotation.z = -0.12;
    realisticHairGroup.add(sweep);
    const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.072, 4, 8), hairMat);
    sideLock.rotation.x = Math.PI / 2 - 0.18;
    sideLock.position.set(-0.052, 0.098, 0.012);
    realisticHairGroup.add(sideLock);
  } else if (hairStyle === 3) {
    // Clean High-Fade Buzz / Textured Caesar Lineup
    const frontFringe = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.088, 4, 8), hairMat);
    frontFringe.rotation.z = Math.PI / 2;
    frontFringe.scale.set(0.75, 1.0, 0.65);
    frontFringe.position.set(0, 0.099, 0.068);
    realisticHairGroup.add(frontFringe);
  } else {
    // Vice City Curtains / Layered Middle-Part Flow
    [-0.046, 0.046].forEach((sx, sIdx) => {
      const drape = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.085, 5, 10), hairMat);
      drape.rotation.x = 0.22;
      drape.rotation.z = sIdx === 0 ? 0.34 : -0.34;
      drape.position.set(sx, 0.098, 0.016);
      realisticHairGroup.add(drape);

      const templeFlow = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.064, 4, 8), hairMat);
      templeFlow.rotation.z = sIdx === 0 ? 0.14 : -0.14;
      templeFlow.position.set(sx * 1.75, 0.036, -0.005);
      realisticHairGroup.add(templeFlow);
    });
  }
  headGroup.add(realisticHairGroup);

  const hasCasualCap =
    (isKid && allowCap && numericSeed % 2 === 0) ||
    (!(isVip || (!isLightweight && numericSeed % 4 === 1)) && allowCap && numericSeed % 8 === 0);
  let casualCapGroup: THREE.Group | null = null;

  // Sunglasses (all VIPs + ~28% of GTA 6 adult streetwalk guests) aligned cleanly over painted eyes
  if (!isKid && (isVip || (!isLightweight && numericSeed % 4 === 1))) {
    const shadeMat = new THREE.MeshPhysicalMaterial({
      color: 0x090d16,
      roughness: 0.08,
      metalness: 0.65,
      clearcoat: 1.0,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: isVip ? 0xfbbf24 : 0x1e293b,
      metalness: 0.86,
      roughness: 0.2,
    });
    [-0.035, 0.035].forEach((lx) => {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.028, 0.01), shadeMat);
      lens.position.set(lx, 0.018, 0.114);
      headGroup.add(lens);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.006, 0.01), rimMat);
    bridge.position.set(0, 0.024, 0.116);
    headGroup.add(bridge);
    [-0.066, 0.066].forEach((tx) => {
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.008, 0.105), rimMat);
      temple.position.set(tx, 0.017, 0.058);
      headGroup.add(temple);
    });
  } else if (hasCasualCap) {
    casualCapGroup = new THREE.Group();
    const capMat = new THREE.MeshStandardMaterial({
      color: numericSeed % 2 === 0 ? 0xdc2626 : 0x18181b,
      roughness: 0.62,
    });
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.122, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
      capMat
    );
    capDome.scale.set(0.93, 1.0, 1.02);
    capDome.position.set(0, 0.048, 0);
    casualCapGroup.add(capDome);
    const brim = new THREE.Mesh(CAP_VISOR_GEO, capMat);
    brim.position.set(0, 0.064, 0.088);
    casualCapGroup.add(brim);
    headGroup.add(casualCapGroup);
  }

  // Lazy-built 3D Festival Clothing Wardrobe (Headwear + Body Garments/Scarves/Capes/Bisht)
  let festivalHeadGroup: THREE.Group | null = null;
  let festivalBodyGroup: THREE.Group | null = null;
  let builtFestivalKey = '';
  const festivalMats: THREE.Material[] = [];

  const clearFestivalMeshes = () => {
    if (festivalHeadGroup) {
      festivalHeadGroup.clear();
      festivalHeadGroup.visible = false;
    }
    if (festivalBodyGroup) {
      festivalBodyGroup.clear();
      festivalBodyGroup.visible = false;
    }
    while (festivalMats.length > 0) {
      festivalMats.pop()?.dispose();
    }
    builtFestivalKey = '';
  };

  const trackFestMat = <T extends THREE.Material>(m: T): T => {
    festivalMats.push(m);
    return m;
  };

  group.add(headGroup);

  const statusHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.022, 10, 24),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b })
  );
  statusHalo.rotation.x = Math.PI / 2;
  statusHalo.position.set(0, 1.88, 0);
  statusHalo.visible = false;
  group.add(statusHalo);

  const heldTrayAnchor = new THREE.Group();
  heldTrayAnchor.position.set(0, 1.02, 0.36);
  group.add(heldTrayAnchor);

  tagInteractive(group, {
    id: `customer-${id}`,
    kind: 'customer',
    customerId: id,
    label,
  });

  let customClothesTex: THREE.CanvasTexture | null = null;
  let customFaceTex: THREE.CanvasTexture | null = null;
  let customClothesUrlState: string | null = null;
  let customFaceUrlState: string | null = null;
  let clothesLoadSeq = 0;
  let faceLoadSeq = 0;
  let rigDisposed = false;

  const applyOutfit = (nextStyle: HumanOutfitStyle, nextColor: number) => {
    outfitStyle = nextStyle;
    const safeColor = Math.max(0, Math.min(0xffffff, Math.round(nextColor)));
    const nextTex = createHumanOutfitTexture(outfitStyle, safeColor, anisotropy);
    const prevTex = outfitTex;
    outfitTex = nextTex;
    if (!customClothesTex) {
      outfitMat.map = nextTex;
      outfitMat.needsUpdate = true;
      sleeveMat.color.setHex(getSleeveHex(outfitStyle, safeColor));
    }
    outfitMat.roughness =
      outfitStyle === 'owner-royal'
        ? 0.36
        : outfitStyle === 'blazer' || outfitStyle === 'rider-jacket'
          ? 0.44
          : 0.76;
    outfitMat.metalness =
      outfitStyle === 'owner-royal'
        ? 0.14
        : outfitStyle === 'blazer' || outfitStyle === 'rider-jacket'
          ? 0.08
          : 0.02;
    if (prevTex !== nextTex && !prevTex.userData?.sharedCached) {
      prevTex.dispose();
    }
    sleeveMat.roughness =
      outfitStyle === 'owner-royal'
        ? 0.36
        : outfitStyle === 'blazer' || outfitStyle === 'rider-jacket'
          ? 0.44
          : 0.76;
    sleeveMat.metalness = outfitStyle === 'owner-royal' ? 0.12 : 0.02;
    shoeUpperMat.color.setHex(
      outfitStyle === 'owner-royal' || outfitStyle === 'blazer' ? 0x09090b : 0x1e293b
    );
    soleMat.color.setHex(
      outfitStyle === 'owner-royal' ? 0xb45309 : outfitStyle === 'blazer' ? 0x18181b : 0xf1f5f9
    );
    collarMat.color.setHex(getCollarHex(outfitStyle, safeColor));

    const longSleeve = isLongSleeveStyle(outfitStyle);
    for (let i = 0; i < armParts.length; i++) {
      const part = armParts[i];
      part.elbow.material = longSleeve ? sleeveMat : skinMat;
      part.forearm.material = longSleeve ? sleeveMat : skinMat;
      part.sleeveCuff.visible = !longSleeve;
    }
    const staffLayout = outfitStyle === 'arbish-staff';
    shirtHemRing.position.y = staffLayout ? 0.878 : 0.855;
    shirtHemRing.scale.set(staffLayout ? 0.77 : 0.78, staffLayout ? 0.72 : 1.0, staffLayout ? 1.25 : 1.26);
    waistBelt.position.y = staffLayout ? 0.842 : 0.865;
    beltBuckle.position.set(0, staffLayout ? 0.842 : 0.865, staffLayout ? 0.114 : 0.106);
    shirtHemRing.visible =
      outfitStyle === 'hoodie' ||
      outfitStyle === 'bomber' ||
      outfitStyle === 'open-shirt' ||
      outfitStyle === 'linen-camp' ||
      outfitStyle === 'tee' ||
      outfitStyle === 'arbish-staff' ||
      outfitStyle === 'eid-thobe' ||
      outfitStyle === 'ramadan-kaftan' ||
      outfitStyle === 'anas-thobe';
    hoodieHoodGroup.visible = outfitStyle === 'hoodie';
  };

  const setCustomClothesTexture = (dataUrl: string | null) => {
    const cleanUrl =
      typeof dataUrl === 'string' &&
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(dataUrl.trim())
        ? dataUrl.trim()
        : null;
    if (cleanUrl === customClothesUrlState) return;
    customClothesUrlState = cleanUrl;
    clothesLoadSeq += 1;
    const seq = clothesLoadSeq;

    if (!cleanUrl) {
      const prev = customClothesTex;
      customClothesTex = null;
      outfitMat.map = outfitTex;
      outfitMat.needsUpdate = true;
      sleeveMat.color.setHex(getSleeveHex(outfitStyle, basePrimaryHex));
      if (prev) prev.dispose();
      return;
    }

    const img = new Image();
    img.onload = () => {
      if (rigDisposed || seq !== clothesLoadSeq) return;
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Sample average border/fabric color from uploaded or drawn design
      const sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = 32;
      sampleCanvas.height = 32;
      const sCtx = sampleCanvas.getContext('2d');
      let bgHex = `#${Math.max(0, Math.min(0xffffff, basePrimaryHex)).toString(16).padStart(6, '0')}`;
      if (sCtx) {
        sCtx.drawImage(img, 0, 0, 32, 32);
        const px = sCtx.getImageData(0, 0, 32, 32).data;
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;
        for (let y = 0; y < 32; y++) {
          for (let x = 0; x < 32; x++) {
            if (x > 3 && x < 28 && y > 3 && y < 28) continue;
            const idx = (y * 32 + x) * 4;
            if (px[idx + 3] > 90) {
              rSum += px[idx];
              gSum += px[idx + 1];
              bSum += px[idx + 2];
              count++;
            }
          }
        }
        if (count > 0) {
          const r = Math.round(rSum / count);
          const g = Math.round(gSum / count);
          const b = Math.round(bSum / count);
          bgHex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
          sleeveMat.color.setRGB(r / 255, g / 255, b / 255);
        }
      }

      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, 512, 512);
      // Tile slightly desaturated back/side panels + crisp front chest art at u=0.5
      ctx.globalAlpha = 0.35;
      ctx.drawImage(img, 0, 26, 128, 396);
      ctx.drawImage(img, 384, 26, 128, 396);
      ctx.globalAlpha = 1;
      ctx.drawImage(img, 128, 24, 256, 404);

      const nextTex = new THREE.CanvasTexture(canvas);
      nextTex.colorSpace = THREE.SRGBColorSpace;
      nextTex.anisotropy = anisotropy;
      const prev = customClothesTex;
      customClothesTex = nextTex;
      outfitMat.map = nextTex;
      outfitMat.needsUpdate = true;
      if (prev) prev.dispose();
    };
    img.src = cleanUrl;
  };

  const setCustomFaceTexture = (dataUrl: string | null) => {
    const cleanUrl =
      typeof dataUrl === 'string' &&
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(dataUrl.trim())
        ? dataUrl.trim()
        : null;
    if (cleanUrl === customFaceUrlState) return;
    customFaceUrlState = cleanUrl;
    faceLoadSeq += 1;
    const seq = faceLoadSeq;

    if (!cleanUrl) {
      const prev = customFaceTex;
      customFaceTex = null;
      faceMat.map = faceTex;
      faceMat.needsUpdate = true;
      if (prev) prev.dispose();
      return;
    }

    const img = new Image();
    img.onload = () => {
      if (rigDisposed || seq !== faceLoadSeq) return;
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const skinHex = `#${Math.max(0, Math.min(0xffffff, skinColor)).toString(16).padStart(6, '0')}`;
      ctx.fillStyle = skinHex;
      ctx.fillRect(0, 0, 512, 512);
      // Composite drawn face centered into the +Z head UV box
      ctx.drawImage(img, 138, 118, 236, 260);

      const nextTex = new THREE.CanvasTexture(canvas);
      nextTex.colorSpace = THREE.SRGBColorSpace;
      nextTex.anisotropy = anisotropy;
      const prev = customFaceTex;
      customFaceTex = nextTex;
      faceMat.map = nextTex;
      faceMat.needsUpdate = true;
      if (prev) prev.dispose();
    };
    img.src = cleanUrl;
  };

  let isRoyalGoldPants = false;

  const applyPantsHex = (nextColor: number) => {
    const safeColor = Math.max(0, Math.min(0xffffff, Math.round(nextColor)));
    const nextTex = createHumanPantsTexture(safeColor, anisotropy, isRoyalGoldPants);
    const prevTex = pantsTex;
    pantsTex = nextTex;
    pantsMat.map = nextTex;
    pantsMat.needsUpdate = true;
    if (prevTex !== nextTex && !prevTex.userData?.sharedCached) {
      prevTex.dispose();
    }
  };

  const updateOutfitColor = (nextColor: number) => {
    basePrimaryHex = Math.max(0, Math.min(0xffffff, Math.round(nextColor)));
    if (activeFestivalTheme === 'normal') {
      applyOutfit(baseOutfitStyle, basePrimaryHex);
    }
  };

  const updatePantsColor = (nextColor: number) => {
    basePantsHex = Math.max(0, Math.min(0xffffff, Math.round(nextColor)));
    if (activeFestivalTheme === 'normal') {
      applyPantsHex(basePantsHex);
    }
  };

  const setOwnerRoyalPants = (enabled: boolean) => {
    if (isRoyalGoldPants === enabled) return;
    isRoyalGoldPants = enabled;
    if (activeFestivalTheme === 'normal') {
      applyPantsHex(basePantsHex);
    }
  };

  const setOutfitStyle = (nextStyle: HumanOutfitStyle, shirtColorVal: number) => {
    baseOutfitStyle = nextStyle;
    basePrimaryHex = Math.max(0, Math.min(0xffffff, Math.round(shirtColorVal)));
    if (activeFestivalTheme === 'normal') {
      applyOutfit(baseOutfitStyle, basePrimaryHex);
    }
  };

  const setFestivalTheme = (theme: FestivalThemeId, suppressHeadwear = false) => {
    activeFestivalTheme = theme;
    const cfg = getFestivalOutfitConfig(theme, numericSeed, isVip);
    if (!cfg) {
      applyOutfit(baseOutfitStyle, basePrimaryHex);
      applyPantsHex(basePantsHex);
      if (casualCapGroup) casualCapGroup.visible = true;
      clearFestivalMeshes();
      return;
    }

    applyOutfit(cfg.style, cfg.shirtHex);
    applyPantsHex(cfg.pantsHex);
    if (casualCapGroup) casualCapGroup.visible = false;

    const key = `${theme}:${cfg.hatKind}:${cfg.bodyAccent}:${suppressHeadwear ? 0 : 1}`;
    if (!festivalHeadGroup) {
      festivalHeadGroup = new THREE.Group();
      headGroup.add(festivalHeadGroup);
    }
    if (!festivalBodyGroup) {
      festivalBodyGroup = new THREE.Group();
      group.add(festivalBodyGroup);
    }
    if (builtFestivalKey === key) {
      festivalHeadGroup.visible = !suppressHeadwear;
      festivalBodyGroup.visible = true;
      return;
    }

    clearFestivalMeshes();
    builtFestivalKey = key;

    // 1. Build 3D Islamic Festival Headwear
    if (!suppressHeadwear) {
      if (cfg.hatKind === 'ghutra-white' || cfg.hatKind === 'ghutra-red') {
        const clothMat = trackFestMat(
          cfg.hatKind === 'ghutra-white'
            ? new THREE.MeshStandardMaterial({
                color: 0xf8fafc,
                roughness: 0.72,
                side: THREE.DoubleSide,
              })
            : new THREE.MeshStandardMaterial({
                map: createShemaghTexture('red', anisotropy),
                roughness: 0.72,
                side: THREE.DoubleSide,
              })
        );
        const agalMat = trackFestMat(
          new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.55, metalness: 0.05 })
        );
        const dome = new THREE.Mesh(FEST_GHUTRA_DOME_GEO, clothMat);
        dome.scale.set(0.97, 1.0, 1.0);
        dome.position.set(0, 0.04, -0.01);
        festivalHeadGroup.add(dome);

        const drape = new THREE.Mesh(FEST_GHUTRA_DRAPE_GEO, clothMat);
        drape.position.set(0, -0.036, -0.012);
        festivalHeadGroup.add(drape);

        const agalLower = new THREE.Mesh(FEST_AGAL_RING_GEO, agalMat);
        agalLower.rotation.x = Math.PI / 2 - 0.08;
        agalLower.position.set(0, 0.102, -0.008);
        festivalHeadGroup.add(agalLower);

        const agalUpper = new THREE.Mesh(FEST_AGAL_RING_GEO, agalMat);
        agalUpper.rotation.x = Math.PI / 2 - 0.08;
        agalUpper.scale.setScalar(0.96);
        agalUpper.position.set(0, 0.122, -0.008);
        festivalHeadGroup.add(agalUpper);
      } else if (cfg.hatKind === 'kufi') {
        const capMat = trackFestMat(
          new THREE.MeshStandardMaterial({ color: cfg.hatPrimaryHex, roughness: 0.7 })
        );
        const trimMat = trackFestMat(
          new THREE.MeshStandardMaterial({ color: cfg.hatAccentHex, metalness: 0.5, roughness: 0.32 })
        );
        const crown = new THREE.Mesh(FEST_KUFI_CROWN_GEO, capMat);
        crown.position.set(0, 0.086, -0.008);
        festivalHeadGroup.add(crown);

        const top = new THREE.Mesh(FEST_KUFI_TOP_GEO, capMat);
        top.position.set(0, 0.088, -0.008);
        festivalHeadGroup.add(top);

        const trim = new THREE.Mesh(FEST_KUFI_TRIM_GEO, trimMat);
        trim.position.set(0, 0.066, -0.008);
        festivalHeadGroup.add(trim);
      } else if (cfg.hatKind === 'sheru-cap') {
        const capMat = trackFestMat(
          new THREE.MeshStandardMaterial({ color: cfg.hatPrimaryHex, roughness: 0.48, metalness: 0.14 })
        );
        const goldVisorMat = trackFestMat(
          new THREE.MeshStandardMaterial({ color: cfg.hatAccentHex, metalness: 0.65, roughness: 0.25 })
        );
        const capDome = new THREE.Mesh(
          new THREE.SphereGeometry(0.128, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
          capMat
        );
        capDome.scale.set(0.96, 1.0, 1.05);
        capDome.position.set(0, 0.05, 0);
        festivalHeadGroup.add(capDome);

        const capVisor = new THREE.Mesh(CAP_VISOR_GEO, goldVisorMat);
        capVisor.position.set(0, 0.065, 0.092);
        festivalHeadGroup.add(capVisor);
      }
      festivalHeadGroup.visible = true;
    }

    // 2. Build 3D Festival / Theme Body Garment / Bisht / Sash
    const bodyPrimaryMat = trackFestMat(
      new THREE.MeshStandardMaterial({
        color: cfg.accentHex,
        roughness: 0.62,
        side: THREE.DoubleSide,
      })
    );
    const bodySecondaryMat = trackFestMat(
      new THREE.MeshStandardMaterial({
        color: cfg.accentSecondaryHex,
        roughness: 0.52,
        metalness: cfg.accentSecondaryHex === 0xfacc15 || cfg.accentSecondaryHex === 0xf59e0b ? 0.55 : 0.05,
        side: THREE.DoubleSide,
      })
    );

    if (cfg.bodyAccent === 'bisht-eid') {
      if (isVip || numericSeed % 2 === 0) {
        const bishtBack = new THREE.Mesh(FEST_CAPE_GEO, bodyPrimaryMat);
        bishtBack.position.set(0, 1.07, -0.145);
        bishtBack.rotation.x = 0.06;
        festivalBodyGroup.add(bishtBack);

        [-0.085, 0.085].forEach((bx) => {
          const zariEdge = new THREE.Mesh(FEST_BISHT_TRIM_GEO, bodySecondaryMat);
          zariEdge.position.set(bx, 1.1, 0.116);
          festivalBodyGroup?.add(zariEdge);
        });
      }
    } else if (cfg.bodyAccent === 'sash-ramadan' || cfg.bodyAccent === 'sheru-sash') {
      const sash = new THREE.Mesh(FEST_SASH_GEO, bodyPrimaryMat);
      sash.position.set(0.005, 1.16, 0.118);
      sash.rotation.z = -0.48;
      festivalBodyGroup.add(sash);

      const sashStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.56, 0.02),
        bodySecondaryMat
      );
      sashStripe.position.set(0.005, 1.16, 0.121);
      sashStripe.rotation.z = -0.48;
      festivalBodyGroup.add(sashStripe);
    }

    festivalBodyGroup.visible = true;
  };

  if (initialFestivalTheme !== 'normal') {
    setFestivalTheme(initialFestivalTheme, false);
  }

  const disposeOutfitTextures = () => {
    rigDisposed = true;
    clearFestivalMeshes();
    if (!faceTex.userData?.sharedCached) faceTex.dispose();
    if (!hairTex.userData?.sharedCached) hairTex.dispose();
    if (!outfitTex.userData?.sharedCached) outfitTex.dispose();
    if (!pantsTex.userData?.sharedCached) pantsTex.dispose();
    if (customClothesTex) {
      customClothesTex.dispose();
      customClothesTex = null;
    }
    if (customFaceTex) {
      customFaceTex.dispose();
      customFaceTex = null;
    }
  };

  return {
    group,
    leftLegPivot,
    rightLegPivot,
    leftKneePivot,
    rightKneePivot,
    leftArmPivot,
    rightArmPivot,
    headGroup,
    torsoMesh: torso,
    leftEyelid,
    rightEyelid,
    statusHalo,
    heldTrayAnchor,
    cashProp,
    updateOutfitColor,
    updatePantsColor,
    setOwnerRoyalPants,
    setOutfitStyle,
    setFestivalTheme,
    setCustomClothesTexture,
    setCustomFaceTexture,
    disposeOutfitTextures,
  };
}

function createArbishStaffCapMeshGroup(
  anisotropy: number,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T
): THREE.Group {
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.048, 0);

  const crownTex = createArbishStaffCapCrownTexture(anisotropy);
  const logoTex = createArbishStaffCapLogoTexture(anisotropy);

  const crownMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: crownTex,
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const trimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x09090b,
      roughness: 0.56,
      metalness: 0.06,
    })
  );
  const visorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e1f24,
      roughness: 0.82,
      metalness: 0.03,
    })
  );
  const logoMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: logoTex,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.52,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  // Textured matte charcoal 6-panel crown
  const crown = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.126, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.48)),
    crownMat
  );
  crown.scale.set(0.95, 1.04, 1.05);
  capGroup.add(crown);

  // Top crown button + front 2 dark eyelets
  const topButton = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.014, 10, 8)), trimMat);
  topButton.position.set(0, 0.132, 0);
  capGroup.add(topButton);

  [-0.038, 0.038].forEach((ex) => {
    const eyelet = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 8)), trimMat);
    eyelet.rotation.x = Math.PI * 0.36;
    eyelet.position.set(ex, 0.094, 0.094);
    capGroup.add(eyelet);
  });

  // Curved dark brow rim trim & curved charcoal visor brim
  const browPiping = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.118, 0.0065, 8, 22, Math.PI * 0.92)),
    trimMat
  );
  browPiping.rotation.x = Math.PI / 2 + 0.08;
  browPiping.rotation.z = -Math.PI * 0.46;
  browPiping.position.set(0, 0.016, 0.016);
  capGroup.add(browPiping);

  const visor = new THREE.Mesh(CAP_VISOR_GEO, visorMat);
  visor.position.set(0, 0.016, 0.092);
  capGroup.add(visor);

  // Front "Arbish bites" embroidered script crest
  const logoPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.126, 0.062)), logoMat);
  logoPlane.position.set(0, 0.06, 0.125);
  logoPlane.rotation.x = -0.26;
  capGroup.add(logoPlane);

  return capGroup;
}

export function buildWorkerRig(
  id: string,
  role: WorkerRole,
  skinColor: number,
  anisotropy = 4,
  isLightweight = false,
  festivalTheme: FestivalThemeId = 'normal'
): CustomerRig {
  const isVipSaud = role === 'vip-saud';
  const rig = buildCustomerRig(
    `worker-${id}`,
    isVipSaud ? 0x0f172a : 0x09090b,
    isVipSaud ? 0x111827 : 0x09090b,
    skinColor,
    0x18181b,
    '',
    isVipSaud,
    anisotropy,
    false,
    isVipSaud ? 'blazer' : 'arbish-staff',
    isLightweight
  );

  // Strip customer raycast tag so workers don't block counter/grill clicks
  rig.group.traverse((obj) => {
    if (obj.userData && 'interactive' in obj.userData) {
      delete obj.userData.interactive;
    }
  });

  const workerDisposableGeos: THREE.BufferGeometry[] = [];
  const workerDisposableMats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    workerDisposableGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    workerDisposableMats.push(m);
    return m;
  };

  // Clean role headwear & rider thermal backpack & Saud VIP royal regalia
  const workerHeadwearGroup = new THREE.Group();
  rig.headGroup.add(workerHeadwearGroup);
  let riderPackMat: THREE.MeshStandardMaterial | null = null;
  if (isVipSaud) {
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.42,
        metalness: 0.88,
        roughness: 0.18,
      })
    );
    const capeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x991b1b,
        roughness: 0.52,
        side: THREE.DoubleSide,
      })
    );
    const crownBand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.128, 0.122, 0.045, 18)), goldMat);
    crownBand.position.set(0, 0.135, 0);
    workerHeadwearGroup.add(crownBand);
    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.022, 0.055, 6)), goldMat);
      spike.position.set(Math.sin(ang) * 0.105, 0.175, Math.cos(ang) * 0.105);
      workerHeadwearGroup.add(spike);
    }
    const sash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.46, 0.23)), goldMat);
    sash.position.set(0, 1.16, 0.01);
    sash.rotation.z = -0.56;
    rig.group.add(sash);
    const royalCape = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.72, 0.025)), capeMat);
    royalCape.position.set(0, 0.98, -0.155);
    royalCape.rotation.x = 0.08;
    rig.group.add(royalCape);
    const auraMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      })
    );
    const auraRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.32, 0.39, 28)), auraMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.02;
    rig.group.add(auraRing);
  } else {
    // All restaurant staff wear the official textured charcoal Arbish Bites cap
    const staffCap = createArbishStaffCapMeshGroup(anisotropy, trackGeo, trackMat);
    workerHeadwearGroup.add(staffCap);

    if (role === 'delivery-rider') {
      riderPackMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x111827,
          roughness: 0.34,
          metalness: 0.14,
        })
      );
      const redTrimMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xdc2626,
          emissive: 0x991b1b,
          emissiveIntensity: 0.2,
          roughness: 0.35,
        })
      );
      const bagBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.34, 0.17)), riderPackMat);
      bagBody.position.set(0, 1.15, -0.2);
      bagBody.castShadow = true;
      rig.group.add(bagBody);

      const bagStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.29, 0.035, 0.18)), redTrimMat);
      bagStripe.position.set(0, 1.13, -0.2);
      rig.group.add(bagStripe);
    }
  }

  const baseSetFestival = rig.setFestivalTheme;
  rig.setFestivalTheme = (theme: FestivalThemeId) => {
    const isSheru = theme === 'sheru';
    workerHeadwearGroup.visible = theme === 'normal' || isSheru || isVipSaud;
    if (riderPackMat) {
      riderPackMat.color.setHex(isSheru ? 0x18181b : 0x111827);
    }
    baseSetFestival?.(theme, isSheru);
  };
  if (festivalTheme !== 'normal') {
    rig.setFestivalTheme(festivalTheme);
  }

  const baseDispose = rig.disposeOutfitTextures;
  rig.disposeOutfitTextures = () => {
    baseDispose?.();
    workerDisposableGeos.forEach((g) => g.dispose());
    workerDisposableMats.forEach((m) => m.dispose());
  };

  return rig;
}

export function buildSheruBhaiRig(
  anisotropy = 4,
  isLightweight = false
): CustomerRig {
  const rig = buildCustomerRig(
    'sheru-bhai-boss',
    0xf8fafc,
    0xf8fafc,
    0xf1f5f9,
    0xf8fafc,
    'Sheru Bhai — Arban Tarban Buyout Offer',
    false,
    anisotropy,
    true,
    'blazer',
    isLightweight,
    'normal',
    'adult',
    false
  );

  // Imposing boss proportions matching Sheru Bhai's athletic 3-piece white suit silhouette
  rig.group.scale.set(1.14, 1.12, 1.14);

  // Strip burger-customer raycast tag so Sheru Bhai does not interfere with counter order clicks
  rig.group.traverse((obj) => {
    if (obj.userData && 'interactive' in obj.userData) {
      delete obj.userData.interactive;
    }
  });

  // Custom 3-piece white suit texture + brushed white-lion fur textures
  const sheruSuitTex = createSheruSuitTexture(anisotropy);
  const whiteFurTex = createLionFurTexture(anisotropy, 'white');
  const silverFurTex = createLionFurTexture(anisotropy, 'silver');
  const fabricNormalTex = isLightweight ? null : createFabricNormalTexture(anisotropy);

  const sheruSuitTorsoMat = new THREE.MeshStandardMaterial({
    map: sheruSuitTex,
    normalMap: fabricNormalTex,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.44,
    metalness: 0.04,
  });
  const whiteSuitLapelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: fabricNormalTex,
    normalScale: new THREE.Vector2(0.24, 0.24),
    roughness: 0.42,
    metalness: 0.04,
  });
  const crispShirtMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.48,
  });

  const whiteFurMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: whiteFurTex,
    roughness: 0.68,
    metalness: 0.0,
    sheen: 0.85,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color(0xffffff),
  });
  const silverManeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    map: silverFurTex,
    roughness: 0.74,
    metalness: 0.02,
    sheen: 0.75,
    sheenRoughness: 0.46,
    sheenColor: new THREE.Color(0xffffff),
  });
  const muzzleCreamMat = new THREE.MeshStandardMaterial({
    color: 0xf6f1ea,
    map: whiteFurTex,
    roughness: 0.62,
  });
  const noseDarkMat = new THREE.MeshStandardMaterial({
    color: 0x261c1a,
    roughness: 0.36,
    metalness: 0.08,
  });
  const innerMouthMat = new THREE.MeshStandardMaterial({
    color: 0x241112,
    roughness: 0.78,
  });
  const tongueMat = new THREE.MeshStandardMaterial({
    color: 0xc97375,
    roughness: 0.48,
  });
  const earInnerMat = new THREE.MeshStandardMaterial({
    color: 0xdfc1b2,
    roughness: 0.72,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    metalness: 0.9,
    roughness: 0.18,
  });
  const goldSilkMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.3,
    metalness: 0.36,
  });
  const brownShoeMat = new THREE.MeshStandardMaterial({
    color: 0x85431e,
    roughness: 0.24,
    metalness: 0.14,
  });
  const brownShoeCapMat = new THREE.MeshStandardMaterial({
    color: 0x6c3415,
    roughness: 0.22,
    metalness: 0.16,
  });
  const brownSoleMat = new THREE.MeshStandardMaterial({
    color: 0x261206,
    roughness: 0.52,
  });

  // Swap torso outfit texture cleanly to Sheru's tailored 3-piece white suit + hide dark waist belt
  rig.group.children.forEach((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    if (
      Math.abs(child.position.y - 0.82) < 0.02 &&
      child.geometry === (isLightweight ? HUMAN_TORSO_GEO_LIGHT : HUMAN_TORSO_GEO)
    ) {
      child.material = sheruSuitTorsoMat;
    } else if (Math.abs(child.position.y - 0.865) < 0.015) {
      // Hide inherited dark belt & silver buckle so white waistcoat/trousers flow cleanly
      child.visible = false;
    }
  });

  // Dress feet in cognac-brown stitched Oxford shoes & paws in brushed white lion fur
  const updateFeetAndPaws = (pivot: THREE.Group, isArm: boolean) => {
    pivot.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (!isArm && child.position.y < -0.37) {
        child.material = child.position.y < -0.405 ? brownSoleMat : brownShoeMat;
      } else if (isArm && child.parent && child.parent !== pivot) {
        child.material = whiteFurMat;
      }
    });
    if (!isArm && !isLightweight) {
      // Find kneePivot (first child Group of legPivot) and add Oxford cap-toe + lace bars
      const kneePivot = pivot.children.find((c) => c instanceof THREE.Group);
      if (kneePivot) {
        const capToe = new THREE.Mesh(
          new THREE.SphereGeometry(0.052, 12, 10),
          brownShoeCapMat
        );
        capToe.scale.set(0.92, 0.56, 1.05);
        capToe.position.set(0, -0.391, 0.112);
        kneePivot.add(capToe);

        for (let l = 0; l < 3; l++) {
          const laceBar = new THREE.Mesh(
            new THREE.BoxGeometry(0.038, 0.004, 0.007),
            brownSoleMat
          );
          laceBar.position.set(0, -0.362 - l * 0.005, 0.036 + l * 0.016);
          kneePivot.add(laceBar);
        }
      }
    }
  };
  updateFeetAndPaws(rig.leftLegPivot, false);
  updateFeetAndPaws(rig.rightLegPivot, false);
  updateFeetAndPaws(rig.leftArmPivot, true);
  updateFeetAndPaws(rig.rightArmPivot, true);

  // Subtle 3D blazer notched lapels, tie knot, gold tie bar, and pocket square layered cleanly on suit
  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.25, 0.018), whiteSuitLapelMat);
    lapel.position.set(side * 0.058, 1.29, 0.106);
    lapel.rotation.z = side * 0.26;
    lapel.rotation.y = side * 0.18;
    rig.group.add(lapel);
  });

  const tieKnot = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.032, 0.022), goldSilkMat);
  tieKnot.position.set(0, 1.388, 0.102);
  rig.group.add(tieKnot);

  const tieClip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.006, 0.018), goldMat);
  tieClip.position.set(0.002, 1.32, 0.118);
  rig.group.add(tieClip);

  const pocketSquare = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.024, 0.014), goldSilkMat);
  pocketSquare.position.set(0.098, 1.255, 0.116);
  pocketSquare.rotation.z = -0.18;
  rig.group.add(pocketSquare);

  // Crisp white shirt cuffs peeking at both wrists + gold cufflink + chunky gold luxury wristwatch
  [
    { pivot: rig.leftArmPivot, side: -1 },
    { pivot: rig.rightArmPivot, side: 1 },
  ].forEach(({ pivot, side }) => {
    const shirtCuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.039, 0.04, 0.032, 12),
      crispShirtMat
    );
    shirtCuff.position.y = -0.452;
    pivot.add(shirtCuff);

    const cufflink = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), goldMat);
    cufflink.position.set(side * 0.039, -0.452, -0.014);
    pivot.add(cufflink);
  });

  const watchBand = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.0085, 8, 18), goldMat);
  watchBand.rotation.x = Math.PI / 2;
  watchBand.position.y = -0.442;
  rig.rightArmPivot.add(watchBand);
  const watchDial = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 14), goldMat);
  watchDial.rotation.z = Math.PI / 2;
  watchDial.position.set(0.038, -0.442, 0.008);
  rig.rightArmPivot.add(watchDial);

  // Rebuild headGroup into an expressive sculpted White Lion Mogul head with swept silver-white mane
  rig.headGroup.clear();
  rig.headGroup.position.set(0, 1.565, 0.006);

  const lionNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.094, 0.16, 14),
    whiteFurMat
  );
  lionNeck.position.y = -0.095;
  rig.headGroup.add(lionNeck);

  // Cranium dome + sculpted lion cheekbones
  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.128, isLightweight ? 14 : 24, isLightweight ? 12 : 20),
    whiteFurMat
  );
  cranium.scale.set(0.95, 1.04, 1.03);
  cranium.castShadow = !isLightweight;
  rig.headGroup.add(cranium);

  [-0.068, 0.068].forEach((cx) => {
    const cheekBone = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), whiteFurMat);
    cheekBone.scale.set(0.85, 0.9, 1.05);
    cheekBone.position.set(cx, -0.012, 0.082);
    rig.headGroup.add(cheekBone);
  });

  // Strong feline brow ridge
  [-0.046, 0.046].forEach((bx) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.023, 0.042, 5, 10), whiteFurMat);
    brow.rotation.z = Math.PI / 2 + (bx < 0 ? 0.18 : -0.18);
    brow.position.set(bx, 0.056, 0.098);
    rig.headGroup.add(brow);
  });

  // Golden-amber lion eyes subtly visible behind tinted aviators
  const eyeAmberMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.2,
    metalness: 0.1,
  });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.15 });
  [-0.042, 0.042].forEach((ex) => {
    const eyeSocket = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), eyeAmberMat);
    eyeSocket.position.set(ex, 0.032, 0.112);
    rig.headGroup.add(eyeSocket);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 8, 6), pupilMat);
    pupil.position.set(ex, 0.032, 0.123);
    rig.headGroup.add(pupil);
  });

  // High-bridge feline snout + prominent muzzle pads
  const snoutBridge = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.029, 0.072, 6, 12),
    muzzleCreamMat
  );
  snoutBridge.rotation.x = Math.PI / 2 - 0.24;
  snoutBridge.scale.set(0.92, 1.0, 0.85);
  snoutBridge.position.set(0, 0.012, 0.126);
  rig.headGroup.add(snoutBridge);

  [-0.026, 0.026].forEach((mx) => {
    const whiskerPad = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 14, 10),
      whiteFurMat
    );
    whiskerPad.scale.set(0.95, 0.78, 1.18);
    whiskerPad.position.set(mx, -0.022, 0.132);
    rig.headGroup.add(whiskerPad);

    // Subtle dark whisker dots
    if (!isLightweight) {
      for (let w = 0; w < 3; w++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0025, 6, 4), noseDarkMat);
        dot.position.set(
          mx + (mx < 0 ? -0.014 : 0.014) * (1 + w * 0.22),
          -0.022 + (w % 2) * 0.006,
          0.167 - w * 0.004
        );
        rig.headGroup.add(dot);
      }
    }
  });

  // Sculpted lion nose (wide inverted shield + nostrils)
  const noseBridgePad = new THREE.Mesh(new THREE.SphereGeometry(0.023, 12, 10), noseDarkMat);
  noseBridgePad.scale.set(1.28, 0.78, 0.88);
  noseBridgePad.position.set(0, 0.002, 0.168);
  rig.headGroup.add(noseBridgePad);

  const philtrumLine = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.019, 0.008), noseDarkMat);
  philtrumLine.position.set(0, -0.014, 0.165);
  rig.headGroup.add(philtrumLine);

  // Expressive open lion smirk + coral tongue + upper/lower canine fangs & chin tuft
  const mouthCavity = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.025, 0.048),
    innerMouthMat
  );
  mouthCavity.position.set(0, -0.047, 0.122);
  rig.headGroup.add(mouthCavity);

  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), tongueMat);
  tongue.scale.set(1.1, 0.38, 1.15);
  tongue.position.set(0, -0.056, 0.128);
  rig.headGroup.add(tongue);

  const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), whiteFurMat);
  lowerJaw.scale.set(0.92, 0.62, 1.16);
  lowerJaw.position.set(0, -0.072, 0.112);
  rig.headGroup.add(lowerJaw);

  const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), whiteFurMat);
  chinBeard.scale.set(0.88, 1.12, 0.88);
  chinBeard.position.set(0, -0.095, 0.092);
  rig.headGroup.add(chinBeard);

  const fangMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.22 });
  [-0.019, 0.019].forEach((fx) => {
    const upperFang = new THREE.Mesh(new THREE.ConeGeometry(0.0052, 0.016, 6), fangMat);
    upperFang.rotation.x = Math.PI;
    upperFang.position.set(fx, -0.04, 0.141);
    rig.headGroup.add(upperFang);

    const lowerFang = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.012, 6), fangMat);
    lowerFang.position.set(fx * 0.85, -0.056, 0.138);
    rig.headGroup.add(lowerFang);
  });

  // Rounded white lion ears with warm inner ear shell
  [-1, 1].forEach((side) => {
    const earOuter = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), whiteFurMat);
    earOuter.scale.set(0.76, 1.0, 0.52);
    earOuter.position.set(side * 0.122, 0.115, -0.008);
    earOuter.rotation.z = -side * 0.42;
    rig.headGroup.add(earOuter);

    const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), earInnerMat);
    earInner.scale.set(0.72, 0.9, 0.42);
    earInner.position.set(side * 0.119, 0.114, 0.004);
    earInner.rotation.z = -side * 0.42;
    rig.headGroup.add(earInner);
  });

  // Organic 3-Layer Swept Silver-White Lion Mane (pompadour crown + cheek curls + lush halo + chest apron)
  // Layer 1: Swept forehead crest pompadour (matching portrait's brushed-back crown)
  const crestCount = isLightweight ? 4 : 6;
  for (let c = 0; c < crestCount; c++) {
    const frac = crestCount <= 1 ? 0 : (c / (crestCount - 1)) * 2 - 1;
    const crestLock = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.034, 0.088, 5, isLightweight ? 7 : 10),
      c % 2 === 0 ? whiteFurMat : silverManeMat
    );
    crestLock.position.set(frac * 0.088, 0.145 - Math.abs(frac) * 0.018, 0.038 - Math.abs(frac) * 0.02);
    crestLock.rotation.x = -0.68;
    crestLock.rotation.z = -frac * 0.48;
    crestLock.castShadow = !isLightweight;
    rig.headGroup.add(crestLock);
  }

  // Layer 2 & 3: Inner & outer radial brushed mane halo (soft sculpted ellipsoids, no harsh spikes)
  const haloCount = isLightweight ? 10 : 16;
  for (let i = 0; i < haloCount; i++) {
    const angle = (i / haloCount) * Math.PI * 2;
    const sinA = Math.sin(angle);
    const cosA = Math.cos(angle);
    const mat = i % 2 === 0 ? whiteFurMat : silverManeMat;

    const innerLock = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.044, 0.092, 5, isLightweight ? 7 : 10),
      mat
    );
    innerLock.position.set(sinA * 0.136, cosA * 0.148 + 0.012, -0.02 - Math.abs(cosA) * 0.012);
    innerLock.rotation.z = -angle;
    innerLock.rotation.x = 0.24;
    rig.headGroup.add(innerLock);

    // Swept outer volumetric tuft curving gracefully back
    const outerTuft = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, isLightweight ? 8 : 12, isLightweight ? 7 : 10),
      i % 2 === 0 ? silverManeMat : whiteFurMat
    );
    outerTuft.scale.set(0.72, 1.38, 0.85);
    outerTuft.position.set(sinA * 0.175, cosA * 0.188 + 0.015, -0.052);
    outerTuft.rotation.z = -angle + sinA * 0.18;
    outerTuft.rotation.x = 0.36;
    outerTuft.castShadow = !isLightweight;
    rig.headGroup.add(outerTuft);
  }

  // Lush back mane dome & flowing cheek/chest bib ruff
  const backMane = new THREE.Mesh(
    new THREE.SphereGeometry(0.178, isLightweight ? 12 : 18, isLightweight ? 10 : 16),
    silverManeMat
  );
  backMane.scale.set(1.08, 1.26, 0.88);
  backMane.position.set(0, -0.015, -0.075);
  rig.headGroup.add(backMane);

  [-0.084, 0.084].forEach((rx) => {
    const cheekRuff = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.046, 0.118, 5, 10),
      whiteFurMat
    );
    cheekRuff.position.set(rx, -0.068, 0.016);
    cheekRuff.rotation.z = rx < 0 ? -0.26 : 0.26;
    cheekRuff.rotation.x = -0.12;
    rig.headGroup.add(cheekRuff);
  });

  // Layered flowing chest mane V-bib tucking neatly into shirt collar
  [-0.042, 0, 0.042].forEach((bx, idx) => {
    const bibLock = new THREE.Mesh(
      new THREE.CapsuleGeometry(idx === 1 ? 0.052 : 0.042, 0.11, 5, 10),
      idx === 1 ? whiteFurMat : silverManeMat
    );
    bibLock.position.set(bx, -0.14, 0.054 - Math.abs(bx) * 0.3);
    bibLock.rotation.x = 0.24;
    bibLock.rotation.z = bx * 1.4;
    rig.headGroup.add(bibLock);
  });

  // True Teardrop Amber-Tinted Aviator Sunglasses with Thin Gold Double-Bridge Frame
  const createAviatorShape = (side: -1 | 1) => {
    const s = new THREE.Shape();
    // Side-mirrored classic aviator teardrop contour centered at (0, 0)
    const mirror = side;
    s.moveTo(-0.022 * mirror, 0.019);
    s.bezierCurveTo(0.008 * mirror, 0.022, 0.032 * mirror, 0.017, 0.034 * mirror, 0.004);
    s.bezierCurveTo(0.035 * mirror, -0.014, 0.022 * mirror, -0.027, 0.002 * mirror, -0.026);
    s.bezierCurveTo(-0.018 * mirror, -0.024, -0.03 * mirror, -0.008, -0.029 * mirror, 0.007);
    s.bezierCurveTo(-0.028 * mirror, 0.015, -0.026 * mirror, 0.018, -0.022 * mirror, 0.019);
    return s;
  };

  const amberLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x5c290a,
    roughness: 0.05,
    metalness: 0.38,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.88,
  });

  [-1, 1].forEach((sideVal) => {
    const side = sideVal as -1 | 1;
    const aviatorShape = createAviatorShape(side);
    const lensGeo = new THREE.ExtrudeGeometry(aviatorShape, {
      depth: 0.004,
      bevelEnabled: true,
      bevelThickness: 0.0012,
      bevelSize: 0.0012,
      bevelSegments: 2,
    });
    const lens = new THREE.Mesh(lensGeo, amberLensMat);
    lens.position.set(side * 0.043, 0.031, 0.128);
    lens.rotation.y = side * 0.12;
    rig.headGroup.add(lens);

    // Delicate gold rim tracing the teardrop shape
    const pts2d = aviatorShape.getPoints(20);
    const pts3d = pts2d.map((p) => new THREE.Vector3(p.x, p.y, 0.003));
    pts3d.push(pts3d[0].clone());
    const rimCurve = new THREE.CatmullRomCurve3(pts3d, true);
    const rimMesh = new THREE.Mesh(
      new THREE.TubeGeometry(rimCurve, 24, 0.0022, 6, true),
      goldMat
    );
    rimMesh.position.copy(lens.position);
    rimMesh.rotation.copy(lens.rotation);
    rig.headGroup.add(rimMesh);

    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.0045, 0.115), goldMat);
    temple.position.set(side * 0.079, 0.036, 0.072);
    temple.rotation.y = side * 0.08;
    rig.headGroup.add(temple);
  });

  // Double gold brow-bar + nose bridge
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.0038, 0.006), goldMat);
  topBar.position.set(0, 0.052, 0.132);
  rig.headGroup.add(topBar);
  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.0038, 0.006), goldMat);
  noseBridge.position.set(0, 0.037, 0.134);
  rig.headGroup.add(noseBridge);

  // Golden Crown Aura Halo
  rig.statusHalo.material = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  rig.statusHalo.position.set(0, 2.04, 0);

  return rig;
}

export function buildBodyguardRig(
  id: string,
  anisotropy = 4,
  isLightweight = false
): CustomerRig {
  const rig = buildCustomerRig(
    `bodyguard-${id}`,
    0x090b10,
    0x090b10,
    0x8d5524,
    0x09090b,
    'Sheru Bhai Security Guard',
    false,
    anisotropy,
    true,
    'blazer',
    isLightweight,
    'normal',
    'adult',
    true
  );

  // Broad muscular security stature
  rig.group.scale.set(1.09, 1.07, 1.09);

  // Strip burger-customer raycast tag
  rig.group.traverse((obj) => {
    if (obj.userData && 'interactive' in obj.userData) {
      delete obj.userData.interactive;
    }
  });

  // Coiled Secret-Service style security earpiece on right ear (-X)
  const earBudMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.25,
  });
  const earBud = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), earBudMat);
  earBud.position.set(-0.104, -0.012, 0.004);
  rig.headGroup.add(earBud);

  const earWire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), earBudMat);
  earWire.position.set(-0.095, -0.085, -0.01);
  earWire.rotation.z = -0.18;
  rig.headGroup.add(earWire);

  // Silver security lapel pin
  const pin = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.016, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.22 })
  );
  pin.position.set(-0.082, 1.29, 0.125);
  rig.group.add(pin);

  return rig;
}

export function buildAnasAzadOwnerRig(
  anisotropy = 4,
  isLightweight = false
): CustomerRig {
  const thobeNavy = 0x101b33;
  const thobeDarkNavy = 0x0b1326;
  const rig = buildCustomerRig(
    'anas-azad-owner-inspector',
    thobeNavy,
    thobeDarkNavy,
    0xd8a984,
    0x161212,
    'Owner Anas Azad',
    false,
    anisotropy,
    false,
    'anas-thobe',
    isLightweight,
    'normal',
    'adult',
    false
  );

  // Strip burger-customer raycast tag so Owner Anas Azad never blocks counter/kitchen clicks
  rig.group.traverse((obj) => {
    if (obj.userData && 'interactive' in obj.userData) {
      delete obj.userData.interactive;
    }
  });

  // Hide casual leather belt & buckle so the full-length navy Saudi thobe flows seamlessly
  rig.group.children.forEach((child) => {
    if (child instanceof THREE.Mesh && Math.abs(child.position.y - 0.865) < 0.015) {
      child.visible = false;
    }
  });

  const fabricNormalTex = isLightweight ? null : createFabricNormalTexture(anisotropy);
  const thobeFabricMat = new THREE.MeshStandardMaterial({
    color: thobeNavy,
    normalMap: fabricNormalTex,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: 0.65,
    metalness: 0.04,
  });
  const thobeTrimMat = new THREE.MeshStandardMaterial({
    color: thobeDarkNavy,
    roughness: 0.58,
    metalness: 0.06,
  });
  const zariGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xb45309,
    emissiveIntensity: 0.34,
    roughness: 0.2,
    metalness: 0.86,
  });
  const bishtMat = new THREE.MeshStandardMaterial({
    color: 0x091021,
    normalMap: fabricNormalTex,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.56,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  // Crisp 3D Mandarin Stand Collar with golden zari rim
  const mandarinCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.073, 0.046, isLightweight ? 12 : 18, 1, true),
    thobeTrimMat
  );
  mandarinCollar.material.side = THREE.DoubleSide;
  mandarinCollar.position.set(0, 1.436, 0.01);
  rig.group.add(mandarinCollar);

  const collarZariRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.069, 0.0055, 6, 18),
    zariGoldMat
  );
  collarZariRim.rotation.x = Math.PI / 2;
  collarZariRim.position.set(0, 1.456, 0.01);
  rig.group.add(collarZariRim);

  // 3D Center Button Placket + 3 Gold Buttons down chest
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.23, 0.01), thobeTrimMat);
  placket.position.set(0, 1.305, 0.114);
  rig.group.add(placket);
  [1.368, 1.314, 1.26].forEach((by) => {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.009, 10), zariGoldMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0, by, 0.121);
    rig.group.add(btn);
  });

  // Left chest patch pocket with gold filigree trim
  const chestPocket = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.066, 0.008), thobeFabricMat);
  chestPocket.position.set(0.072, 1.265, 0.111);
  chestPocket.rotation.y = 0.14;
  rig.group.add(chestPocket);
  const pocketTrim = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.009, 0.01), zariGoldMat);
  pocketTrim.position.set(0.072, 1.294, 0.113);
  pocketTrim.rotation.y = 0.14;
  rig.group.add(pocketTrim);

  // Flowing Gold-Trimmed Saudi Royal Bisht Cloak over shoulders & back
  const bishtBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.96, 0.022),
    bishtMat
  );
  bishtBack.position.set(0, 0.94, -0.155);
  bishtBack.rotation.x = 0.07;
  bishtBack.castShadow = !isLightweight;
  rig.group.add(bishtBack);

  const bishtBottomGold = new THREE.Mesh(new THREE.BoxGeometry(0.428, 0.034, 0.025), zariGoldMat);
  bishtBottomGold.position.set(0, 0.465, -0.188);
  rig.group.add(bishtBottomGold);

  // Bisht Shoulder Drapes + Twin Golden Zari Front Lapels
  [-0.14, 0.14].forEach((sx) => {
    const shoulderDrape = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.03, 0.27),
      bishtMat
    );
    shoulderDrape.position.set(sx, 1.415, -0.015);
    shoulderDrape.rotation.z = sx < 0 ? 0.14 : -0.14;
    rig.group.add(shoulderDrape);

    const zariLapel = new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.62, 0.016),
      zariGoldMat
    );
    zariLapel.position.set(sx * 0.72, 1.11, 0.118);
    rig.group.add(zariLapel);
  });

  // Full-length navy thobe lower robe skirt from waist down over ankles
  const thobeSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.142, 0.184, 0.68, isLightweight ? 14 : 22),
    thobeFabricMat
  );
  thobeSkirt.scale.set(1.18, 1.0, 0.84);
  thobeSkirt.position.set(0, 0.56, 0);
  thobeSkirt.castShadow = !isLightweight;
  thobeSkirt.receiveShadow = !isLightweight;
  rig.group.add(thobeSkirt);

  // Luxury Gold Wristwatch on Anas Azad's left wrist
  const watchBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.037, 0.008, 6, 14),
    zariGoldMat
  );
  watchBand.rotation.x = Math.PI / 2;
  watchBand.position.set(0, -0.42, 0);
  rig.leftArmPivot.add(watchBand);

  // Glowing Gold-Framed Executive Inspection Tablet in Anas Azad's right hand
  const clipGroup = new THREE.Group();
  clipGroup.position.set(0.01, -0.5, 0.075);
  clipGroup.rotation.set(-0.62, 0, -0.1);
  const tabletBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.175, 0.235, 0.014),
    zariGoldMat
  );
  clipGroup.add(tabletBezel);
  const tabletScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.152, 0.208, 0.006),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.2,
    })
  );
  tabletScreen.position.set(0, 0, 0.007);
  clipGroup.add(tabletScreen);
  const statusBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.022, 0.003),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  statusBar.position.set(0, 0.068, 0.011);
  clipGroup.add(statusBar);
  rig.rightArmPivot.add(clipGroup);

  // Double gold Owner badge halo & overhead OWNER nameplate floating cleanly above head during inspection
  rig.statusHalo.material = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  rig.statusHalo.position.set(0, 1.9, 0);
  rig.statusHalo.visible = true;
  const outerOwnerHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.008, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.85 })
  );
  outerOwnerHalo.rotation.x = Math.PI / 2;
  outerOwnerHalo.position.set(0, 1.9, 0);
  rig.group.add(outerOwnerHalo);

  const ownerTex = createNameplateTexture('Anas Azad', 'OWNER', '#f59e0b');
  const ownerSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: ownerTex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    })
  );
  ownerSprite.position.set(0, 2.16, 0);
  ownerSprite.scale.set(1.55, 0.38, 1);
  rig.group.add(ownerSprite);

  return rig;
}

export function buildDeliveryBagMesh(accentColor = 0xfacc15): THREE.Group {
  const bag = new THREE.Group();

  const kraftMat = new THREE.MeshStandardMaterial({
    color: 0xd6b07c,
    roughness: 0.78,
    metalness: 0.04,
  });
  const brandMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.42,
    metalness: 0.08,
  });
  const handleMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.65,
  });
  const receiptMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.85,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.15), kraftMat);
  body.position.set(0, 0.04, 0);
  body.castShadow = true;
  bag.add(body);

  // Folded crimp top
  const crimp = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.045, 0.065), kraftMat);
  crimp.position.set(0, 0.175, 0);
  crimp.castShadow = true;
  bag.add(crimp);

  // Brand sticker wrap & seal tape
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.224, 0.065, 0.154), brandMat);
  band.position.set(0, 0.05, 0);
  bag.add(band);

  const seal = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.032, 0.072), brandMat);
  seal.position.set(0, 0.18, 0);
  bag.add(seal);

  // Order slip stapled on front upper fold
  const receipt = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.008), receiptMat);
  receipt.position.set(0.04, 0.09, 0.078);
  receipt.rotation.z = -0.08;
  bag.add(receipt);

  // Carry handles
  [-0.04, 0.04].forEach((hz) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 6, 14, Math.PI), handleMat);
    loop.position.set(0, 0.19, hz);
    bag.add(loop);
  });

  return bag;
}

export function buildDeliveryCourierRig(
  id: string,
  platform: 'HungerStation' | 'Jahez' | 'Arbish App',
  driverName: string,
  orderId: number,
  skinColor: number,
  hairColor: number,
  anisotropy = 4,
  isLightweight = false,
  festivalTheme: FestivalThemeId = 'normal'
): CustomerRig {
  const palette =
    platform === 'HungerStation'
      ? {
          jacket: 0xfacc15, // Signature HungerStation gold-yellow
          pack: 0xfacc15,
          trim: 0x18181b,
          glow: 0xfef08a,
          cap: 0xfacc15,
        }
      : platform === 'Jahez'
        ? {
            jacket: 0xdc2626, // Signature Jahez crimson
            pack: 0xdc2626,
            trim: 0x09090b,
            glow: 0xf8fafc,
            cap: 0xb91c1c,
          }
        : {
            jacket: 0xb91c1c, // Arbish App courier
            pack: 0x18181b,
            trim: 0x09090b,
            glow: 0xfbbf24,
            cap: 0x18181b,
          };

  const rig = buildCustomerRig(
    id,
    palette.jacket,
    0x18181b,
    skinColor,
    hairColor,
    driverName,
    false,
    anisotropy,
    false,
    'rider-jacket',
    isLightweight
  );

  const packMat = new THREE.MeshStandardMaterial({
    color: palette.pack,
    roughness: 0.34,
    metalness: 0.12,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: palette.trim,
    roughness: 0.55,
    metalness: 0.18,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: palette.glow,
    emissive: palette.glow,
    emissiveIntensity: 0.28,
    roughness: 0.3,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: palette.cap,
    roughness: 0.5,
  });

  // Branded courier cap + curved visor
  const courierCapGroup = new THREE.Group();
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.129, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.46),
    capMat
  );
  crown.scale.set(0.96, 1.0, 1.05);
  crown.position.set(0, 0.048, 0);
  courierCapGroup.add(crown);

  const visor = new THREE.Mesh(CAP_VISOR_GEO, trimMat);
  visor.position.set(0, 0.064, 0.092);
  courierCapGroup.add(visor);
  rig.headGroup.add(courierCapGroup);

  // Insulated delivery backpack anchored flush to back + shoulder straps
  const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.19), packMat);
  packBody.position.set(0, 1.15, -0.2);
  packBody.castShadow = true;
  rig.group.add(packBody);

  const packLid = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.05, 0.2), trimMat);
  packLid.position.set(0, 1.32, -0.2);
  rig.group.add(packLid);

  const packStripe = new THREE.Mesh(new THREE.BoxGeometry(0.308, 0.042, 0.196), stripeMat);
  packStripe.position.set(0, 1.13, -0.2);
  rig.group.add(packStripe);

  // Front-to-back shoulder straps wrapping cleanly around torso shoulders
  [-0.105, 0.105].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.28, 0.16), trimMat);
    strap.position.set(sx, 1.18, -0.055);
    rig.group.add(strap);
  });

  // Glowing order phone in left hand so courier looks like they're checking pickup #
  const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.1, 0.012), trimMat);
  phoneBody.position.set(0, -0.36, 0.065);
  phoneBody.rotation.x = -0.65;
  rig.leftArmPivot.add(phoneBody);

  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.082), stripeMat);
  phoneScreen.position.set(0, 0, 0.007);
  phoneBody.add(phoneScreen);

  tagInteractive(rig.group, {
    id: `online-courier-${orderId}`,
    kind: 'online-courier',
    orderId,
    label: `${platform} Courier (${driverName})`,
  });

  const baseSetFestival = rig.setFestivalTheme;
  rig.setFestivalTheme = (theme: FestivalThemeId) => {
    courierCapGroup.visible = theme === 'normal';
    baseSetFestival?.(theme, false);
  };
  if (festivalTheme !== 'normal') {
    rig.setFestivalTheme(festivalTheme);
  }

  return rig;
}

export interface RemotePlayerRig extends CustomerRig {
  nameSprite: THREE.Sprite;
  flyRing: THREE.Mesh;
  frozenCube: THREE.Mesh;
  updateNameplate: (name: string, badge?: string | null, badgeColor?: string) => void;
  updateShirtColor: (nextColor: number) => void;
  updatePantsColor: (nextColor: number) => void;
  setOwnerAttire: (enabled: boolean) => void;
  setPlayerRole: (role: PlayerRoleId) => void;
  setApronStyle: (style: ApronStyleId) => void;
  setCapStyle: (style: CapStyleId) => void;
  dispose: () => void;
}

export function buildRemotePlayerRig(
  id: string,
  name: string,
  shirtColor: number,
  anisotropy = 4,
  pantsColor = 0x1e293b,
  isOwner = false,
  role: PlayerRoleId = 'staff',
  isLightweight = false,
  festivalTheme: FestivalThemeId = 'normal',
  apronStyle: ApronStyleId = 'role-default',
  capStyle: CapStyleId = 'role-default'
): RemotePlayerRig {
  const baseRig = buildCustomerRig(
    `remote-${id}`,
    shirtColor,
    pantsColor,
    0xe0ac88,
    0x18181b,
    '',
    false,
    anisotropy,
    false,
    getOutfitStyleForRole(role),
    isLightweight
  );

  // Strip interactive tag so remote players don't block counter/kitchen clicks
  baseRig.group.traverse((obj) => {
    if (obj.userData && 'interactive' in obj.userData) {
      delete obj.userData.interactive;
    }
  });

  // Slim dark Arbish kitchen waist apron + gold staff badge (keeps uniform shirt color fully visible)
  const apronMat = new THREE.MeshStandardMaterial({
    color: isOwner ? 0x09090b : 0x0f172a,
    roughness: isOwner ? 0.48 : 0.72,
    metalness: isOwner ? 0.18 : 0.0,
    side: THREE.DoubleSide,
  });
  const apronWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.146, 0.142, 0.28, 20, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
    apronMat
  );
  apronWrap.scale.set(1.24, 1.0, 0.82);
  apronWrap.position.set(0, 0.84, 0.015);
  baseRig.group.add(apronWrap);

  const apronBelt = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.013, 8, 22), apronMat);
  apronBelt.rotation.x = Math.PI / 2;
  apronBelt.scale.set(1.24, 0.8, 1.0);
  apronBelt.position.set(0, 0.92, 0);
  baseRig.group.add(apronBelt);

  const badgeMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: isOwner ? 0.65 : 0.35,
    metalness: isOwner ? 0.75 : 0.45,
    roughness: isOwner ? 0.18 : 0.25,
  });
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.03, 0.012), badgeMat);
  badge.position.set(0.072, 1.19, 0.132);
  badge.rotation.y = 0.22;
  baseRig.group.add(badge);

  // Exclusive Sovereign Owner Royal Uniform (raed020160):
  // Sculpted Arched Imperial Crown w/ Fleur-de-Lis & Faceted Jewels, Curved Shoulder Pauldrons & Cloak Chain,
  // Contoured Tapestry Royal Cape, Custom Crest Medallion, Sculpted Royal Gauntlets, & Double Sovereign Aura
  const ownerGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    emissive: 0xb45309,
    emissiveIntensity: 0.38,
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 0.65,
    clearcoatRoughness: 0.12,
  });
  const ownerCrimsonMat = new THREE.MeshPhysicalMaterial({
    color: 0x7f1d1d,
    roughness: 0.52,
    metalness: 0.08,
    sheen: 0.85,
    sheenColor: new THREE.Color(0xef4444),
    sheenRoughness: 0.44,
    side: THREE.DoubleSide,
  });
  const ownerObsidianMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0f1c,
    roughness: 0.38,
    metalness: 0.28,
    clearcoat: 0.22,
    side: THREE.DoubleSide,
  });
  const ownerCapeTapestryMat = new THREE.MeshStandardMaterial({
    map: createOwnerRoyalCapeTexture(anisotropy),
    roughness: 0.46,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });
  const ownerCrestSealMat = new THREE.MeshStandardMaterial({
    map: createOwnerRoyalCrestTexture(anisotropy),
    roughness: 0.24,
    metalness: 0.42,
  });
  const ownerRubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.78,
    metalness: 0.25,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const ownerEmeraldMat = new THREE.MeshPhysicalMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 0.68,
    metalness: 0.22,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const ownerSapphireMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b82f6,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.68,
    metalness: 0.22,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const ownerPearlMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 0.28,
    metalness: 0.15,
    roughness: 0.15,
  });
  const ownerHaloMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide,
  });

  const ownerDisposableGeos: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownerDisposableGeos.push(g);
    return g;
  };

  // 1) Sovereign Arched Imperial Crown + Floating Sovereign Halo
  const ownerCrownGroup = new THREE.Group();
  ownerCrownGroup.position.set(0, 0.122, 0.0);

  const crownBaseBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.104, 0.096, 0.028, 24)),
    ownerGoldMat
  );
  crownBaseBand.position.y = 0.01;
  ownerCrownGroup.add(crownBaseBand);

  const crownLowerRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.097, 0.006, 8, 26)),
    ownerGoldMat
  );
  crownLowerRim.rotation.x = Math.PI / 2;
  crownLowerRim.position.y = -0.003;
  ownerCrownGroup.add(crownLowerRim);

  const crownUpperRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.104, 0.007, 8, 26)),
    ownerGoldMat
  );
  crownUpperRim.rotation.x = Math.PI / 2;
  crownUpperRim.position.y = 0.024;
  ownerCrownGroup.add(crownUpperRim);

  const crownVelvetDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.089, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    ownerCrimsonMat
  );
  crownVelvetDome.scale.set(1.0, 0.88, 1.0);
  crownVelvetDome.position.y = 0.012;
  ownerCrownGroup.add(crownVelvetDome);

  // Sculpted beveled Fleur-de-Lis Crown Spires around perimeter
  const fleurShape = new THREE.Shape();
  fleurShape.moveTo(-0.012, 0);
  fleurShape.lineTo(-0.016, 0.024);
  fleurShape.lineTo(-0.006, 0.019);
  fleurShape.lineTo(0, 0.048);
  fleurShape.lineTo(0.006, 0.019);
  fleurShape.lineTo(0.016, 0.024);
  fleurShape.lineTo(0.012, 0);
  fleurShape.closePath();
  const fleurGeo = trackGeo(
    new THREE.ExtrudeGeometry(fleurShape, {
      depth: 0.006,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.0015,
      bevelSegments: 2,
    })
  );
  fleurGeo.center();

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const sx = Math.sin(ang) * 0.098;
    const sz = Math.cos(ang) * 0.098;
    if (isMajor) {
      const blade = new THREE.Mesh(fleurGeo, ownerGoldMat);
      blade.position.set(sx, 0.046, sz);
      blade.rotation.y = ang;
      ownerCrownGroup.add(blade);
    } else {
      const spire = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.01, 0.036, 8)),
        ownerGoldMat
      );
      spire.position.set(sx, 0.038, sz);
      ownerCrownGroup.add(spire);
    }
    const pearlOrb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isMajor ? 0.0085 : 0.0065, 8, 8)),
      isMajor ? ownerRubyMat : ownerPearlMat
    );
    pearlOrb.position.set(sx, isMajor ? 0.072 : 0.058, sz);
    ownerCrownGroup.add(pearlOrb);
  }

  // 4 Sweeping Imperial Crown Arches converging to the central Sovereign Monde
  for (let a = 0; a < 4; a++) {
    const ang = (a / 4) * Math.PI * 2;
    const dirX = Math.sin(ang);
    const dirZ = Math.cos(ang);
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dirX * 0.096, 0.025, dirZ * 0.096),
      new THREE.Vector3(dirX * 0.082, 0.082, dirZ * 0.082),
      new THREE.Vector3(dirX * 0.036, 0.104, dirZ * 0.036),
      new THREE.Vector3(0, 0.102, 0),
    ]);
    const archMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(archCurve, 12, 0.0055, 6, false)),
      ownerGoldMat
    );
    ownerCrownGroup.add(archMesh);

    const archPearl = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.005, 7, 7)),
      ownerPearlMat
    );
    archPearl.position.set(dirX * 0.068, 0.094, dirZ * 0.068);
    ownerCrownGroup.add(archPearl);
  }

  // Central Sovereign Monde Orb + Faceted Diamond Finial
  const mondeOrb = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.017, 12, 10)),
    ownerGoldMat
  );
  mondeOrb.position.set(0, 0.108, 0);
  ownerCrownGroup.add(mondeOrb);

  const centerFinial = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.017, 0)),
    ownerRubyMat
  );
  centerFinial.scale.set(0.82, 1.38, 0.82);
  centerFinial.position.set(0, 0.136, 0);
  ownerCrownGroup.add(centerFinial);

  const frontRuby = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.017, 0)),
    ownerRubyMat
  );
  frontRuby.position.set(0, 0.012, 0.109);
  ownerCrownGroup.add(frontRuby);

  const rearSapphire = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.015, 0)),
    ownerSapphireMat
  );
  rearSapphire.position.set(0, 0.012, -0.107);
  ownerCrownGroup.add(rearSapphire);

  [-0.088, 0.088].forEach((gx) => {
    const sideGem = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.013, 0)),
      ownerEmeraldMat
    );
    sideGem.position.set(gx, 0.012, 0.056);
    ownerCrownGroup.add(sideGem);
  });

  // Floating golden halo above the Imperial Crown
  const ownerHaloRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.152, 0.0055, 8, 30)),
    ownerHaloMat
  );
  ownerHaloRing.rotation.x = Math.PI / 2;
  ownerHaloRing.position.set(0, 0.168, 0);
  ownerCrownGroup.add(ownerHaloRing);

  ownerCrownGroup.visible = isOwner;
  baseRig.headGroup.add(ownerCrownGroup);

  // 2) Regal Body Attire Group (Curved Shoulder Pauldrons, High Collar, Draped Chest Chain, Crest Medallion, Diagonal Sash, Faceted Buckle, Tapered Royal Cape)
  const ownerBodyGroup = new THREE.Group();

  // Contoured Armored Shoulder Pauldrons with Embossed Gold Rim, Ruby Cabochon & 5 Gold Bullion Tassels
  [-0.206, 0.206].forEach((sx) => {
    const sideSign = sx < 0 ? -1 : 1;
    const pauldronDome = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.072, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      ownerObsidianMat
    );
    pauldronDome.scale.set(0.95, 0.54, 1.16);
    pauldronDome.position.set(sx, 1.404, 0);
    pauldronDome.rotation.z = sideSign * -0.22;
    ownerBodyGroup.add(pauldronDome);

    const pauldronRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.068, 0.008, 8, 18)),
      ownerGoldMat
    );
    pauldronRim.rotation.x = Math.PI / 2;
    pauldronRim.scale.set(0.96, 1.16, 1.0);
    pauldronRim.position.set(sx, 1.404, 0);
    pauldronRim.rotation.y = sideSign * -0.2;
    ownerBodyGroup.add(pauldronRim);

    const pauldronGem = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.015, 0)),
      ownerRubyMat
    );
    pauldronGem.position.set(sx * 0.94, 1.434, 0.036);
    ownerBodyGroup.add(pauldronGem);

    for (let f = -2; f <= 2; f++) {
      const fringe = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.004, 0.006, 0.044, 6)),
        ownerGoldMat
      );
      fringe.position.set(sx + sideSign * 0.056, 1.372, f * 0.022);
      ownerBodyGroup.add(fringe);
    }
  });

  // High Royal Crimson & Gold Stand Collar (open V in front)
  const standCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.088, 0.098, 0.052, 20, 1, true, Math.PI * 0.22, Math.PI * 1.56)),
    ownerCrimsonMat
  );
  standCollar.position.set(0, 1.452, -0.004);
  ownerBodyGroup.add(standCollar);

  const collarGoldEdge = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.092, 0.008, 8, 22, Math.PI * 1.5)),
    ownerGoldMat
  );
  collarGoldEdge.rotation.x = Math.PI / 2;
  collarGoldEdge.rotation.z = -Math.PI * 0.25;
  collarGoldEdge.position.set(0, 1.428, 0.002);
  ownerBodyGroup.add(collarGoldEdge);

  // Draped Gold Cloak Chain between Shoulder Clasps
  const cloakChainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.145, 1.385, 0.105),
    new THREE.Vector3(-0.075, 1.335, 0.132),
    new THREE.Vector3(0, 1.318, 0.138),
    new THREE.Vector3(0.075, 1.335, 0.132),
    new THREE.Vector3(0.145, 1.385, 0.105),
  ]);
  const cloakChain = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(cloakChainCurve, 16, 0.0065, 6, false)),
    ownerGoldMat
  );
  ownerBodyGroup.add(cloakChain);

  // Diagonal Braided Royal Crimson & Gold Sash
  const sash = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.054, 0.56, 0.018)),
    ownerGoldMat
  );
  sash.position.set(0.006, 1.16, 0.12);
  sash.rotation.z = -0.52;
  ownerBodyGroup.add(sash);

  const sashCrimsonStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.032, 0.55, 0.02)),
    ownerCrimsonMat
  );
  sashCrimsonStripe.position.set(0.006, 1.16, 0.121);
  sashCrimsonStripe.rotation.z = -0.52;
  ownerBodyGroup.add(sashCrimsonStripe);

  // Royal Chest Seal Medallion (Gold Bezel + Bespoke Royal Crest Graphic)
  const crestFrame = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.044, 0.044, 0.012, 16)),
    ownerGoldMat
  );
  crestFrame.rotation.x = Math.PI / 2;
  crestFrame.position.set(-0.058, 1.248, 0.132);
  ownerBodyGroup.add(crestFrame);

  const crestFace = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.037, 20)),
    ownerCrestSealMat
  );
  crestFace.position.set(-0.058, 1.248, 0.139);
  ownerBodyGroup.add(crestFace);

  // Octagonal Sovereign Belt & Jeweled Gold Buckle
  const goldBeltTrim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.146, 0.012, 8, 24)),
    ownerGoldMat
  );
  goldBeltTrim.rotation.x = Math.PI / 2;
  goldBeltTrim.scale.set(1.25, 0.82, 1.0);
  goldBeltTrim.position.set(0, 0.935, 0);
  ownerBodyGroup.add(goldBeltTrim);

  const beltBuckle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.018, 8)),
    ownerGoldMat
  );
  beltBuckle.rotation.x = Math.PI / 2;
  beltBuckle.position.set(0, 0.935, 0.128);
  ownerBodyGroup.add(beltBuckle);

  const buckleGem = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.015, 0)),
    ownerEmeraldMat
  );
  buckleGem.position.set(0, 0.935, 0.139);
  ownerBodyGroup.add(buckleGem);

  // Contoured Flared Royal Tapestry Cape (Curved Cylinder Arc w/ Crowned R Emblem + Velvet Lining + Gold Hem)
  const capeOuter = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        0.195,
        0.315,
        0.92,
        20,
        2,
        true,
        Math.PI * 0.72,
        Math.PI * 0.56
      )
    ),
    ownerCapeTapestryMat
  );
  capeOuter.position.set(0, 0.96, 0.028);
  capeOuter.rotation.x = 0.085;
  capeOuter.castShadow = true;
  ownerBodyGroup.add(capeOuter);

  const capeInnerLining = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        0.188,
        0.305,
        0.90,
        18,
        1,
        true,
        Math.PI * 0.74,
        Math.PI * 0.52
      )
    ),
    ownerCrimsonMat
  );
  capeInnerLining.position.set(0, 0.965, 0.034);
  capeInnerLining.rotation.x = 0.085;
  ownerBodyGroup.add(capeInnerLining);

  const capeTopYoke = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        0.175,
        0.198,
        0.055,
        18,
        1,
        true,
        Math.PI * 0.7,
        Math.PI * 0.6
      )
    ),
    ownerGoldMat
  );
  capeTopYoke.position.set(0, 1.395, 0.005);
  ownerBodyGroup.add(capeTopYoke);

  const capeBottomGoldArc = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.315, 0.013, 8, 22, Math.PI * 0.56)),
    ownerGoldMat
  );
  capeBottomGoldArc.rotation.x = Math.PI / 2 + 0.085;
  capeBottomGoldArc.rotation.z = Math.PI * 1.22;
  capeBottomGoldArc.position.set(0, 0.502, -0.011);
  ownerBodyGroup.add(capeBottomGoldArc);

  [-0.145, 0.145].forEach((cx) => {
    const clasp = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.021, 0.021, 0.016, 12)),
      ownerGoldMat
    );
    clasp.rotation.x = Math.PI / 2;
    clasp.position.set(cx, 1.385, 0.106);
    ownerBodyGroup.add(clasp);

    const claspGem = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.009, 8, 8)),
      ownerRubyMat
    );
    claspGem.position.set(cx, 1.385, 0.116);
    ownerBodyGroup.add(claspGem);
  });

  ownerBodyGroup.visible = isOwner;
  baseRig.group.add(ownerBodyGroup);

  // 3) Sculpted Sovereign Golden Gauntlets with Crimson Inset & Ruby Stud on Arms
  const buildRoyalGauntlet = () => {
    const g = new THREE.Group();
    g.position.set(0, -0.37, 0);
    const body = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.047, 0.041, 0.092, 14)),
      ownerGoldMat
    );
    g.add(body);
    const velvetInset = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.048, 0.044, 0.042, 14)),
      ownerCrimsonMat
    );
    g.add(velvetInset);
    const stud = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.009, 0)),
      ownerRubyMat
    );
    stud.position.set(0, 0, 0.048);
    g.add(stud);
    return g;
  };

  const ownerLeftBracer = buildRoyalGauntlet();
  ownerLeftBracer.visible = isOwner;
  baseRig.leftArmPivot.add(ownerLeftBracer);

  const ownerRightBracer = buildRoyalGauntlet();
  ownerRightBracer.visible = isOwner;
  baseRig.rightArmPivot.add(ownerRightBracer);

  // 4) Double Sovereign Floor Aura Rings under feet
  const ownerFloorAura = new THREE.Group();
  const auraOuter = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.38, 0.45, 32)),
    ownerHaloMat
  );
  auraOuter.rotation.x = -Math.PI / 2;
  auraOuter.position.set(0, 0.026, 0);
  ownerFloorAura.add(auraOuter);

  const auraInner = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.28, 0.31, 32)),
    ownerGoldMat
  );
  auraInner.rotation.x = -Math.PI / 2;
  auraInner.position.set(0, 0.025, 0);
  ownerFloorAura.add(auraInner);

  ownerFloorAura.visible = isOwner;
  baseRig.group.add(ownerFloorAura);

  // Role Accessories (Chef Toque Hat, Waiter Bowtie + Towel, Station Caps, Manager Tie)
  const roleWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.72,
    metalness: 0.02,
  });
  const roleBowtieMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    roughness: 0.42,
    metalness: 0.08,
  });
  const roleCapMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.55,
    metalness: 0.05,
  });
  const roleManagerTieMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.32,
    metalness: 0.35,
  });

  // 1) Chef Toque Hat
  const chefHatGroup = new THREE.Group();
  chefHatGroup.position.set(0, 0.125, 0);
  const toqueBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.104, 0.102, 0.058, 18)),
    roleWhiteMat
  );
  toqueBand.position.y = 0.022;
  chefHatGroup.add(toqueBand);
  const toquePuff = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.126, 0.106, 0.125, 18)),
    roleWhiteMat
  );
  toquePuff.position.y = 0.108;
  chefHatGroup.add(toquePuff);
  const toqueTop = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    roleWhiteMat
  );
  toqueTop.scale.y = 0.42;
  toqueTop.position.y = 0.168;
  chefHatGroup.add(toqueTop);
  baseRig.headGroup.add(chefHatGroup);

  // 2) Role Cap (Cashier / Barista / Fry Cook / Delivery)
  const roleCapGroup = new THREE.Group();
  roleCapGroup.position.set(0, 0.068, 0);
  const capDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.106, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.54)),
    roleCapMat
  );
  capDome.position.y = 0.022;
  roleCapGroup.add(capDome);
  const capVisor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.16, 0.014, 0.1)),
    roleCapMat
  );
  capVisor.position.set(0, 0.032, 0.105);
  capVisor.rotation.x = 0.12;
  roleCapGroup.add(capVisor);
  baseRig.headGroup.add(roleCapGroup);

  // 3) Waiter Bowtie + Server Wrist Towel
  const waiterGroup = new THREE.Group();
  const bowLeft = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.024, 0.045, 4)), roleBowtieMat);
  bowLeft.rotation.z = -Math.PI / 2;
  bowLeft.position.set(-0.022, 1.385, 0.095);
  waiterGroup.add(bowLeft);
  const bowRight = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.024, 0.045, 4)), roleBowtieMat);
  bowRight.rotation.z = Math.PI / 2;
  bowRight.position.set(0.022, 1.385, 0.095);
  waiterGroup.add(bowRight);
  const bowKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.018, 0.018, 0.018)), roleBowtieMat);
  bowKnot.position.set(0, 1.385, 0.098);
  waiterGroup.add(bowKnot);
  baseRig.group.add(waiterGroup);

  const waiterTowel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.055, 0.14, 0.088)),
    roleWhiteMat
  );
  waiterTowel.position.set(-0.01, -0.22, 0.03);
  baseRig.leftArmPivot.add(waiterTowel);

  // 4) Manager Gold/Amber Necktie
  const managerTieGroup = new THREE.Group();
  const tieBlade = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.036, 0.24, 0.014)),
    roleManagerTieMat
  );
  tieBlade.position.set(0, 1.24, 0.128);
  managerTieGroup.add(tieBlade);
  const tieKnot = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.04, 0.03, 0.018)),
    roleManagerTieMat
  );
  tieKnot.position.set(0, 1.37, 0.115);
  managerTieGroup.add(tieKnot);
  baseRig.group.add(managerTieGroup);

  // 5) Chef Neckerchief Collar
  const chefScarfMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.65,
    metalness: 0.02,
  });
  const chefScarfGroup = new THREE.Group();
  const scarfCollar = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.074, 0.015, 8, 18)),
    chefScarfMat
  );
  scarfCollar.rotation.x = Math.PI / 2 + 0.15;
  scarfCollar.position.set(0, 1.425, 0.014);
  chefScarfGroup.add(scarfCollar);
  const scarfTail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.034, 0.095, 0.014)),
    chefScarfMat
  );
  scarfTail.position.set(0, 1.375, 0.088);
  scarfTail.rotation.x = -0.18;
  chefScarfGroup.add(scarfTail);
  baseRig.group.add(chefScarfGroup);

  // 6) Barista Full Chest Bib Apron + Leather Neck Strap
  const baristaBibMat = new THREE.MeshStandardMaterial({
    color: 0x292524,
    roughness: 0.78,
    metalness: 0.02,
  });
  const baristaLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    roughness: 0.52,
    metalness: 0.08,
  });
  const baristaBibGroup = new THREE.Group();
  const bibPanel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, 0.34, 0.024)),
    baristaBibMat
  );
  bibPanel.position.set(0, 1.11, 0.132);
  baristaBibGroup.add(bibPanel);
  [-0.088, 0.088].forEach((sx) => {
    const strap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.026, 0.17, 0.02)),
      baristaLeatherMat
    );
    strap.position.set(sx, 1.32, 0.115);
    strap.rotation.x = -0.25;
    baristaBibGroup.add(strap);
  });
  baseRig.group.add(baristaBibGroup);

  // 7) Delivery Rider Composite Gear: Aerodynamic Helmet + Tinted Visor + Insulated Thermal Backpack + High-Vis Arm Bands
  const riderShellMat = new THREE.MeshStandardMaterial({
    color: shirtColor,
    roughness: 0.24,
    metalness: 0.22,
  });
  const riderTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.62,
    metalness: 0.12,
  });
  const riderVisorMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d16,
    roughness: 0.08,
    metalness: 0.45,
    clearcoat: 1.0,
  });
  const riderSafetyMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.25,
    roughness: 0.34,
    metalness: 0.08,
  });

  const riderHelmetGroup = new THREE.Group();
  const helmetShell = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.136, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    riderShellMat
  );
  helmetShell.scale.set(0.98, 1.05, 1.06);
  helmetShell.position.set(0, 0.038, -0.004);
  riderHelmetGroup.add(helmetShell);

  const helmetPeak = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.165, 0.015, 0.095)),
    riderTrimMat
  );
  helmetPeak.position.set(0, 0.072, 0.115);
  helmetPeak.rotation.x = 0.14;
  riderHelmetGroup.add(helmetPeak);

  const visorShield = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.132, 0.132, 0.068, 16, 1, true, -Math.PI * 0.36, Math.PI * 0.72)),
    riderVisorMat
  );
  visorShield.position.set(0, 0.028, 0.014);
  riderHelmetGroup.add(visorShield);

  const helmetTopStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.026, 0.018, 0.21)),
    riderSafetyMat
  );
  helmetTopStripe.position.set(0, 0.162, -0.008);
  riderHelmetGroup.add(helmetTopStripe);
  baseRig.headGroup.add(riderHelmetGroup);

  const riderPackGroup = new THREE.Group();
  const thermalBagBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.3, 0.36, 0.18)),
    riderShellMat
  );
  thermalBagBody.position.set(0, 1.15, -0.205);
  thermalBagBody.castShadow = true;
  riderPackGroup.add(thermalBagBody);

  const thermalBagLid = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.31, 0.048, 0.195)),
    riderTrimMat
  );
  thermalBagLid.position.set(0, 1.325, -0.205);
  riderPackGroup.add(thermalBagLid);

  const thermalSafetyBand = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.312, 0.036, 0.188)),
    riderSafetyMat
  );
  thermalSafetyBand.position.set(0, 1.13, -0.205);
  riderPackGroup.add(thermalSafetyBand);

  const thermalExpressPatch = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.16, 0.068, 0.016)),
    riderTrimMat
  );
  thermalExpressPatch.position.set(0, 1.22, -0.296);
  riderPackGroup.add(thermalExpressPatch);

  [-0.105, 0.105].forEach((sx) => {
    const bagStrap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.034, 0.38, 0.23)),
      riderTrimMat
    );
    bagStrap.position.set(sx, 1.19, -0.02);
    riderPackGroup.add(bagStrap);

    const chestReflect = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.026, 0.11, 0.018)),
      riderSafetyMat
    );
    chestReflect.position.set(sx, 1.24, 0.102);
    riderPackGroup.add(chestReflect);
  });
  baseRig.group.add(riderPackGroup);

  const leftRiderBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.056, 0.054, 0.038, 12)),
    riderSafetyMat
  );
  leftRiderBand.position.y = -0.15;
  baseRig.leftArmPivot.add(leftRiderBand);

  const rightRiderBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.056, 0.054, 0.038, 12)),
    riderSafetyMat
  );
  rightRiderBand.position.y = -0.15;
  baseRig.rightArmPivot.add(rightRiderBand);

  // 8) Custom Branded Sheru Bhai Wardrobe Apron Bib + Sheru Crest Cap
  const sheruApronBibMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.08,
  });
  const sheruGoldStrapMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.22,
    roughness: 0.34,
    metalness: 0.55,
  });
  const sheruChestApronGroup = new THREE.Group();
  const sheruChestPanel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.228, 0.33, 0.024)),
    sheruApronBibMat
  );
  sheruChestPanel.position.set(0, 1.115, 0.135);
  sheruChestApronGroup.add(sheruChestPanel);
  const sheruWaistTrim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.242, 0.026, 0.028)),
    sheruGoldStrapMat
  );
  sheruWaistTrim.position.set(0, 0.942, 0.135);
  sheruChestApronGroup.add(sheruWaistTrim);
  [-0.088, 0.088].forEach((sx) => {
    const neckStrap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.024, 0.18, 0.022)),
      sheruGoldStrapMat
    );
    neckStrap.position.set(sx, 1.325, 0.115);
    neckStrap.rotation.x = -0.24;
    sheruChestApronGroup.add(neckStrap);
  });
  sheruChestApronGroup.visible = false;
  baseRig.group.add(sheruChestApronGroup);

  const sheruCapCrownMat = new THREE.MeshStandardMaterial({
    color: 0x0b0b0f,
    roughness: 0.46,
    metalness: 0.14,
  });
  const sheruCapVisorMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.18,
    roughness: 0.28,
    metalness: 0.62,
  });
  const sheruCapCrestMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.36,
    metalness: 0.18,
  });
  const sheruCapGroup = new THREE.Group();
  sheruCapGroup.position.set(0, 0.068, 0);
  const sheruCapDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.116, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54)),
    sheruCapCrownMat
  );
  sheruCapDome.scale.set(0.98, 1.02, 1.05);
  sheruCapDome.position.y = 0.024;
  sheruCapGroup.add(sheruCapDome);

  const sheruCapBand = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.112, 0.008, 8, 22)),
    sheruGoldStrapMat
  );
  sheruCapBand.rotation.x = Math.PI / 2;
  sheruCapBand.scale.set(0.98, 1.05, 1.0);
  sheruCapBand.position.y = 0.028;
  sheruCapGroup.add(sheruCapBand);

  const sheruCapButton = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.015, 10, 8)),
    sheruGoldStrapMat
  );
  sheruCapButton.position.set(0, 0.144, 0);
  sheruCapGroup.add(sheruCapButton);

  const sheruCapVisor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.172, 0.014, 0.106)),
    sheruCapVisorMat
  );
  sheruCapVisor.position.set(0, 0.032, 0.112);
  sheruCapVisor.rotation.x = 0.12;
  sheruCapGroup.add(sheruCapVisor);

  const sheruCapCrest = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.088, 0.088)),
    sheruCapCrestMat
  );
  sheruCapCrest.position.set(0, 0.078, 0.116);
  sheruCapCrest.rotation.x = -0.24;
  sheruCapGroup.add(sheruCapCrest);

  sheruCapGroup.visible = false;
  baseRig.headGroup.add(sheruCapGroup);

  const staffCapMats: THREE.Material[] = [];
  const arbishStaffCapGroup = createArbishStaffCapMeshGroup(anisotropy, trackGeo, (m) => {
    staffCapMats.push(m);
    return m;
  });
  arbishStaffCapGroup.visible = false;
  baseRig.headGroup.add(arbishStaffCapGroup);

  let ownerEnabledState = isOwner;
  let currentRoleState: PlayerRoleId = role;
  let currentShirtColorState = shirtColor;
  let currentFestivalState: FestivalThemeId = festivalTheme;
  let currentApronStyleState: ApronStyleId = apronStyle;
  let currentCapStyleState: CapStyleId = capStyle;

  const refreshRoleVisuals = () => {
    const capColors: Partial<Record<PlayerRoleId, number>> = {
      cashier: 0xef4444,
      barista: 0x2563eb,
      'fry-cook': 0xf97316,
    };
    const capColor = capColors[currentRoleState];
    const hasFestival = currentFestivalState !== 'normal';
    const hasCustomCap = currentCapStyleState !== 'role-default';
    const hasSheruCap =
      currentCapStyleState === 'sheru-crown-cap' ||
      currentCapStyleState === 'sheru-ivory-cap' ||
      currentCapStyleState === 'sheru-gold-visor';
    const showArbishStaffCap =
      currentCapStyleState === 'arbish-staff-cap' ||
      (currentRoleState === 'staff' && !ownerEnabledState && !hasFestival && !hasCustomCap);
    const hasSheruApron = currentApronStyleState !== 'role-default';

    const isStaffUniformMode =
      currentRoleState === 'staff' &&
      currentShirtColorState === 0x09090b &&
      (currentCapStyleState === 'arbish-staff-cap' || currentCapStyleState === 'role-default') &&
      currentApronStyleState === 'role-default';
    const showOwnerRegalia = ownerEnabledState && !isStaffUniformMode;

    ownerCrownGroup.visible = showOwnerRegalia && !hasCustomCap;
    ownerBodyGroup.visible = showOwnerRegalia;
    ownerLeftBracer.visible = showOwnerRegalia;
    ownerRightBracer.visible = showOwnerRegalia;
    ownerFloorAura.visible = showOwnerRegalia;
    sheruCapGroup.visible = hasSheruCap;
    arbishStaffCapGroup.visible = showArbishStaffCap;
    if (hasSheruCap && currentCapStyleState !== 'role-default') {
      const capPreset =
        CAP_STYLE_LIST.find((c) => c.id === currentCapStyleState) ?? CAP_STYLE_LIST[2];
      sheruCapCrownMat.color.setHex(capPreset.crownColor);
      sheruCapVisorMat.color.setHex(capPreset.visorColor);
      sheruCapCrestMat.map = createSheruCapTexture(currentCapStyleState, anisotropy);
      sheruCapCrestMat.needsUpdate = true;
    }

    chefHatGroup.visible =
      currentRoleState === 'chef' && !showOwnerRegalia && !hasFestival && !hasCustomCap;
    chefScarfGroup.visible = currentRoleState === 'chef' && !hasFestival;
    riderHelmetGroup.visible =
      currentRoleState === 'delivery' && !showOwnerRegalia && !hasFestival && !hasCustomCap;
    riderPackGroup.visible = currentRoleState === 'delivery' && !showOwnerRegalia;
    leftRiderBand.visible = currentRoleState === 'delivery';
    rightRiderBand.visible = currentRoleState === 'delivery';
    roleCapGroup.visible = Boolean(capColor) && !showOwnerRegalia && !hasFestival && !hasCustomCap;
    if (capColor !== undefined) {
      roleCapMat.color.setHex(capColor);
    }
    waiterGroup.visible = currentRoleState === 'waiter' && !hasFestival;
    waiterTowel.visible = currentRoleState === 'waiter';
    managerTieGroup.visible = currentRoleState === 'manager' && !hasFestival;
    baristaBibGroup.visible = currentRoleState === 'barista' && !showOwnerRegalia && !hasSheruApron;

    const showApron =
      hasSheruApron ||
      (!showOwnerRegalia &&
        currentRoleState !== 'delivery' &&
        currentRoleState !== 'manager' &&
        currentRoleState !== 'staff');
    apronWrap.visible = showApron;
    apronBelt.visible = showApron;
    sheruChestApronGroup.visible = hasSheruApron;
    badge.visible = showOwnerRegalia || currentRoleState !== 'staff' || hasSheruApron;

    if (currentFestivalState === 'normal') {
      const targetStyle: HumanOutfitStyle =
        showOwnerRegalia && !hasSheruApron
          ? 'owner-royal'
          : getOutfitStyleForRole(currentRoleState);
      baseRig.setOutfitStyle?.(targetStyle, currentShirtColorState);
      baseRig.setOwnerRoyalPants?.(showOwnerRegalia && !hasSheruApron);
    }

    if (hasSheruApron && currentApronStyleState !== 'role-default') {
      const tex = createSheruApronTexture(currentApronStyleState, anisotropy);
      const apronPreset =
        APRON_STYLE_LIST.find((a) => a.id === currentApronStyleState) ?? APRON_STYLE_LIST[1];
      apronMat.map = tex;
      apronMat.color.setHex(0xffffff);
      apronMat.roughness = 0.56;
      apronMat.metalness = 0.08;
      apronMat.needsUpdate = true;
      sheruApronBibMat.map = tex;
      sheruApronBibMat.needsUpdate = true;
      sheruGoldStrapMat.color.setHex(apronPreset.trimColor);
    } else {
      if (apronMat.map) {
        apronMat.map = null;
        apronMat.needsUpdate = true;
      }
      apronMat.roughness = showOwnerRegalia ? 0.48 : 0.72;
      apronMat.metalness = showOwnerRegalia ? 0.18 : 0.0;
      if (showOwnerRegalia || currentFestivalState === 'sheru') {
        apronMat.color.setHex(0x09090b);
      } else if (currentRoleState === 'chef') {
        apronMat.color.setHex(0xf1f5f9);
      } else if (currentRoleState === 'barista') {
        apronMat.color.setHex(0x292524);
      } else {
        apronMat.color.setHex(0x0f172a);
      }
    }
  };
  refreshRoleVisuals();

  // Overhead floating player nameplate
  let currentLabelKey = '';
  let nameTex = createNameplateTexture(name);
  const nameMat = new THREE.SpriteMaterial({
    map: nameTex,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const nameSprite = new THREE.Sprite(nameMat);
  nameSprite.position.set(0, 2.08, 0);
  nameSprite.scale.set(1.45, 0.36, 1);
  baseRig.group.add(nameSprite);

  // Glowing cyan hover ring beneath feet when Fly Mode is active
  const flyRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const flyRing = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.38, 24), flyRingMat);
  flyRing.rotation.x = -Math.PI / 2;
  flyRing.position.set(0, 0.03, 0);
  flyRing.visible = false;
  baseRig.group.add(flyRing);

  // Translucent ice shell shown when Frozen by Admin
  const frozenMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    emissive: 0x0284c7,
    emissiveIntensity: 0.25,
    roughness: 0.12,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const frozenCube = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.85, 0.55), frozenMat);
  frozenCube.position.set(0, 0.94, 0);
  frozenCube.visible = false;
  baseRig.group.add(frozenCube);

  const updateNameplate = (nextName: string, badge?: string | null, badgeColor = '#38bdf8') => {
    const key = `${nextName}|${badge ?? ''}|${badgeColor}`;
    if (key === currentLabelKey) return;
    currentLabelKey = key;
    const prev = nameTex;
    nameTex = createNameplateTexture(nextName, badge, badgeColor);
    nameMat.map = nameTex;
    nameMat.needsUpdate = true;
    prev.dispose();
  };

  const updateShirtColor = (nextColor: number) => {
    currentShirtColorState = Math.max(0, Math.min(0xffffff, Math.round(nextColor)));
    riderShellMat.color.setHex(currentShirtColorState);
    baseRig.updateOutfitColor?.(currentShirtColorState);
    if (ownerEnabledState) {
      refreshRoleVisuals();
    }
  };

  const updatePantsColor = (nextColor: number) => {
    baseRig.updatePantsColor?.(nextColor);
  };

  const setFestivalTheme = (theme: FestivalThemeId) => {
    currentFestivalState = theme;
    refreshRoleVisuals();
    baseRig.setFestivalTheme?.(
      theme,
      ownerEnabledState || currentCapStyleState !== 'role-default' || currentRoleState === 'staff'
    );
  };

  const setOwnerAttire = (enabled: boolean) => {
    ownerEnabledState = enabled;
    apronMat.roughness = enabled ? 0.48 : 0.72;
    apronMat.metalness = enabled ? 0.18 : 0.0;
    badgeMat.emissiveIntensity = enabled ? 0.65 : 0.35;
    badgeMat.metalness = enabled ? 0.75 : 0.45;
    refreshRoleVisuals();
    if (currentFestivalState !== 'normal') {
      baseRig.setFestivalTheme?.(
        currentFestivalState,
        ownerEnabledState || currentCapStyleState !== 'role-default' || currentRoleState === 'staff'
      );
    }
  };

  const setPlayerRole = (nextRole: PlayerRoleId) => {
    currentRoleState = nextRole;
    baseRig.setOutfitStyle?.(getOutfitStyleForRole(nextRole), currentShirtColorState);
    refreshRoleVisuals();
    if (currentFestivalState !== 'normal') {
      baseRig.setFestivalTheme?.(
        currentFestivalState,
        ownerEnabledState || currentCapStyleState !== 'role-default' || currentRoleState === 'staff'
      );
    }
  };

  const setApronStyle = (nextApron: ApronStyleId) => {
    currentApronStyleState = nextApron;
    refreshRoleVisuals();
  };

  const setCapStyle = (nextCap: CapStyleId) => {
    currentCapStyleState = nextCap;
    refreshRoleVisuals();
    if (currentFestivalState !== 'normal') {
      baseRig.setFestivalTheme?.(
        currentFestivalState,
        ownerEnabledState || currentCapStyleState !== 'role-default' || currentRoleState === 'staff'
      );
    }
  };

  if (festivalTheme !== 'normal') {
    setFestivalTheme(festivalTheme);
  }

  const dispose = () => {
    baseRig.disposeOutfitTextures?.();
    apronWrap.geometry.dispose();
    apronBelt.geometry.dispose();
    apronMat.dispose();
    badge.geometry.dispose();
    badgeMat.dispose();
    sheruApronBibMat.dispose();
    sheruGoldStrapMat.dispose();
    sheruCapCrownMat.dispose();
    sheruCapVisorMat.dispose();
    sheruCapCrestMat.dispose();
    staffCapMats.forEach((m) => m.dispose());
    ownerDisposableGeos.forEach((g) => g.dispose());
    ownerGoldMat.dispose();
    ownerCrimsonMat.dispose();
    ownerObsidianMat.dispose();
    ownerCapeTapestryMat.dispose();
    ownerCrestSealMat.dispose();
    ownerRubyMat.dispose();
    ownerEmeraldMat.dispose();
    ownerSapphireMat.dispose();
    ownerPearlMat.dispose();
    ownerHaloMat.dispose();
    roleWhiteMat.dispose();
    roleBowtieMat.dispose();
    roleCapMat.dispose();
    roleManagerTieMat.dispose();
    chefScarfMat.dispose();
    baristaBibMat.dispose();
    baristaLeatherMat.dispose();
    riderShellMat.dispose();
    riderTrimMat.dispose();
    riderVisorMat.dispose();
    riderSafetyMat.dispose();
    nameTex.dispose();
    nameMat.dispose();
    flyRing.geometry.dispose();
    flyRingMat.dispose();
    frozenCube.geometry.dispose();
    frozenMat.dispose();
  };

  return {
    ...baseRig,
    nameSprite,
    flyRing,
    frozenCube,
    updateNameplate,
    updateShirtColor,
    updatePantsColor,
    setOwnerAttire,
    setPlayerRole,
    setApronStyle,
    setCapStyle,
    setFestivalTheme,
    dispose,
  };
}

let cachedFloorMessAssets: {
  decalGeo: THREE.PlaneGeometry;
  decalMat: THREE.MeshStandardMaterial;
  crumbGeo: THREE.DodecahedronGeometry;
  crumbMatA: THREE.MeshStandardMaterial;
  crumbMatB: THREE.MeshStandardMaterial;
  hitGeo: THREE.BoxGeometry;
  hitMat: THREE.MeshBasicMaterial;
} | null = null;

function createFootprintDustCanvasTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  // Soft desert dust halo & smudges beneath footsteps
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
  grad.addColorStop(0, 'rgba(176, 148, 114, 0.56)');
  grad.addColorStop(0.55, 'rgba(164, 136, 104, 0.32)');
  grad.addColorStop(1, 'rgba(150, 124, 94, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const drawShoePrint = (cx: number, cy: number, tilt: number, mirrorX: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(mirrorX, 1);

    // Subtle dusty aura around sole
    ctx.fillStyle = 'rgba(138, 112, 82, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, -10, 11.5, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 14, 9.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Forefoot sole
    ctx.fillStyle = 'rgba(72, 56, 40, 0.78)';
    ctx.beginPath();
    ctx.ellipse(0, -10, 8.2, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heel pad
    ctx.beginPath();
    ctx.roundRect(-7, 7, 14, 12, 4);
    ctx.fill();

    // Sole tread grooves
    ctx.strokeStyle = 'rgba(204, 180, 148, 0.45)';
    ctx.lineWidth = 1.4;
    for (let y = -18; y <= -2; y += 5) {
      ctx.beginPath();
      ctx.moveTo(-6, y);
      ctx.lineTo(6, y);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawShoePrint(44, 48, -0.1, 1);
  drawShoePrint(84, 78, 0.08, -1);

  // Scattered sand / dust specks
  for (let i = 0; i < 42; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = 10 + ((i * 19) % 46);
    const x = 64 + Math.cos(a) * r;
    const y = 64 + Math.sin(a) * r;
    const size = 1.2 + (i % 3) * 0.9;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(196, 170, 134, 0.62)' : 'rgba(116, 94, 70, 0.52)';
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function getFloorMessAssets(anisotropy: number) {
  if (!cachedFloorMessAssets) {
    const tex = createFootprintDustCanvasTexture(anisotropy);
    cachedFloorMessAssets = {
      decalGeo: new THREE.PlaneGeometry(0.68, 0.68),
      decalMat: new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        opacity: 0.92,
        roughness: 0.95,
        metalness: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      crumbGeo: new THREE.DodecahedronGeometry(0.018, 0),
      crumbMatA: new THREE.MeshStandardMaterial({ color: 0xc2aa88, roughness: 0.95 }),
      crumbMatB: new THREE.MeshStandardMaterial({ color: 0x8f7558, roughness: 0.92 }),
      hitGeo: new THREE.BoxGeometry(0.76, 0.34, 0.76),
      hitMat: new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    };
  }
  return cachedFloorMessAssets;
}

export function buildFloorFootprintDustMesh(
  messId: string,
  label: string,
  anisotropy = 4
): THREE.Group {
  const assets = getFloorMessAssets(anisotropy);
  const group = new THREE.Group();

  const decal = new THREE.Mesh(assets.decalGeo, assets.decalMat);
  decal.rotation.x = -Math.PI / 2;
  decal.position.y = 0.004;
  group.add(decal);

  const offsets: Array<[number, number, number]> = [
    [-0.18, 0.14, 1.0],
    [0.2, -0.12, 0.85],
    [0.06, 0.21, 0.75],
    [-0.14, -0.2, 0.9],
  ];
  offsets.forEach(([ox, oz, sc], idx) => {
    const crumb = new THREE.Mesh(
      assets.crumbGeo,
      idx % 2 === 0 ? assets.crumbMatA : assets.crumbMatB
    );
    crumb.position.set(ox, 0.008, oz);
    crumb.scale.set(sc * 1.25, 0.45, sc);
    group.add(crumb);
  });

  const hitBox = new THREE.Mesh(assets.hitGeo, assets.hitMat);
  hitBox.position.y = 0.17;
  group.add(hitBox);

  tagInteractive(group, {
    id: messId,
    kind: 'floor-mess',
    messId,
    label,
  });
  return group;
}

let cachedLeftoverMessAssets: {
  trayGeo: THREE.BoxGeometry;
  trayMat: THREE.MeshStandardMaterial;
  linerGeo: THREE.PlaneGeometry;
  linerMat: THREE.MeshStandardMaterial;
  smearGeo: THREE.CircleGeometry;
  ketchupMat: THREE.MeshStandardMaterial;
  cheeseMat: THREE.MeshStandardMaterial;
  wrapperGeo: THREE.DodecahedronGeometry;
  wrapperMat: THREE.MeshStandardMaterial;
  napkinMat: THREE.MeshStandardMaterial;
  bunGeo: THREE.CylinderGeometry;
  bunMat: THREE.MeshStandardMaterial;
  pattyMat: THREE.MeshStandardMaterial;
  fryGeo: THREE.BoxGeometry;
  fryMat: THREE.MeshStandardMaterial;
  cupGeo: THREE.CylinderGeometry;
  cupMat: THREE.MeshStandardMaterial;
  strawGeo: THREE.CylinderGeometry;
  strawMat: THREE.MeshStandardMaterial;
  ringGeo: THREE.RingGeometry;
  ringMat: THREE.MeshBasicMaterial;
  hitGeo: THREE.BoxGeometry;
  hitMat: THREE.MeshBasicMaterial;
} | null = null;

function getLeftoverMessAssets(anisotropy: number) {
  if (!cachedLeftoverMessAssets) {
    cachedLeftoverMessAssets = {
      trayGeo: new THREE.BoxGeometry(0.56, 0.024, 0.38),
      trayMat: new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 }),
      linerGeo: new THREE.PlaneGeometry(0.5, 0.34),
      linerMat: new THREE.MeshStandardMaterial({
        map: createArbishTrayPaperTexture(anisotropy),
        color: 0xe7dfd3,
        roughness: 0.88,
      }),
      smearGeo: new THREE.CircleGeometry(0.055, 14),
      ketchupMat: new THREE.MeshStandardMaterial({
        color: 0xb91c1c,
        roughness: 0.38,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      cheeseMat: new THREE.MeshStandardMaterial({
        color: 0xeab308,
        roughness: 0.45,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      wrapperGeo: new THREE.DodecahedronGeometry(0.062, 0),
      wrapperMat: new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.85 }),
      napkinMat: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92 }),
      bunGeo: new THREE.CylinderGeometry(0.048, 0.052, 0.026, 10, 1, false, 0, Math.PI * 1.15),
      bunMat: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 }),
      pattyMat: new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.82 }),
      fryGeo: new THREE.BoxGeometry(0.016, 0.014, 0.088),
      fryMat: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 }),
      cupGeo: new THREE.CylinderGeometry(0.048, 0.036, 0.14, 14),
      cupMat: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38 }),
      strawGeo: new THREE.CylinderGeometry(0.005, 0.005, 0.12, 6),
      strawMat: new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 }),
      ringGeo: new THREE.RingGeometry(0.24, 0.275, 24),
      ringMat: new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      hitGeo: new THREE.BoxGeometry(0.72, 0.42, 0.56),
      hitMat: new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    };
  }
  return cachedLeftoverMessAssets;
}

export function buildLeftoverFoodMessMesh(
  itemId: MenuItemId,
  messId: string,
  seatLabel: string,
  anisotropy = 4
): THREE.Group {
  const assets = getLeftoverMessAssets(anisotropy);
  const group = new THREE.Group();

  const inner = new THREE.Group();
  inner.rotation.y = ((messId.charCodeAt(messId.length - 1) % 7) - 3) * 0.06;
  group.add(inner);

  const tray = new THREE.Mesh(assets.trayGeo, assets.trayMat);
  tray.position.y = 0.012;
  inner.add(tray);

  const liner = new THREE.Mesh(assets.linerGeo, assets.linerMat);
  liner.rotation.x = -Math.PI / 2;
  liner.rotation.z = 0.04;
  liner.position.y = 0.026;
  inner.add(liner);

  // Sauce & cheese smears left on paper liner
  const smearA = new THREE.Mesh(assets.smearGeo, assets.ketchupMat);
  smearA.rotation.x = -Math.PI / 2;
  smearA.position.set(-0.08, 0.027, 0.03);
  smearA.scale.set(1.2, 0.78, 1);
  inner.add(smearA);

  const smearB = new THREE.Mesh(assets.smearGeo, assets.cheeseMat);
  smearB.rotation.x = -Math.PI / 2;
  smearB.position.set(0.06, 0.027, -0.05);
  smearB.scale.set(0.85, 0.65, 1);
  inner.add(smearB);

  // Crumpled burger wrapper + napkin
  const wrapper = new THREE.Mesh(assets.wrapperGeo, assets.wrapperMat);
  wrapper.position.set(-0.11, 0.052, -0.03);
  wrapper.scale.set(1.35, 0.62, 1.1);
  wrapper.rotation.set(0.4, 0.8, 0.25);
  inner.add(wrapper);

  const napkin = new THREE.Mesh(assets.wrapperGeo, assets.napkinMat);
  napkin.position.set(0.14, 0.044, 0.08);
  napkin.scale.set(1.05, 0.42, 0.9);
  napkin.rotation.set(0.2, -0.6, 0.5);
  inner.add(napkin);

  // Half-eaten burger bite scrap
  const halfBun = new THREE.Mesh(assets.bunGeo, assets.bunMat);
  halfBun.position.set(-0.02, 0.038, 0.06);
  halfBun.rotation.y = 0.9;
  inner.add(halfBun);

  const halfPatty = new THREE.Mesh(assets.bunGeo, assets.pattyMat);
  halfPatty.position.set(-0.02, 0.031, 0.06);
  halfPatty.scale.set(0.95, 0.55, 0.95);
  halfPatty.rotation.y = 0.95;
  inner.add(halfPatty);

  // Scattered leftover fries
  const frySpots: Array<[number, number, number]> = [
    [0.05, 0.03, 0.45],
    [0.09, -0.06, -0.8],
    [-0.14, 0.09, 1.25],
    [0.18, -0.02, 0.15],
  ];
  frySpots.forEach(([fx, fz, ry]) => {
    const fry = new THREE.Mesh(assets.fryGeo, assets.fryMat);
    fry.position.set(fx, 0.032, fz);
    fry.rotation.y = ry;
    inner.add(fry);
  });

  // Empty tilted cup on combo/drink meals or standard diners
  if (
    itemId.includes('meal') ||
    itemId.includes('combo') ||
    itemId === 'soft-drink' ||
    itemId === 'diet-soda' ||
    itemId === 'water-bottle' ||
    itemId === 'sun-top' ||
    itemId === 'kids-meal'
  ) {
    const cupGroup = new THREE.Group();
    cupGroup.position.set(0.18, 0.072, -0.06);
    cupGroup.rotation.z = 1.32;
    cupGroup.rotation.y = 0.55;
    const cup = new THREE.Mesh(assets.cupGeo, assets.cupMat);
    cupGroup.add(cup);
    const straw = new THREE.Mesh(assets.strawGeo, assets.strawMat);
    straw.position.set(0.01, 0.08, 0);
    straw.rotation.z = 0.25;
    cupGroup.add(straw);
    inner.add(cupGroup);
  }

  // Subtle clean-me highlight ring around the dirty tray
  const ring = new THREE.Mesh(assets.ringGeo, assets.ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.006;
  group.add(ring);

  const hitBox = new THREE.Mesh(assets.hitGeo, assets.hitMat);
  hitBox.position.y = 0.2;
  group.add(hitBox);

  tagInteractive(group, {
    id: messId,
    kind: 'table-mess',
    messId,
    label: `Leftover Food (${seatLabel})`,
  });
  return group;
}


