(() => {
  'use strict';

  /* =========================================================================
     1. Utilities & Deterministic Noise
     ========================================================================= */

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (t) => {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const easeInOutCubic = (t) => {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  function hash2d(x, y, seed = 1) {
    let n = Math.imul(x + 37, 374761393) + Math.imul(y + 91, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function hexToRgb(hex) {
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  /* =========================================================================
     2. Brand Mark (Shared with assets/favicon.svg for 1:1 isometric cube)
     ========================================================================= */

  function mountBrandIcons() {
    document.querySelectorAll('.brand-cube-icon').forEach((el) => {
      el.innerHTML = '<img src="assets/favicon.svg" alt="" draggable="false">';
    });
  }

  /* =========================================================================
     3. Authentic Minecraft Item Textures (Bottom-Right Corner Spray Fountain)
     ========================================================================= */

  // Spray eruption nozzle at the bottom-right corner of .collage-layer (%)
  const BURST_ORIGIN_X = 104;
  const BURST_ORIGIN_Y = 108;

  /*
   * 3 distinct optical depth planes (far / mid / near) fanning upward & leftward
   * from the bottom-right corner like a kinetic fountain spraying past the Grass Block:
   *  - Far  (depth 0.30..0.42): smaller, softer, slow parallax
   *  - Mid  (depth 0.92..1.16): balanced midground spray
   *  - Near (depth 2.05..2.45): oversized foreground pieces with deep shadow & dramatic parallax
   */
  const COLLAGE_LAYOUT = [
    // High-angle stream (shooting UP & slightly left along right edge -> top-right)
    { file: 'emerald.png',         x: 88, y: 78, size: 52,  rot: -10, depth: 0.36, plane: 'far',  dur: 8.2, delay: -1.7 },
    { file: 'compass.png',         x: 84, y: 60, size: 78,  rot: -14, depth: 0.96, plane: 'mid',  dur: 6.9, delay: -0.4 },
    { file: 'ender_eye.png',       x: 83, y: 36, size: 112, rot: -16, depth: 2.30, plane: 'near', dur: 5.9, delay: -0.8 },
    { file: 'apple.png',           x: 78, y: 16, size: 76,  rot: -18, depth: 0.92, plane: 'mid',  dur: 6.3, delay: -2.9 },
    { file: 'enchanted_book.png',  x: 68, y: -2, size: 122, rot: -20, depth: 2.10, plane: 'near', dur: 6.4, delay: -3.2 },

    // Main diagonal fountain (shooting UP-LEFT from bottom-right past Grass Block -> top-left)
    { file: 'diamond.png',         x: 89, y: 88, size: 108, rot: -28, depth: 2.05, plane: 'near', dur: 5.8, delay: -2.6 },
    { file: 'nether_star.png',     x: 68, y: 68, size: 52,  rot: -24, depth: 0.32, plane: 'far',  dur: 8.4, delay: -0.9 },
    { file: 'redstone.png',        x: 62, y: 26, size: 48,  rot: -26, depth: 0.30, plane: 'far',  dur: 8.8, delay: -2.7 },
    { file: 'amethyst_shard.png',  x: 48, y: 6,  size: 84,  rot: -22, depth: 1.08, plane: 'mid',  dur: 7.3, delay: -0.6 },
    { file: 'ender_pearl.png',     x: 33, y: 27, size: 48,  rot: -32, depth: 0.34, plane: 'far',  dur: 8.6, delay: -1.4 },
    { file: 'lava_bucket.png',     x: 20, y: 14, size: 86,  rot: -28, depth: 0.98, plane: 'mid',  dur: 6.7, delay: -2.4 },
    { file: 'diamond_sword.png',   x: 3,  y: 1,  size: 136, rot: -34, depth: 2.35, plane: 'near', dur: 6.0, delay: -1.1 },

    // Low-angle fan (sweeping LEFT & slightly up across bottom)
    { file: 'golden_apple.png',    x: 67, y: 82, size: 86,  rot: -22, depth: 1.15, plane: 'mid',  dur: 6.5, delay: -1.9 },
    { file: 'gold_ingot.png',      x: 42, y: 82, size: 52,  rot: -38, depth: 0.40, plane: 'far',  dur: 8.1, delay: -1.8 },
    { file: 'torch.png',           x: 19, y: 56, size: 88,  rot: -52, depth: 1.04, plane: 'mid',  dur: 6.6, delay: -3.8 },
    { file: 'diamond_pickaxe.png', x: 11, y: 76, size: 140, rot: -30, depth: 2.45, plane: 'near', dur: 6.1, delay: -2.1 },
  ];

  const MOBILE_COLLAGE_LAYOUT = [
    { file: 'diamond.png',         x: 84, y: 84, size: 56, rot: -26, depth: 1.45, plane: 'near', dur: 6.0, delay: -2.6 },
    { file: 'emerald.png',         x: 82, y: 66, size: 36, rot: -12, depth: 0.38, plane: 'far',  dur: 8.0, delay: -1.7 },
    { file: 'ender_eye.png',       x: 82, y: 38, size: 58, rot: -16, depth: 1.50, plane: 'near', dur: 6.1, delay: -0.8 },
    { file: 'enchanted_book.png',  x: 72, y: 4,  size: 62, rot: -18, depth: 1.55, plane: 'near', dur: 6.5, delay: -3.2 },
    { file: 'nether_star.png',     x: 66, y: 24, size: 34, rot: -22, depth: 0.34, plane: 'far',  dur: 8.2, delay: -0.9 },
    { file: 'lava_bucket.png',     x: 20, y: 6,  size: 50, rot: -26, depth: 0.92, plane: 'mid',  dur: 6.8, delay: -2.4 },
    { file: 'diamond_sword.png',   x: 4,  y: 3,  size: 68, rot: -32, depth: 1.60, plane: 'near', dur: 6.3, delay: -1.1 },
    { file: 'torch.png',           x: 6,  y: 44, size: 56, rot: -48, depth: 0.96, plane: 'mid',  dur: 6.5, delay: -3.8 },
    { file: 'golden_apple.png',    x: 66, y: 78, size: 50, rot: -20, depth: 1.00, plane: 'mid',  dur: 6.6, delay: -1.9 },
    { file: 'diamond_pickaxe.png', x: 8,  y: 74, size: 70, rot: -28, depth: 1.65, plane: 'near', dur: 6.2, delay: -2.1 },
  ];

  /* =========================================================================
     4. Authentic 16x16 Minecraft Block Texture Generator (5 Transforming Blocks)
     ========================================================================= */

  const FACE_KEYS = ['top', 'bottom', 'front', 'back', 'right', 'left'];

  const BLOCK_META = [
    {
      id: 'grass',
      name: '草方块',
      aura: [93, 166, 54],
      rail: '#5BA133',
      motes: ['#69B337', '#8CD253', '#866043', '#4F8F29'],
    },
    {
      id: 'diamond_ore',
      name: '钻石矿石',
      aura: [56, 212, 198],
      rail: '#24B8AC',
      motes: ['#42E6D6', '#8CF7EB', '#8A9199', '#1EA098'],
    },
    {
      id: 'redstone',
      name: '红石块',
      aura: [224, 44, 34],
      rail: '#D92B22',
      motes: ['#F23B2E', '#FF786B', '#B01610', '#FF5244'],
    },
    {
      id: 'crafting_table',
      name: '工作台',
      aura: [196, 144, 78],
      rail: '#B88346',
      motes: ['#C6975E', '#8F6132', '#DFB682', '#6B4624'],
    },
    {
      id: 'crying_obsidian',
      name: '哭泣的黑曜石',
      aura: [152, 74, 242],
      rail: '#8B3CEB',
      motes: ['#A855F7', '#D946EF', '#F0ABFC', '#4C2A78'],
    },
  ];

  function createEmptyFace() {
    return new Uint8ClampedArray(16 * 16 * 4);
  }

  function setPx(buf, x, y, rgb) {
    if (x < 0 || x >= 16 || y < 0 || y >= 16) return;
    const i = (y * 16 + x) * 4;
    buf[i] = rgb[0];
    buf[i + 1] = rgb[1];
    buf[i + 2] = rgb[2];
    buf[i + 3] = 255;
  }

  function fillDirt(buf, seed) {
    const dirt = ['#866043', '#966C4A', '#79553A', '#6C4B32', '#9C7352', '#825B3E'].map(hexToRgb);
    const pebble = ['#989289', '#7A756E'].map(hexToRgb);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = hash2d(x, y, seed);
        if (r > 0.945) {
          setPx(buf, x, y, pebble[r > 0.975 ? 0 : 1]);
        } else {
          const idx = Math.floor(hash2d(x, y, seed + 17) * dirt.length);
          setPx(buf, x, y, dirt[idx]);
        }
      }
    }
  }

  function buildGrassBlock() {
    const grassTopColors = ['#63AC31', '#70BC3B', '#589D2A', '#7DC746', '#4F8F25', '#68B236', '#86CF4F'].map(hexToRgb);
    const grassSideColors = ['#65AF33', '#73BF3D', '#589E2A', '#7FCA48', '#4F9025'].map(hexToRgb);
    const grassTipColor = hexToRgb('#478321');
    const grassShadowDirt = hexToRgb('#5A3E28');

    const top = createEmptyFace();
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const cluster = hash2d(x >> 1, y >> 1, 11);
        const fine = hash2d(x, y, 23);
        const idx = Math.floor((cluster * 0.45 + fine * 0.55) * grassTopColors.length);
        setPx(top, x, y, grassTopColors[clamp(idx, 0, grassTopColors.length - 1)]);
      }
    }

    const bottom = createEmptyFace();
    fillDirt(bottom, 31);

    const sideOverhangs = [
      [3, 4, 3, 5, 4, 3, 4, 6, 4, 3, 5, 4, 3, 5, 4, 3],
      [4, 3, 5, 4, 3, 4, 5, 3, 4, 6, 4, 3, 4, 3, 5, 4],
      [3, 5, 4, 3, 4, 6, 3, 4, 5, 3, 4, 5, 3, 4, 3, 5],
      [4, 3, 4, 5, 3, 4, 3, 5, 4, 4, 6, 3, 5, 4, 3, 4],
    ];

    const sides = sideOverhangs.map((overhang, sIdx) => {
      const buf = createEmptyFace();
      fillDirt(buf, 41 + sIdx * 13);
      for (let x = 0; x < 16; x++) {
        const h = overhang[x];
        for (let y = 0; y < h; y++) {
          if (y === h - 1 && hash2d(x, y, 90 + sIdx) > 0.35) {
            setPx(buf, x, y, grassTipColor);
          } else {
            const idx = Math.floor(hash2d(x, y, 100 + sIdx * 7) * grassSideColors.length);
            setPx(buf, x, y, grassSideColors[idx]);
          }
        }
        // Subtle shadow directly underneath overhanging grass lip
        if (h < 16) {
          setPx(buf, x, h, grassShadowDirt);
        }
      }
      return buf;
    });

    return {
      top,
      bottom,
      front: sides[0],
      right: sides[1],
      back: sides[2],
      left: sides[3],
    };
  }

  function buildDiamondOreBlock() {
    const stone = ['#7C7C7C', '#868686', '#727272', '#909090', '#696969', '#818181'].map(hexToRgb);
    const rim = hexToRgb('#50595C');
    const deepTeal = hexToRgb('#1C9C95');
    const cyan = hexToRgb('#3EE0D1');
    const bright = hexToRgb('#7BF6EA');
    const glint = hexToRgb('#D6FFFA');

    // Classic Minecraft diamond ore cluster shapes (x, y, type: 1=deep, 2=cyan, 3=bright, 4=glint)
    const baseVeins = [
      // Upper-left cluster
      [2, 2, 1], [3, 2, 3], [4, 2, 2], [2, 3, 2], [3, 3, 4], [4, 3, 1], [3, 4, 2],
      // Upper-right cluster
      [10, 2, 2], [11, 2, 3], [12, 2, 1], [10, 3, 4], [11, 3, 2], [12, 3, 2],
      // Center cluster
      [6, 6, 1], [7, 6, 3], [8, 6, 2], [6, 7, 2], [7, 7, 4], [8, 7, 3], [9, 7, 1], [7, 8, 2], [8, 8, 1],
      // Lower-left cluster
      [2, 10, 2], [3, 10, 4], [4, 10, 2], [3, 11, 3], [4, 11, 1], [2, 11, 1],
      // Lower-right cluster
      [11, 10, 1], [12, 10, 3], [13, 10, 2], [11, 11, 4], [12, 11, 2], [13, 11, 1], [12, 12, 2],
      // Bottom accent
      [6, 13, 2], [7, 13, 3], [8, 13, 1],
    ];

    const makeFace = (seed, rot) => {
      const buf = createEmptyFace();
      // Subtle horizontal Minecraft stone strata
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const strata = hash2d(x >> 1, y, seed);
          const grain = hash2d(x, y, seed + 29);
          const idx = Math.floor((strata * 0.6 + grain * 0.4) * stone.length);
          setPx(buf, x, y, stone[clamp(idx, 0, stone.length - 1)]);
        }
      }

      const transform = (x, y) => {
        if (rot === 1) return [15 - y, x];
        if (rot === 2) return [15 - x, 15 - y];
        if (rot === 3) return [y, 15 - x];
        return [x, y];
      };

      // Subtle stone recess below each diamond pixel
      for (const [vx, vy] of baseVeins) {
        const [x, y] = transform(vx, vy);
        setPx(buf, x, Math.min(15, y + 1), rim);
      }

      const mapColor = { 1: deepTeal, 2: cyan, 3: bright, 4: glint };
      for (const [vx, vy, t] of baseVeins) {
        const [x, y] = transform(vx, vy);
        setPx(buf, x, y, mapColor[t]);
      }

      return buf;
    };

    return {
      top: makeFace(201, 0),
      bottom: makeFace(207, 2),
      front: makeFace(213, 0),
      right: makeFace(219, 1),
      back: makeFace(227, 2),
      left: makeFace(233, 3),
    };
  }

  function buildRedstoneBlock() {
    const darkest = hexToRgb('#6E0A07');
    const frameDark = hexToRgb('#8E110C');
    const deep = hexToRgb('#B41811');
    const mid = hexToRgb('#D62319');
    const bright = hexToRgb('#F0392D');
    const hot = hexToRgb('#FF6859');
    const spark = hexToRgb('#FFA794');

    const makeFace = (seed) => {
      const buf = createEmptyFace();
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const edge = x === 0 || x === 15 || y === 0 || y === 15;
          const innerEdge = x === 1 || x === 14 || y === 1 || y === 14;

          if (edge) {
            const topBevel = y === 0 || x === 0;
            setPx(buf, x, y, topBevel ? frameDark : darkest);
            continue;
          }
          if (innerEdge) {
            const lit = y === 1 || x === 1;
            setPx(buf, x, y, lit ? bright : deep);
            continue;
          }

          // Crystalline fractured blocks inside
          const cellX = Math.floor((x - 2) / 3);
          const cellY = Math.floor((y - 2) / 3);
          const isCrack =
            ((x === 5 || x === 10) && y > 2 && y < 13 && hash2d(x, y, seed + 3) > 0.25) ||
            ((y === 5 || y === 10) && x > 2 && x < 13 && hash2d(x, y, seed + 7) > 0.25);

          if (isCrack) {
            setPx(buf, x, y, frameDark);
            continue;
          }

          const cellVal = hash2d(cellX, cellY, seed + 19);
          const local = hash2d(x, y, seed + 41);
          const v = cellVal * 0.55 + local * 0.45;
          if (v > 0.88) setPx(buf, x, y, spark);
          else if (v > 0.7) setPx(buf, x, y, hot);
          else if (v > 0.48) setPx(buf, x, y, bright);
          else if (v > 0.25) setPx(buf, x, y, mid);
          else setPx(buf, x, y, deep);
        }
      }
      return buf;
    };

    return {
      top: makeFace(301),
      bottom: makeFace(311),
      front: makeFace(321),
      right: makeFace(331),
      back: makeFace(341),
      left: makeFace(351),
    };
  }

  function fillOakPlanks(buf, seed) {
    const planks = ['#C5985E', '#BA8B51', '#CE9F66', '#AE7F46', '#B6874D'].map(hexToRgb);
    const groove = hexToRgb('#78522B');
    const joints = [4, 11, 2, 9];
    for (let y = 0; y < 16; y++) {
      const band = Math.floor(y / 4);
      const isRowSeam = y % 4 === 3;
      for (let x = 0; x < 16; x++) {
        if (isRowSeam || x === joints[band]) {
          setPx(buf, x, y, groove);
        } else {
          const grain = hash2d(x >> 1, y, seed + band * 7);
          const idx = Math.floor(grain * planks.length);
          setPx(buf, x, y, planks[clamp(idx, 0, planks.length - 1)]);
        }
      }
    }
  }

  function buildCraftingTableBlock() {
    const darkFrame = hexToRgb('#5A391D');
    const midFrame = hexToRgb('#734B28');
    const gridLine = hexToRgb('#4B2F17');
    const cellLight = hexToRgb('#D1A66E');
    const cellMid = hexToRgb('#C3955C');
    const cellWarm = hexToRgb('#B8884E');
    const steelLight = hexToRgb('#D2D8DF');
    const steelMid = hexToRgb('#99A2AC');
    const steelDark = hexToRgb('#565E68');
    const handleDark = hexToRgb('#4D2E15');
    const handleWood = hexToRgb('#7D4F28');

    // Top face: Classic dark-framed 3x3 crafting grid
    const top = createEmptyFace();
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (x === 0 || x === 15 || y === 0 || y === 15) {
          setPx(top, x, y, darkFrame);
        } else if (x === 1 || x === 14 || y === 1 || y === 14) {
          setPx(top, x, y, midFrame);
        } else if (x === 5 || x === 10 || y === 5 || y === 10) {
          setPx(top, x, y, gridLine);
        } else {
          const r = hash2d(x, y, 401);
          setPx(top, x, y, r > 0.65 ? cellLight : r > 0.3 ? cellMid : cellWarm);
        }
      }
    }

    const bottom = createEmptyFace();
    fillOakPlanks(bottom, 419);

    // Helper for side planks + dark top apron + corner posts
    const makeBaseSide = (seed) => {
      const buf = createEmptyFace();
      fillOakPlanks(buf, seed);
      for (let x = 0; x < 16; x++) {
        setPx(buf, x, 0, darkFrame);
        setPx(buf, x, 1, midFrame);
        setPx(buf, x, 2, darkFrame);
      }
      for (let y = 0; y < 16; y++) {
        setPx(buf, 0, y, darkFrame);
        setPx(buf, 15, y, darkFrame);
      }
      return buf;
    };

    // Front & Back: Saw (left) + Hammer (right)
    const makeToolsFront = (seed) => {
      const buf = makeBaseSide(seed);
      // Saw handle (x=3..5, y=4..6)
      for (let y = 4; y <= 6; y++) {
        for (let x = 3; x <= 5; x++) {
          setPx(buf, x, y, y === 5 && x === 4 ? cellMid : handleDark);
        }
      }
      // Saw steel blade (x=3..6, y=7..12)
      for (let y = 7; y <= 12; y++) {
        setPx(buf, 3, y, steelDark);
        setPx(buf, 4, y, y % 2 === 0 ? steelLight : steelMid);
        setPx(buf, 5, y, steelMid);
        if (y % 2 === 1) setPx(buf, 6, y, steelDark);
      }

      // Hammer head (x=9..13, y=4..6)
      for (let x = 9; x <= 13; x++) {
        setPx(buf, x, 4, steelDark);
        setPx(buf, x, 5, x === 10 || x === 11 ? steelLight : steelMid);
        setPx(buf, x, 6, steelDark);
      }
      // Hammer handle (x=11, y=7..13)
      for (let y = 7; y <= 13; y++) {
        setPx(buf, 10, y, handleDark);
        setPx(buf, 11, y, handleWood);
      }
      return buf;
    };

    // Left & Right: Pliers / Tongs + Carpenter Square
    const makeToolsSide = (seed) => {
      const buf = makeBaseSide(seed);
      // Pliers (x=3..6, y=4..12)
      setPx(buf, 4, 4, steelDark); setPx(buf, 5, 4, steelLight);
      setPx(buf, 3, 5, steelMid); setPx(buf, 6, 5, steelMid);
      setPx(buf, 4, 6, steelLight); setPx(buf, 5, 6, steelDark);
      setPx(buf, 4, 7, steelDark); setPx(buf, 5, 7, steelMid);
      for (let y = 8; y <= 12; y++) {
        setPx(buf, 3, y, handleDark);
        setPx(buf, 6, y, handleDark);
      }
      // Carpenter L-Square (x=9..13, y=4..12)
      for (let x = 9; x <= 13; x++) {
        setPx(buf, x, 4, steelDark);
        setPx(buf, x, 5, steelLight);
      }
      for (let y = 6; y <= 12; y++) {
        setPx(buf, 12, y, y % 2 === 0 ? steelLight : steelMid);
        setPx(buf, 13, y, steelDark);
      }
      return buf;
    };

    return {
      top,
      bottom,
      front: makeToolsFront(431),
      back: makeToolsFront(443),
      right: makeToolsSide(457),
      left: makeToolsSide(467),
    };
  }

  function buildCryingObsidianBlock() {
    const obs = ['#120C1E', '#19112B', '#23173B', '#0D0816', '#2D1E4D', '#160E24'].map(hexToRgb);
    const vDeep = hexToRgb('#6D28D9');
    const vMid = hexToRgb('#9333EA');
    const vBright = hexToRgb('#C084FC');
    const vNeon = hexToRgb('#E879F9');
    const vCore = hexToRgb('#FAF5FF');

    const veinCoords = [
      // Diagonal glowing fracture top-left -> center
      [2, 2, 1], [3, 2, 2], [3, 3, 4], [4, 3, 3], [4, 4, 2], [5, 4, 1],
      // Center radiant cluster
      [7, 5, 2], [8, 5, 3], [7, 6, 4], [8, 6, 5], [9, 6, 3], [8, 7, 4], [9, 7, 2], [7, 7, 2],
      // Right crying drip
      [12, 3, 2], [13, 3, 3], [12, 4, 4], [12, 5, 3], [12, 6, 2], [13, 4, 1],
      // Lower-left glowing seam
      [2, 9, 1], [3, 9, 3], [4, 9, 4], [3, 10, 5], [4, 10, 3], [3, 11, 2], [3, 12, 1], [5, 10, 2],
      // Lower-right crystal cluster
      [10, 11, 2], [11, 11, 4], [12, 11, 3], [11, 12, 5], [12, 12, 2], [13, 12, 1], [11, 13, 2],
    ];

    const vColors = { 1: vDeep, 2: vMid, 3: vBright, 4: vNeon, 5: vCore };

    const makeFace = (seed, rot) => {
      const buf = createEmptyFace();
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const blockCluster = hash2d(x >> 1, y >> 1, seed);
          const fine = hash2d(x, y, seed + 17);
          const idx = Math.floor((blockCluster * 0.55 + fine * 0.45) * obs.length);
          setPx(buf, x, y, obs[clamp(idx, 0, obs.length - 1)]);
        }
      }

      const transform = (x, y) => {
        if (rot === 1) return [15 - y, x];
        if (rot === 2) return [15 - x, 15 - y];
        if (rot === 3) return [y, 15 - x];
        return [x, y];
      };

      for (const [vx, vy, level] of veinCoords) {
        const [x, y] = transform(vx, vy);
        setPx(buf, x, y, vColors[level]);
      }

      return buf;
    };

    return {
      top: makeFace(501, 0),
      bottom: makeFace(509, 2),
      front: makeFace(521, 0),
      right: makeFace(541, 1),
      back: makeFace(557, 2),
      left: makeFace(569, 3),
    };
  }

  /* Precompute pixel-wave morph thresholds for each of the 6 faces */
  const FACE_WAVE_THRESHOLDS = {};
  FACE_KEYS.forEach((key, fIdx) => {
    const arr = new Float32Array(256);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const diag = (x + y) / 30;
        const jitter = hash2d(x, y, 701 + fIdx * 19);
        arr[y * 16 + x] = diag * 0.62 + jitter * 0.38;
      }
    }
    FACE_WAVE_THRESHOLDS[key] = arr;
  });

  /* =========================================================================
     5. Real-Time 3D Studio Lighting Math (Analytical Face Normals)
     ========================================================================= */

  const FACE_NORMALS = {
    top:    [0, -1, 0], // CSS +Y points down, so visual top normal is (0, -1, 0)
    bottom: [0, 1, 0],
    front:  [0, 0, 1],
    back:   [0, 0, -1],
    right:  [1, 0, 0],
    left:   [-1, 0, 0],
  };

  // Fixed studio key light from upper-front-left (remember CSS Y+ is down, so light above has Y < 0)
  const LIGHT_RAW = [-0.36, -0.82, 0.44];
  const LIGHT_LEN = Math.hypot(LIGHT_RAW[0], LIGHT_RAW[1], LIGHT_RAW[2]);
  const LIGHT_DIR = LIGHT_RAW.map((v) => v / LIGHT_LEN);

  function rotateNormal(n, rxDeg, ryDeg, rzDeg) {
    const rx = (rxDeg * Math.PI) / 180;
    const ry = (ryDeg * Math.PI) / 180;
    const rz = (rzDeg * Math.PI) / 180;

    let [x, y, z] = n;

    // Apply in CSS transform order: rotateX(rx) rotateY(ry) rotateZ(rz) (right-to-left on column vector: Rz -> Ry -> Rx)
    const cz = Math.cos(rz), sz = Math.sin(rz);
    let x1 = x * cz - y * sz;
    let y1 = x * sz + y * cz;
    let z1 = z;

    const cy = Math.cos(ry), sy = Math.sin(ry);
    let x2 = x1 * cy + z1 * sy;
    let y2 = y1;
    let z2 = -x1 * sy + z1 * cy;

    const cx = Math.cos(rx), sx = Math.sin(rx);
    let x3 = x2;
    let y3 = y2 * cx - z2 * sx;
    let z3 = y2 * sx + z2 * cx;

    return [x3, y3, z3];
  }

  /* =========================================================================
     6. Main Interactive Engine
     ========================================================================= */

  function init() {
    mountBrandIcons();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const headerEl = document.getElementById('siteHeader');
    const chapterRailEl = document.getElementById('chapterRail');
    const collageLayer = document.getElementById('collageLayer');
    const blockRig = document.getElementById('blockRig');
    const blockAura = document.getElementById('blockAura');
    const blockShadow = document.getElementById('blockShadow');
    const blockParticles = document.getElementById('blockParticles');
    const cubeWrapper = document.getElementById('cubeWrapper');
    const cubeEl = document.getElementById('cube3d');
    const railDots = Array.from(document.querySelectorAll('.rail-dot'));
    const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
    const slots = Array.from(document.querySelectorAll('.stage-slot'));
    const chapters = Array.from(document.querySelectorAll('[data-chapter]'));

    // Prepare 5 Minecraft block texture sets
    const blocks = [
      buildGrassBlock(),
      buildDiamondOreBlock(),
      buildRedstoneBlock(),
      buildCraftingTableBlock(),
      buildCryingObsidianBlock(),
    ];

    // Grab face canvases & shading overlays
    const faceNodes = {};
    FACE_KEYS.forEach((key) => {
      const faceEl = cubeEl.querySelector(`.cube-face[data-face="${key}"]`);
      const canvas = faceEl.querySelector('canvas');
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.imageSmoothingEnabled = false;
      const shadeEl = faceEl.querySelector('.face-shade');
      faceNodes[key] = { canvas, ctx, shadeEl };
    });

    // Build Hero Minecraft Collage DOM
    let collageNodes = [];
    let isMobileMode = window.innerWidth <= 860;

    function buildCollage() {
      collageLayer.innerHTML = '';
      collageNodes = [];
      const layout = isMobileMode ? MOBILE_COLLAGE_LAYOUT : COLLAGE_LAYOUT;

      const planeShadow = {
        far:  'drop-shadow(0 6px 10px rgba(15, 17, 20, 0.05))',
        mid:  'drop-shadow(0 14px 22px rgba(15, 17, 20, 0.10))',
        near: 'drop-shadow(0 24px 36px rgba(15, 17, 20, 0.16))',
      };
      const planeZ = { far: 1, mid: 2, near: 3 };

      layout.forEach((cfg, idx) => {
        const wrap = document.createElement('div');
        wrap.className = `collage-item plane-${cfg.plane}`;
        wrap.style.left = `${cfg.x}%`;
        wrap.style.top = `${cfg.y}%`;
        wrap.style.width = `${cfg.size}px`;
        wrap.style.height = `${cfg.size}px`;
        wrap.style.zIndex = String(planeZ[cfg.plane] || 2);

        const inner = document.createElement('div');
        inner.className = 'collage-item-inner';
        inner.style.setProperty('--base-rot', `${cfg.rot}deg`);
        inner.style.setProperty('--float-dur', `${cfg.dur}s`);
        inner.style.setProperty('--float-delay', `${cfg.delay}s`);
        inner.style.setProperty('--item-shadow', planeShadow[cfg.plane] || planeShadow.mid);

        const img = document.createElement('img');
        img.src = `assets/items/${cfg.file}`;
        img.alt = '';
        img.decoding = 'async';
        img.draggable = false;

        inner.appendChild(img);
        wrap.appendChild(inner);
        collageLayer.appendChild(wrap);

        // Precompute exact vector from bottom-right corner nozzle to this item's resting spot
        const dxPct = cfg.x - BURST_ORIGIN_X;
        const dyPct = cfg.y - BURST_ORIGIN_Y;
        const rLen = Math.hypot(dxPct, dyPct) || 1;
        const distNorm = clamp(rLen / 148, 0, 1);

        collageNodes.push({
          el: wrap,
          cfg,
          dxPct,
          dyPct,
          rayX: dxPct / rLen,
          rayY: dyPct / rLen,
          // Per-item spring state for tactile mouse brush-aside physics
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          rotOff: 0,
          rotVel: 0,
          // Fountain stagger: items shoot out sequentially from the bottom-right nozzle
          enterDelay: 0.03 + distNorm * 0.16,
          enterDuration: 0.78 + distNorm * 0.28,
        });
      });
    }

    buildCollage();

    // Build subtle orbiting ambient voxel motes around the active block
    const MOTE_SPECS = [
      { angle: 0.4,  radius: 138, speed: 0.34, size: 6, yAmp: 14, phase: 0.2 },
      { angle: 1.7,  radius: 156, speed: -0.26, size: 5, yAmp: 18, phase: 1.5 },
      { angle: 2.9,  radius: 132, speed: 0.29, size: 7, yAmp: 12, phase: 2.8 },
      { angle: 4.1,  radius: 162, speed: -0.31, size: 4, yAmp: 16, phase: 4.0 },
      { angle: 5.3,  radius: 144, speed: 0.24, size: 6, yAmp: 15, phase: 5.1 },
    ];

    const moteEls = MOTE_SPECS.map((spec) => {
      const el = document.createElement('div');
      el.className = 'voxel-mote';
      el.style.width = `${spec.size}px`;
      el.style.height = `${spec.size}px`;
      blockParticles.appendChild(el);
      return { el, spec };
    });

    // Click burst particle pool
    const burstParticles = [];
    function spawnClickBurst(blockIdx) {
      const colors = BLOCK_META[clamp(Math.round(blockIdx), 0, BLOCK_META.length - 1)].motes;
      for (let i = 0; i < 12; i++) {
        const el = document.createElement('div');
        el.className = 'voxel-mote';
        const size = 5 + Math.floor(Math.random() * 5);
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.background = colors[i % colors.length];
        blockParticles.appendChild(el);

        const ang = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.4;
        const spd = 110 + Math.random() * 110;
        burstParticles.push({
          el,
          x: 0,
          y: 0,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          life: 1,
        });
      }
    }

    // Measure slot anchor geometry in document coordinates
    let slotMetrics = [];
    let heroHeight = 760;

    function measureSlots() {
      const sy = window.scrollY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const nextMobile = vw <= 860;
      if (nextMobile !== isMobileMode) {
        isMobileMode = nextMobile;
        buildCollage();
      }

      const heroEl = document.getElementById('top');
      heroHeight = heroEl ? heroEl.offsetHeight : vh;

      slotMetrics = slots.map((slot, idx) => {
        const rect = slot.getBoundingClientRect();
        const docX = rect.left + rect.width * 0.5;
        const docY = rect.top + sy + rect.height * 0.5;

        // Responsive cube sizing: biggest iconic hero block on desktop, balanced sculpture on chapters
        let size;
        if (isMobileMode) {
          size = idx === 0 ? 150 : 140;
        } else {
          const base = clamp(vw * 0.148, 184, 228);
          size = idx === 0 ? base * 1.06 : base * 0.96;
        }

        // Visual vertical center below the fixed 76px header
        const opticalCenterY = isMobileMode ? vh * 0.44 : 76 + (vh - 76) * 0.5;
        const anchorScroll = idx === 0 ? 0 : Math.max(0, docY - opticalCenterY);
        const restViewY = idx === 0 ? docY : opticalCenterY;

        return { docX, docY, size, anchorScroll, restViewY };
      });
    }

    measureSlots();

    // Render pixel-wave morphed block textures onto all 6 faces
    let lastRenderedMorph = -999;

    function renderCubeFaces(morphPos) {
      if (Math.abs(morphPos - lastRenderedMorph) < 0.002) return;
      lastRenderedMorph = morphPos;

      const clamped = clamp(morphPos, 0, blocks.length - 1);
      const fromIdx = Math.floor(clamped);
      const toIdx = Math.min(blocks.length - 1, fromIdx + 1);
      const rawT = clamped - fromIdx;

      // Keep pure crisp block textures while reading a section, morph swiftly and smoothly mid-glide
      const morphT = smoothstep((rawT - 0.14) / 0.72);

      const blockA = blocks[fromIdx];
      const blockB = blocks[toIdx];

      FACE_KEYS.forEach((key) => {
        const { ctx } = faceNodes[key];
        const bufA = blockA[key];
        const bufB = blockB[key];
        const thresholds = FACE_WAVE_THRESHOLDS[key];

        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const pIdx = y * 16 + x;
            const i = pIdx * 4;
            let r, g, b;

            if (morphT <= 0.001 || fromIdx === toIdx) {
              r = bufA[i];
              g = bufA[i + 1];
              b = bufA[i + 2];
            } else if (morphT >= 0.999) {
              r = bufB[i];
              g = bufB[i + 1];
              b = bufB[i + 2];
            } else {
              const w = thresholds[pIdx];
              const band = 0.14;
              if (morphT <= w - band) {
                r = bufA[i];
                g = bufA[i + 1];
                b = bufA[i + 2];
              } else if (morphT >= w + band) {
                r = bufB[i];
                g = bufB[i + 1];
                b = bufB[i + 2];
              } else {
                const local = (morphT - (w - band)) / (band * 2);
                const shimmer = Math.sin(local * Math.PI) * 28;
                r = clamp(Math.round(lerp(bufA[i], bufB[i], local) + shimmer), 0, 255);
                g = clamp(Math.round(lerp(bufA[i + 1], bufB[i + 1], local) + shimmer), 0, 255);
                b = clamp(Math.round(lerp(bufA[i + 2], bufB[i + 2], local) + shimmer), 0, 255);
              }
            }

            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.fillRect(x * 16, y * 16, 16, 16);
          }
        }
      });
    }

    // Apply real-time studio directional lighting to each face overlay
    function updateFaceLighting(rx, ry, rz) {
      FACE_KEYS.forEach((key) => {
        const rotated = rotateNormal(FACE_NORMALS[key], rx, ry, rz);
        const dot = rotated[0] * LIGHT_DIR[0] + rotated[1] * LIGHT_DIR[1] + rotated[2] * LIGHT_DIR[2];
        const shadeEl = faceNodes[key].shadeEl;

        if (dot >= 0.42) {
          const lift = clamp((dot - 0.42) * 0.14, 0, 0.08);
          shadeEl.style.background = `rgba(255, 255, 255, ${lift.toFixed(3)})`;
        } else {
          const shadow = clamp((0.42 - dot) * 0.34, 0, 0.36);
          shadeEl.style.background = `rgba(10, 14, 22, ${shadow.toFixed(3)})`;
        }
      });
    }

    /* Interactive pointer tilt, brush-aside cursor velocity, click hop, and gentle drag-to-inspect */
    const pointer = {
      nx: 0,
      ny: 0,
      sx: 0,
      sy: 0,
      clientX: -9999,
      clientY: -9999,
      vx: 0,
      vy: 0,
      active: false,
      lastMoveTime: 0,
    };
    const drag = { active: false, startX: 0, startY: 0, moved: false, rotX: 0, rotY: 0, targetX: 0, targetY: 0 };
    const hop = { spin: 0, spinTarget: 0, boost: 0, boostVel: 0 };
    const startTimeSec = performance.now() * 0.001;

    window.addEventListener('pointermove', (e) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const now = performance.now();

      if (pointer.active && pointer.lastMoveTime > 0) {
        const dtMove = Math.max(0.008, (now - pointer.lastMoveTime) / 1000);
        const rawVx = (e.clientX - pointer.clientX) / dtMove;
        const rawVy = (e.clientY - pointer.clientY) / dtMove;
        pointer.vx = lerp(pointer.vx, clamp(rawVx, -1800, 1800), 0.5);
        pointer.vy = lerp(pointer.vy, clamp(rawVy, -1800, 1800), 0.5);
      }

      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
      pointer.active = true;
      pointer.lastMoveTime = now;

      pointer.nx = (e.clientX / vw - 0.5) * 2;
      pointer.ny = (e.clientY / vh - 0.5) * 2;

      if (drag.active) {
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        if (Math.hypot(dx, dy) > 5) drag.moved = true;
        drag.targetY = clamp(dx * 0.45, -140, 140);
        drag.targetX = clamp(-dy * 0.35, -75, 75);
      }
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
      pointer.active = false;
      pointer.clientX = -9999;
      pointer.clientY = -9999;
      pointer.vx = 0;
      pointer.vy = 0;
    }, { passive: true });

    cubeWrapper.addEventListener('pointerdown', (e) => {
      drag.active = true;
      drag.moved = false;
      drag.startX = e.clientX;
      drag.startY = e.clientY;
      cubeWrapper.setPointerCapture(e.pointerId);
    });

    const endDrag = () => {
      if (!drag.active) return;
      const wasClick = !drag.moved;
      drag.active = false;
      drag.targetX = 0;
      drag.targetY = 0;
      if (wasClick) {
        hop.spinTarget += 360;
        hop.boostVel = 420;
        spawnClickBurst(state.morph);
      }
    };

    cubeWrapper.addEventListener('pointerup', endDrag);
    cubeWrapper.addEventListener('pointercancel', endDrag);

    /* Reveal chapters smoothly with IntersectionObserver */
    const revealEls = document.querySelectorAll('.chapter-copy');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.16, rootMargin: '0px 0px -60px 0px' }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    /* Chapter rail click navigation */
    railDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const target = document.querySelector(dot.dataset.target);
        if (target) {
          target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });

    /* Copy quickstart command */
    const copyBtn = document.getElementById('copyCmdBtn');
    if (copyBtn) {
      const cmdText = [
        'git clone https://github.com/TheSatchel/rsagi-harness-starter.git',
        'cd rsagi-harness-starter',
        'python3 sdk/examples/demo.py',
      ].join('\n');

      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(cmdText);
        } catch {
          const ta = document.createElement('textarea');
          ta.value = cmdText;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        copyBtn.textContent = '已复制';
        copyBtn.classList.add('is-copied');
        clearTimeout(copyBtn._timer);
        copyBtn._timer = setTimeout(() => {
          copyBtn.textContent = '复制';
          copyBtn.classList.remove('is-copied');
        }, 1800);
      });
    }

    /* Compute target transform for any scrollY */
    function computeScrollTarget(sy) {
      if (!slotMetrics.length) {
        return { x: window.innerWidth * 0.68, y: window.innerHeight * 0.5, size: 204, progress: 0 };
      }

      // On single-column mobile layouts, ride cleanly inside each chapter's reserved slot above its copy
      // and swoop smoothly into the next slot during the scroll band between chapters (zero text overlap!).
      if (isMobileMode) {
        const vh = window.innerHeight;
        let activeIdx = 0;
        for (let i = 0; i < slotMetrics.length - 1; i++) {
          const a = slotMetrics[i];
          const b = slotMetrics[i + 1];
          const midScroll = (a.docY + b.docY) * 0.5 - vh * 0.48;
          const halfBand = 150;
          if (sy < midScroll - halfBand) {
            activeIdx = i;
            break;
          }
          if (sy <= midScroll + halfBand) {
            const u = clamp((sy - (midScroll - halfBand)) / (halfBand * 2), 0, 1);
            const e = easeInOutCubic(u);
            return {
              x: lerp(a.docX, b.docX, e),
              y: lerp(a.docY - sy, b.docY - sy, e),
              size: lerp(a.size, b.size, e),
              progress: i + u,
            };
          }
          activeIdx = i + 1;
        }
        const cur = slotMetrics[activeIdx];
        return {
          x: cur.docX,
          y: cur.docY - sy,
          size: cur.size,
          progress: activeIdx,
        };
      }

      const first = slotMetrics[0];
      const last = slotMetrics[slotMetrics.length - 1];

      if (sy <= first.anchorScroll) {
        return {
          x: first.docX,
          y: first.docY - sy,
          size: first.size,
          progress: 0,
        };
      }

      if (sy >= last.anchorScroll) {
        return {
          x: last.docX,
          y: last.docY - sy,
          size: last.size,
          progress: slotMetrics.length - 1,
        };
      }

      for (let i = 0; i < slotMetrics.length - 1; i++) {
        const a = slotMetrics[i];
        const b = slotMetrics[i + 1];
        if (sy >= a.anchorScroll && sy <= b.anchorScroll) {
          const span = Math.max(1, b.anchorScroll - a.anchorScroll);
          const u = clamp((sy - a.anchorScroll) / span, 0, 1);
          const e = easeInOutCubic(u);

          // Gentle calligraphic arc during transition between left & right stages
          const lift = Math.sin(Math.PI * u) * 22;

          return {
            x: lerp(a.docX, b.docX, e),
            y: lerp(a.restViewY, b.restViewY, e) - lift,
            size: lerp(a.size, b.size, e),
            progress: i + u,
          };
        }
      }

      return { x: last.docX, y: last.restViewY, size: last.size, progress: slotMetrics.length - 1 };
    }

    /* Smooth damped animation state */
    const initial = computeScrollTarget(window.scrollY);
    const state = {
      x: initial.x,
      y: initial.y,
      size: initial.size,
      morph: initial.progress,
      rotX: -24,
      rotY: 38,
      rotZ: 0,
    };

    let activeChapter = -1;
    let lastTime = performance.now();

    function syncActiveChapter(idx) {
      if (idx === activeChapter) return;
      activeChapter = idx;
      const meta = BLOCK_META[clamp(idx, 0, BLOCK_META.length - 1)];

      railDots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === idx);
        if (i === idx) {
          dot.style.setProperty('--rail-color', meta.rail);
        }
      });

      const activeId = chapters[idx] ? `#${chapters[idx].id}` : '';
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === activeId);
      });
    }

    function updateCollageScrollAndParallax(sy, nowSec, dt) {
      const heroProgress = clamp(sy / Math.max(320, heroHeight * 0.64), 0, 1);
      const fade = 1 - smoothstep(heroProgress);
      const layerRect = collageLayer.getBoundingClientRect();
      const elapsed = nowSec - startTimeSec;

      // Decay cursor swipe velocity cleanly when mouse stops moving
      const velDecay = Math.exp(-10 * dt);
      pointer.vx *= velDecay;
      pointer.vy *= velDecay;

      collageNodes.forEach((node) => {
        const { el, cfg, dxPct, dyPct, rayX, rayY } = node;
        if (fade <= 0.005) {
          el.style.opacity = '0';
          return;
        }

        // 1. Kinetic fountain entrance spraying out from the bottom-right corner
        const rawEnter = prefersReducedMotion ? 1 : clamp((elapsed - node.enterDelay) / node.enterDuration, 0, 1);
        const enterEase = 1 - Math.pow(1 - rawEnter, 3.4);
        const remain = 1 - enterEase;
        // Pull back along exact vector to bottom-right nozzle, with a subtle upward fountain arc
        const burstOffsetX = -((dxPct / 100) * layerRect.width) * remain * 0.85;
        const burstOffsetY = -((dyPct / 100) * layerRect.height) * remain * 0.85 - Math.sin(Math.PI * enterEase) * 32;
        const burstSpin = remain * 34;

        // 2. Strongly differentiated multi-plane mouse parallax (far barely drifts, near sweeps dramatically)
        const parallaxScale = cfg.depth * 24;
        const mx = pointer.sx * parallaxScale;
        const my = pointer.sy * (parallaxScale * 0.82);

        // 3. Scroll-out spray continuing along each item's bottom-right -> up-left flight vector
        const sprayDist = heroProgress * (120 + cfg.depth * 145);
        const scatterX = rayX * sprayDist;
        const scatterY = rayY * sprayDist - heroProgress * (30 * cfg.depth);

        // 4. Tactile mouse brush-aside spring physics (repulsion + swipe momentum + rotational torque)
        if (!prefersReducedMotion && !isMobileMode && pointer.active && heroProgress < 0.7) {
          const baseCenterX = layerRect.left + (cfg.x / 100) * layerRect.width + cfg.size * 0.5;
          const baseCenterY = layerRect.top + (cfg.y / 100) * layerRect.height + cfg.size * 0.5;
          const curX = baseCenterX + mx + scatterX + burstOffsetX + node.ox;
          const curY = baseCenterY + my + scatterY + burstOffsetY + node.oy;

          const dx = curX - pointer.clientX;
          const dy = curY - pointer.clientY;
          const dist = Math.hypot(dx, dy);
          const brushRadius = Math.max(108, cfg.size * 1.18);

          if (dist < brushRadius && dist > 0.5) {
            const nx = dx / dist;
            const ny = dy / dist;
            const strength = Math.pow(1 - dist / brushRadius, 1.35);
            const depthAgility = 0.55 + cfg.depth * 0.45;

            // Radial push away from cursor
            const repel = 2500 * strength * depthAgility;
            node.vx += nx * repel * dt;
            node.vy += ny * repel * dt;

            // Directional brush impulse from mouse swipe velocity
            const swipeFactor = 0.65 * strength * depthAgility;
            node.vx += pointer.vx * swipeFactor * dt * 8.5;
            node.vy += pointer.vy * swipeFactor * dt * 8.5;

            // Cross-product torque so brushing the edge of an item spins it naturally
            const cross = nx * pointer.vy - ny * pointer.vx;
            node.rotVel += (clamp(cross * 0.16, -240, 240) + (nx >= 0 ? 1 : -1) * 90 * strength) * strength * dt * 10;
          }
        }

        // Elastic damped spring return to home coordinates (slightly lighter & floatier on far items)
        const stiffness = cfg.plane === 'near' ? 42 : cfg.plane === 'mid' ? 34 : 26;
        const damping = cfg.plane === 'near' ? 5.8 : cfg.plane === 'mid' ? 5.2 : 4.6;

        node.vx += (-stiffness * node.ox - damping * node.vx) * dt;
        node.vy += (-stiffness * node.oy - damping * node.vy) * dt;
        node.ox = clamp(node.ox + node.vx * dt, -220, 220);
        node.oy = clamp(node.oy + node.vy * dt, -220, 220);

        node.rotVel += (-32 * node.rotOff - 5.2 * node.rotVel) * dt;
        node.rotOff = clamp(node.rotOff + node.rotVel * dt, -68, 68);

        const totalX = mx + scatterX + burstOffsetX + node.ox;
        const totalY = my + scatterY + burstOffsetY + node.oy;
        const scale = lerp(0.32, 1, enterEase) * (1 - heroProgress * (0.06 + cfg.depth * 0.08));
        const itemOpacity = fade * clamp(rawEnter * 2.6, 0, 1);

        el.style.opacity = itemOpacity.toFixed(3);
        el.style.transform = `translate3d(${totalX.toFixed(1)}px, ${totalY.toFixed(1)}px, 0) rotate(${(node.rotOff + burstSpin).toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      });
    }

    function updateAuraAndMotes(morphPos, nowSec, dt) {
      const clamped = clamp(morphPos, 0, BLOCK_META.length - 1);
      const i0 = Math.floor(clamped);
      const i1 = Math.min(BLOCK_META.length - 1, i0 + 1);
      const t = smoothstep(clamped - i0);

      const a0 = BLOCK_META[i0].aura;
      const a1 = BLOCK_META[i1].aura;
      const ar = Math.round(lerp(a0[0], a1[0], t));
      const ag = Math.round(lerp(a0[1], a1[1], t));
      const ab = Math.round(lerp(a0[2], a1[2], t));

      // Keep Hero extra pure crisp white like draw-icons, warm subtle gallery halo in chapters
      const auraAlpha = lerp(0.08, 0.15, smoothstep(morphPos * 1.4));
      blockAura.style.setProperty('--aura-color', `rgba(${ar}, ${ag}, ${ab}, ${auraAlpha.toFixed(3)})`);

      const activeMotes = BLOCK_META[Math.round(clamped)].motes;
      const moteVisibility = prefersReducedMotion ? 0 : smoothstep(morphPos * 1.6);

      moteEls.forEach((m, idx) => {
        if (moteVisibility <= 0.01) {
          m.el.style.opacity = '0';
          return;
        }
        const s = m.spec;
        const ang = s.angle + nowSec * s.speed;
        const rx = Math.cos(ang) * (s.radius * (state.size / 204));
        const ry = Math.sin(ang) * (s.radius * 0.56 * (state.size / 204)) + Math.sin(nowSec * 1.4 + s.phase) * s.yAmp;
        const pulse = 0.42 + 0.32 * Math.sin(nowSec * 1.8 + s.phase);

        m.el.style.background = activeMotes[idx % activeMotes.length];
        m.el.style.opacity = (pulse * moteVisibility).toFixed(3);
        m.el.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) rotate(${((nowSec * 25 + idx * 45) % 360).toFixed(1)}deg)`;
      });

      // Update click-burst particles
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.life -= dt * 1.65;
        if (p.life <= 0) {
          p.el.remove();
          burstParticles.splice(i, 1);
          continue;
        }
        p.vy += 290 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.el.style.opacity = p.life.toFixed(3);
        p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) scale(${(0.4 + p.life * 0.7).toFixed(2)})`;
      }
    }

    function tick(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const nowSec = now * 0.001;
      const sy = window.scrollY;

      // Header scrolled transition
      if (headerEl) {
        headerEl.classList.toggle('is-scrolled', sy > 120);
      }
      if (chapterRailEl) {
        chapterRailEl.classList.toggle('is-engaged', sy > 160);
      }

      // Smooth pointer & drag damping
      const pSmooth = 1 - Math.exp(-7 * dt);
      pointer.sx = lerp(pointer.sx, prefersReducedMotion ? 0 : pointer.nx, pSmooth);
      pointer.sy = lerp(pointer.sy, prefersReducedMotion ? 0 : pointer.ny, pSmooth);

      const dSmooth = 1 - Math.exp((drag.active ? -18 : -8) * dt);
      drag.rotX = lerp(drag.rotX, drag.targetX, dSmooth);
      drag.rotY = lerp(drag.rotY, drag.targetY, dSmooth);

      // Click hop physics
      hop.spin = lerp(hop.spin, hop.spinTarget, 1 - Math.exp(-9 * dt));
      if (hop.boost > 0 || hop.boostVel !== 0) {
        hop.boost += hop.boostVel * dt;
        hop.boostVel -= 1900 * dt;
        if (hop.boost <= 0) {
          hop.boost = 0;
          hop.boostVel = 0;
        }
      }

      // Scroll-driven target
      const target = computeScrollTarget(sy);
      const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-11.5 * dt);

      state.x = lerp(state.x, target.x, smooth);
      state.y = lerp(state.y, target.y, smooth);
      state.size = lerp(state.size, target.size, smooth);
      state.morph = lerp(state.morph, target.progress, smooth);

      // Choreographed 3D rotation: smooth 180deg isometric turn per chapter + delicate floating sway
      const chapterIndexFloat = state.morph;
      const frac = chapterIndexFloat - Math.floor(chapterIndexFloat);
      const baseSpinY = 38 + Math.floor(chapterIndexFloat) * 180 + easeInOutCubic(frac) * 180;
      const transitionWave = Math.sin(Math.PI * frac);

      const idleBobY = prefersReducedMotion ? 0 : Math.sin(nowSec * 1.75) * 9;
      const idleSwayY = prefersReducedMotion ? 0 : Math.sin(nowSec * 0.85) * 4.5;
      const idleSwayX = prefersReducedMotion ? 0 : Math.cos(nowSec * 1.05) * 2.5;

      const targetRotX = -24 + idleSwayX - pointer.sy * 8 + drag.rotX - transitionWave * 11;
      const targetRotY = baseSpinY + idleSwayY + pointer.sx * 12 + drag.rotY + hop.spin;
      const targetRotZ = Math.sin(Math.PI * frac) * (Math.floor(chapterIndexFloat) % 2 === 0 ? -5.5 : 5.5);

      const rotSmooth = prefersReducedMotion ? 1 : 1 - Math.exp(-13 * dt);
      state.rotX = lerp(state.rotX, targetRotX, rotSmooth);
      state.rotY = lerp(state.rotY, targetRotY, rotSmooth);
      state.rotZ = lerp(state.rotZ, targetRotZ, rotSmooth);

      // Apply rig position & cube size
      const visualY = state.y + idleBobY - hop.boost;
      blockRig.style.setProperty('--cube-size', `${state.size.toFixed(1)}px`);
      blockRig.style.transform = `translate3d(${state.x.toFixed(1)}px, ${visualY.toFixed(1)}px, 0)`;

      // Apply 3D cube rotation
      cubeEl.style.transform = `rotateX(${state.rotX.toFixed(2)}deg) rotateY(${state.rotY.toFixed(2)}deg) rotateZ(${state.rotZ.toFixed(2)}deg)`;

      // Ground shadow breathes inversely with cube elevation
      const elevation = (idleBobY - hop.boost) / 40; // negative when higher up
      const shadowScale = clamp(1 + elevation * 0.16 - transitionWave * 0.14, 0.58, 1.12);
      const shadowOpacity = clamp(0.88 + elevation * 0.28 - transitionWave * 0.34, 0.25, 0.95);
      blockShadow.style.transform = `translate3d(0, ${(hop.boost - idleBobY * 0.55).toFixed(1)}px, 0) scale(${shadowScale.toFixed(3)})`;
      blockShadow.style.opacity = shadowOpacity.toFixed(3);

      // Update textures (only redraws canvas during active morph) & real-time face lighting
      renderCubeFaces(state.morph);
      updateFaceLighting(state.rotX, state.rotY, state.rotZ);
      updateCollageScrollAndParallax(sy, nowSec, dt);
      updateAuraAndMotes(state.morph, nowSec, dt);
      syncActiveChapter(Math.round(clamp(state.morph, 0, BLOCK_META.length - 1)));

      requestAnimationFrame(tick);
    }

    // Re-measure cleanly on resize, orientation change, and webfont swap
    let resizeRaf = 0;
    const scheduleMeasure = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        measureSlots();
      });
    };

    window.addEventListener('resize', scheduleMeasure, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleMeasure);
    }

    // Kick off first paint immediately
    renderCubeFaces(state.morph);
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
