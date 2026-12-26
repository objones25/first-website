/* <creature-trex>: a Tyrannosaurus stalking in place, spine level, the tail a counterweight.
   Needs atelier.js, ../../assets/creature-geom.js and ../../assets/creature-base.js, loaded first.
   Gait from van Bijlert et al. 2021; lengths in femurs from Hutchinson et al. 2011; the outline is drawn by eye. */
(function () {
  const C = (globalThis.atelierCreature ??= {});
  const { add, scale, norm } = C.v;

  const FEMUR_m = 1.312;                 /* "Sue" */
  const STEP_m = 1.94, STEPS_per_s = 0.66;
  const CYCLES_PER_s = STEPS_per_s / 2;  /* a cycle is a left step and a right one */
  const STRIDE = 2 * STEP_m / FEMUR_m;   /* femurs */
  const DUTY = 0.65;                     /* share of the cycle a foot is planted: a design value */
  const HALF = STRIDE * DUTY / 2, LIFT = 0.42;
  const TIBIA = 1.02, META = 0.6, HIP_y = 2.36, FOOT_X = 0.15, TOE_y = 0.11, STILL_PHASE = 0.325;

  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (k) => { const t = Math.min(1, Math.max(0, k)); return t * t * (3 - 2 * t); };
  const wrap = (p) => ((p % 1) + 1) % 1;

  /* one foot: x relative to its mid-stance spot, y off the ground, k its progress through stance or swing */
  function foot(phase) {
    const q = wrap(phase);
    if (q < DUTY) { const k = q / DUTY; return { stance: true, k, x: HALF * (1 - 2 * k), y: 0 }; }
    const k = (q - DUTY) / (1 - DUTY);
    /* the swing leaves and arrives at the ground speed, so the foot does not skid on touchdown */
    const back = -STRIDE * (1 - DUTY);
    const h = [2 * k ** 3 - 3 * k ** 2 + 1, k ** 3 - 2 * k ** 2 + k, -2 * k ** 3 + 3 * k ** 2, k ** 3 - k ** 2];
    return { stance: false, k, x: -HALF * h[0] + back * h[1] + HALF * h[2] + back * h[3], y: LIFT * Math.sin(Math.PI * k) ** 1.3 };
  }

  /* the body rises and falls once a step: twice a cycle */
  const gait = (phase) => ({ left: foot(phase), right: foot(phase + 0.5), bob: -0.045 * Math.cos(4 * Math.PI * (phase - 0.075)) });

  function legs(phase) {
    const g = gait(phase);
    return [['left', -1], ['right', 1]].map(([name, z]) => {
      const f = g[name];
      /* the long foot bone leans back as the toes land and forward as the heel lifts off */
      const lean = f.stance ? lerp(0.55, -0.55, f.k) : lerp(-0.55, 0.55, smooth(f.k)) - 0.5 * Math.sin(Math.PI * f.k);
      const hip = [0, HIP_y + g.bob, z * 0.34];
      const toe = [FOOT_X + f.x, TOE_y + f.y, z * 0.37];
      const want = [toe[0] - META * Math.sin(lean), toe[1] + META * Math.cos(lean), toe[2]];
      const { joint, end } = C.twoBone(hip, want, 1, TIBIA, [1, 0, 0]);
      return { side: z, hip, knee: joint, ankle: end, toe, foot: f };
    });
  }

  const planted = (p) => { const g = gait(p); return g.left.stance && g.right.stance; };
  /* asked to stop, it carries on only until both feet are down */
  function advance(phase, dt_s, stopping) {
    if (stopping && planted(phase)) return phase;
    return phase + dt_s * CYCLES_PER_s;
  }

  
  /* body from tail tip to the back of the skull: [x, y, half height, half width] in femurs */
  const BODY = [[-4.85, 2.62, 0.012, 0.012], [-4.2, 2.52, 0.07, 0.055], [-3.3, 2.43, 0.16, 0.12], [-2.3, 2.38, 0.29, 0.21],
    [-1.3, 2.37, 0.49, 0.35], [-0.45, 2.43, 0.66, 0.47], [0.35, 2.36, 0.66, 0.48], [1.15, 2.22, 0.7, 0.52], [1.85, 2.27, 0.64, 0.46],
    [2.4, 2.55, 0.46, 0.32], [2.75, 2.93, 0.37, 0.26], [3.1, 3.13, 0.33, 0.25], [3.3, 3.18, 0.28, 0.23]];
  /* upper skull: [x, lip line y, half height, half width]; the lip line is nearly straight, the top is not */
  const SKULL = [[3.02, 2.88, 0.24, 0.24], [3.25, 2.9, 0.29, 0.3], [3.5, 2.9, 0.29, 0.27], [3.72, 2.88, 0.25, 0.2],
    [3.98, 2.86, 0.245, 0.17], [4.3, 2.86, 0.23, 0.15], [4.53, 2.9, 0.16, 0.11], [4.6, 2.94, 0.02, 0.02]];
  /* lower jaw: [x, lip line y, half depth, half width] */
  const JAW = [[3.06, 2.86, 0.15, 0.2], [3.3, 2.84, 0.21, 0.28], [3.65, 2.83, 0.165, 0.19], [4.05, 2.82, 0.12, 0.14], [4.38, 2.82, 0.105, 0.11], [4.5, 2.84, 0.015, 0.015]];
  const HINGE = [3.12, 2.9, 0];

  const TURN = 0.42;
  const rotZ = (p, at, a) => [at[0] + (p[0] - at[0]) * Math.cos(a) - (p[1] - at[1]) * Math.sin(a), at[1] + (p[0] - at[0]) * Math.sin(a) + (p[1] - at[1]) * Math.cos(a), p[2]];

  /* turns everything from vertex `from` about the upright axis through the neck, toward the viewer */
  function turn(mesh, from, angle) {
    const c = Math.cos(angle), s = Math.sin(angle), v = mesh.v;
    const nod = -0.28 * angle, nc = Math.cos(nod), ns = Math.sin(nod); /* chin down, looking out from under the brows */
    for (let i = from * 10; i < v.length; i += 10) {
      const px = v[i] - 2.75, py = v[i + 1] - 3.15, mx = v[i + 3], my = v[i + 4];
      v[i] = 2.75 + px * nc - py * ns; v[i + 1] = 3.15 + px * ns + py * nc;
      v[i + 3] = mx * nc - my * ns; v[i + 4] = mx * ns + my * nc;
      const x = v[i] - 2.75, z = v[i + 2], nx = v[i + 3], nz = v[i + 5];
      v[i] = 2.75 + x * c - z * s; v[i + 2] = x * s + z * c;
      v[i + 3] = nx * c - nz * s; v[i + 5] = nx * s + nz * c;
    }
  }

  /* teeth shed and regrow, so no two neighbours match: x along the jaw, long as a share of the biggest */
  const row = (list) => list.map(([x, long]) => ({ x, long }));
  const TEETH = {
    upper: row([[4.49, 0.45], [4.42, 0.38], [4.3, 0.85], [4.21, 0.5], [4.06, 1.25], [3.95, 0.72], [3.8, 1.1], [3.73, 0.35], [3.59, 0.82], [3.5, 0.5], [3.41, 0.3]]),
    lower: row([[4.39, 0.6], [4.32, 0.9], [4.19, 0.45], [4.02, 1.15], [3.95, 0.55], [3.8, 0.95], [3.71, 0.4], [3.56, 0.65], [3.47, 0.3]]),
  };

  /* the leg's mass, at: 0 hip, 1 knee, 2 ankle, 3 toes; deep is the front-to-back half width, wide the sideways one.
     The thigh and calf are what make the animal read as tonnes. [at, deep, wide, shift back, shift out] */
  const LEG = [[-0.45, 0.16, 0.03, -0.14, -0.2], [-0.05, 0.56, 0.17, -0.17, -0.09], [0.36, 0.68, 0.27, -0.14, 0.03], [0.75, 0.5, 0.26, -0.07, 0.06],
    [1.02, 0.31, 0.19, -0.04, 0.03], [1.2, 0.32, 0.2, -0.13, 0.02], [1.48, 0.27, 0.17, -0.1, 0], [1.8, 0.11, 0.095, -0.02, 0],
    [2.05, 0.12, 0.1, -0.01, 0], [2.5, 0.092, 0.098, 0, 0], [2.9, 0.092, 0.135, 0, 0], [3.06, 0.05, 0.11, 0, 0]].map(([at, deep, wide, dx, dz]) => ({ at, deep, wide, dx, dz }));

  const tooth = (mesh, base, down, length, fat) => {
    const tip = add(base, [-0.035 - length * 0.1, -down * length, 0]);
    C.tube(mesh, [[...base, fat, fat * 0.7], [...add(scale(add(base, tip), 0.5), [0.016, 0, 0]), fat * 0.72, fat * 0.5], [...tip, 0.003, 0.003]], 5, { segments: 7, material: 7 });
  };

  function head(mesh, gape) {
    C.tube(mesh, SKULL.map(([x, lip, h, w]) => [x, lip + h, 0, h, w]), 44, { segments: 36, material: 6, u0: 10 });
    const jaw_from = JAW.map(([x, lip, h, w]) => [...rotZ([x, lip - h, 0], HINGE, -gape), h, w]);
    C.tube(mesh, jaw_from, 30, { segments: 28, material: 6 });
    /* the dark of the mouth, seen between the teeth */
    C.tube(mesh, [[...HINGE, 0.03, 0.13], [...rotZ([3.7, 2.86, 0], HINGE, -gape * 0.5), 0.02 + gape * 0.7, 0.11], [...rotZ([4.2, 2.86, 0], HINGE, -gape * 0.5), 0.012 + gape * 0.45, 0.06]], 8, { segments: 12, material: 8 });
    const at = (table, x, j) => {
      const i = Math.max(1, table.findIndex((r) => r[0] >= x)), a = table[i - 1], b = table[i];
      return lerp(a[j], b[j], (x - a[0]) / (b[0] - a[0]));
    };
    for (const z of [-1, 1]) {
      for (const { x, long } of TEETH.upper) tooth(mesh, [x, at(SKULL, x, 1) + 0.05, z * at(SKULL, x, 3) * 0.85], 1, 0.19 * long, 0.033 * (0.55 + 0.4 * long));
      for (const { x, long } of TEETH.lower) tooth(mesh, rotZ([x, at(JAW, x, 1) - 0.06, z * at(JAW, x, 3) * 0.7], HINGE, -gape), -1, 0.13 * long, 0.027 * (0.55 + 0.4 * long));
      /* a small eye deep under the brow, set forward to see ahead */
      C.blob(mesh, [3.5, 3.27, z * 0.266], [0.45, 0, z], 0.038, 0.056, 0.068, 8, 16);
      C.blob(mesh, [3.525, 3.287, z * 0.3], [0.45, 0, z], 0.01, 0.017, 0.018, 9);
      C.tube(mesh, [[3.38, 3.27, z * 0.262, 0.018, 0.02], [3.49, 3.208, z * 0.283, 0.026, 0.028], [3.6, 3.25, z * 0.24, 0.016, 0.018]], 10, { segments: 8, material: 6 }); /* lower lid */
      C.tube(mesh, [[3.24, 3.33, z * 0.22, 0.03, 0.04], [3.46, 3.345, z * 0.262, 0.056, 0.07], [3.66, 3.3, z * 0.2, 0.03, 0.04]], 12, { segments: 14, material: 6 });
      for (let i = 0; i < 5; i++) C.blob(mesh, [3.72 + i * 0.13, at(SKULL, 3.72 + i * 0.13, 1) + 2 * at(SKULL, 3.72 + i * 0.13, 2) - 0.03, z * 0.04], [1, 0, 0], 0.07, 0.022, 0.038, 6, 8);
      C.blob(mesh, [4.4, 3.14, z * 0.12], [0.35, 0.2, z], 0.012, 0.026, 0.05, 8);  /* nostril */
      C.blob(mesh, [3.14, 3.13, z * 0.3], [0, 0, z], 0.008, 0.075, 0.035, 8);        /* ear */
    }
    C.mark(mesh, { centre: [3.55, 3.1, 0], crown: [3.55, 3.45, 0], snout: [4.5, 2.95, 0], eyeL: [3.5, 3.27, -0.3], eyeR: [3.5, 3.27, 0.3] });
  }

  function body(mesh, phase, turned) {
    const g = gait(phase), sway = Math.sin(2 * Math.PI * phase);
    const points = BODY.map(([x, y, h, w]) => {
      const back = smooth(-x / 4.8), front = smooth((x - 1.8) / 1.4);
      /* the hips bob, the tail bobs further, the head is carried level */
      const rise = g.bob * (1 + 2.2 * back) * (1 - front);
      const aside = sway * 0.3 * back * back;
      const a = turned * front;
      return [2.75 + (x - 2.75) * (x > 2.75 ? Math.cos(a) : 1), y + rise, aside + (x > 2.75 ? (x - 2.75) * Math.sin(a) : 0), h, w];
    });
    C.tube(mesh, points, 130, { segments: 36, material: 6 });
  }

  /* one skin from hip to toes, so the knee and heel bend without seams */
  function leg(mesh, { side: z, hip, knee, ankle, toe, foot: f }) {
    const joints = [hip, knee, ankle, toe];
    const points = LEG.map(({ at, deep, wide, dx, dz }) => {
      const i = Math.min(2, Math.max(0, Math.floor(at))), a = joints[i], b = joints[i + 1], t = at - i;
      return [lerp(a[0], b[0], t) + dx, lerp(a[1], b[1], t), lerp(a[2], b[2], t) + dz * z, deep, wide];
    });
    C.tube(mesh, points, 90, { segments: 26, material: 6, up: [1, 0, 0], u0: 20 }); /* u = 20 on: a limb, shaded evenly */
    /* toes hang as the foot swings through and spread flat as it takes the weight */
    const droop = f.stance ? 0 : 1.1 * Math.sin(Math.PI * Math.min(1, f.k * 1.15));
    for (const [spread, long] of [[-0.42, 0.42], [0.02, 0.55], [0.46, 0.42]]) {
      const dir = norm([Math.cos(droop) * Math.cos(spread), -Math.sin(droop), Math.sin(spread) * z]);
      const at = (k, up) => add(toe, add(scale(dir, k * long), [0, up, 0]));
      C.tube(mesh, [[...toe, 0.085, 0.085], [...at(0.45, -0.01), 0.07, 0.066], [...at(0.8, -0.035), 0.062, 0.056], [...at(1, -0.05), 0.04, 0.036]], 14, { segments: 12, material: 6 });
      C.tube(mesh, [[...at(0.95, -0.035), 0.038, 0.03], [...at(1.14, -0.045), 0.025, 0.018], [...at(1.3, -0.1), 0.003, 0.003]], 7, { segments: 8, material: 8 });
    }
  }

  function arm(mesh, z, bob) {
    const at = (x, y, out) => [x, y + bob, z * out];
    C.tube(mesh, [[...at(1.92, 2.02, 0.3), 0.15, 0.08], [...at(2.06, 1.8, 0.45), 0.125, 0.095], [...at(2.14, 1.6, 0.49), 0.08, 0.072],
      [...at(2.24, 1.5, 0.49), 0.08, 0.068], [...at(2.45, 1.52, 0.47), 0.05, 0.046]], 30, { segments: 14, material: 6, up: [1, 0, 0] });
    for (const [dy, dz] of [[-0.01, 0.035], [-0.09, -0.025]]) {
      C.tube(mesh, [[...at(2.4, 1.52, 0.47), 0.04, 0.035], [...at(2.55, 1.51 + dy * 0.6, 0.47 + dz), 0.026, 0.023], [...at(2.62, 1.49 + dy, 0.47 + dz), 0.022, 0.02]], 8, { segments: 10, material: 6 });
      C.tube(mesh, [[...at(2.61, 1.49 + dy, 0.47 + dz), 0.022, 0.016], [...at(2.69, 1.47 + dy, 0.47 + dz), 0.014, 0.01], [...at(2.71, 1.38 + dy, 0.47 + dz), 0.002, 0.002]], 6, { segments: 7, material: 8 });
    }
  }

  C.trex = { CYCLES_PER_s, DUTY, TIBIA, FOOT_X, TOE_y, STILL_PHASE, LEG, TEETH, gait, legs, advance, head };
  if (!C.AtelierCreature) return;

  class CreatureTrex extends C.AtelierCreature {
    get animal() { return 'Tyrannosaurus'; }
    get action() { return 'Stop and look'; }
    get helmetFit() { return { r: 1.3, at: [.2, 0], neck: [-1, -.3], collar: 42 }; }
    get view() { return { yaw: 24, pitch: 7, at: [0.05, 1.95, 0], span: [9.9, 4.5], radius: 5.3 }; }

    reset() { this.phase = 0; this.look = 0; }
    pose() { this.phase = STILL_PHASE; this.look = 0; }

    step(dt_s, held) {
      this.phase = advance(this.phase, dt_s, held);
      this.look += Math.max(-dt_s / 0.7, Math.min(dt_s / 0.9, Number(held) - this.look));
    }

    build(mesh) {
      const look = smooth(this.look), gape = 0.09 + 0.3 * look, bob = gait(this.phase).bob;
      body(mesh, this.phase, look * TURN);
      const from = mesh.v.length / 10;
      head(mesh, gape);
      turn(mesh, from, look * TURN);
      for (const l of legs(this.phase)) leg(mesh, l);
      for (const z of [-1, 1]) arm(mesh, z, bob * 0.4);
      return { scroll: this.phase * STRIDE };
    }

    describe() {
      if (this.look > 0.5) return 'Tyrannosaurus stopped, head turned toward you, jaws parted.';
      return `Tyrannosaurus stalking: ${STEPS_per_s} steps a second, ${(STEP_m * STEPS_per_s).toFixed(2)} m/s.`;
    }
  }
  C.AtelierCreature.define('creature-trex', CreatureTrex);
})();
