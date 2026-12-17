/* MeT: blue spatial blocks, violet per-token state widths. */
(() => {
  "use strict";
  const scene = document.querySelector(".memory-figure");
  const canvas = document.getElementById("memory-view");
  const ctx = canvas.getContext("2d", { alpha: false });
  const model = scene.querySelector("#memory-model");
  const auto = scene.querySelector(".width-auto");
  const picker = scene.querySelector(".widths");
  const facts = scene.querySelector(".model-facts");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // MeT Table 4 and the same measured configurations as the scaling charts.
  const models = {
    "MeT-Small": { blocks: 12, small: 1, large: 0 },
    "MeT-Base":  { blocks: 12, small: 0, large: 0 },
    "MeT-Large": { blocks: 24, small: 0, large: 1 }
  };
  if (!ctx || !window.metProject?.capacity) return;
  for (const [name, spec] of Object.entries(models)) {
    spec.widths = window.metProject.capacity.filter(row => row.Model === name)
      .map(row => row.H).sort((a, b) => a - b);
    if (!spec.widths.length) return;
  }

  const W = 1240, H = 780;
  const { sin, cos, exp, PI } = Math;
  const tau = 2 * PI;
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const bell = x => exp(-x * x);
  const sky = "80,209,255", ice = "153,255,252", blue = "68,137,255";
  const violet = "150,95,255", lilac = "213,176,255";
  const tint = (color, power) => `rgba(${color},${power})`;

  function stroke(nodes, color, weight = 1) {
    ctx.beginPath();
    for (const p of nodes) ctx.lineTo(...p);
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function solid(nodes, color) {
    ctx.beginPath();
    for (const p of nodes) ctx.lineTo(...p);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function gradient(a, b, colors) {
    const g = ctx.createLinearGradient(...a, ...b);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  // Pre-render the soft illumination once, including the wide halo around a light.
  function texture(size, draw) {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = size;
    draw(sprite.getContext("2d"), size / 2);
    return sprite;
  }
  const lights = new Map();
  function glow([x, y], r, color, power, aspect = 1, target = ctx) {
    if (power < .009) return;
    if (!lights.has(color)) lights.set(color, texture(192, (c, s) => {
      const g = c.createRadialGradient(s, s, 0, s, s, s);
      for (const [t, a] of [[0,1], [.13,.70], [.3,.34], [.55,.12], [1,0]])
        g.addColorStop(t, tint(color, a));
      c.fillStyle = g;
      c.fillRect(0, 0, s * 2, s * 2);
    }));
    const alpha = target.globalAlpha;
    target.globalAlpha = alpha * Math.min(1, power);
    target.drawImage(lights.get(color), x - r, y - r * aspect, 2 * r, 2 * r * aspect);
    target.globalAlpha = alpha;
  }
  function point([x,y], radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fill();
  }

  // Each full prism denotes 64 state channels. H = 96 ends in a half prism.
  function memory(p, layer, pose, wave, phase, light) {
    const { h, small, large, shine } = pose;
    const slots = h / 64;
    const pitch = .148 + small * .065 - large * .037;
    const height = .274 - .112 * large;
    const rail = (slot, y = 0, offset = 0) => p(layer + offset, -1 - slot * pitch, -.14 + y);
    const start = rail(0);
    const end = rail(slots + 1.18);
    const pulse = light * bell((wave - layer - .24) * 1.6);
    const span = (wave - layer) / 1.54;
    const sweep = sin(PI * ease(span));
    const intensity = light * sweep;
    glow(rail(slots / 2), Math.min(264, slots * 21), violet,
      (.31 + .3 * intensity) * (1 - .6 * large), .69);
    stroke([start, end], "#241e5d", 10);
    stroke([start, end], "#ad83ff", 5);
    stroke([start, end], "#f2e4ff", 1.7);
    for (let n = 0; n < slots; ++n) {
      const fraction = Math.min(1, slots - n);
      const edge = n + .67, tip = edge + fraction * .66;
      const k = (edge + tip) / 2;
      const lit = .5 + .5 * cos(n * 1.41 + layer - phase * 2);
      const energy = Math.max(bell((k - sweep * (slots + 1)) * .57) * intensity,
        shine * bell((k - slots + 1) * .64));
      const shape = y => [rail(edge,y,-.074),rail(edge,y,.074),rail(tip,y,.074),rail(tip,y,-.074)];
      const top = shape(-height), bot = shape(height);
      const back = gradient(top[0], bot[0], ["#ac94ff","#8053db","#473597"]);
      const face = gradient(top[2], bot[2], ["#d3b9ff","#a07cfc","#8259ee","#6945d8"]);
      const alpha = ctx.globalAlpha;
      ctx.globalAlpha *= ease(fraction * 2);
      solid([top[0],top[3],bot[3],bot[0]], back);
      solid([top[3],top[2],bot[2],bot[3]], face);
      solid(top, "#e7d9ff");
      stroke([top[0],top[3],top[2]], "#f8f0ff", 1.3);
      stroke([top[3],bot[3]], tint(lilac, .42 + lit * .5), 1.6);
      stroke([top[0],bot[0],bot[3],bot[2]], "#513188", 1.4);
      if (energy > .01) {
        glow(rail(k), 48, violet, energy);
        stroke([rail(k,-height),rail(k,height)], tint("255,246,255",energy), 7);
      }
      point(rail(tip,-height * (.36 + .47 * lit)), 2, tint(lilac, .84));
      ctx.globalAlpha = alpha;
    }
    glow(start, 59, violet, .63 + pulse * .3);
    glow(start, 23, lilac, .85);
    point(start, 5 + 2 * pulse, "#fff");
    glow(end, 24 + 55 * shine, violet, .84);
    glow(end, 32, lilac, shine);
    if (shine > .01) {
      const extent = .22 + shine * .28;
      const lo = rail(slots + .46, extent), hi = rail(slots + .46, -extent);
      stroke([lo,hi], gradient(lo,hi,[tint(lilac,0),tint("255,242,255",shine),tint(lilac,0)]),3);
    }
    if (intensity > .001) {
      // Follow the update out to memory and its residual readout back to the plane.
      const pos = rail((slots + 1.18) * sweep);
      glow(pos, 68, violet, intensity);
      glow(pos, 29, lilac, intensity);
      if (span > .5) {
        const k = ease(2 * (span - .5));
        const finish = p(layer, -.98 + k * .82, -.14);
        stroke([pos, finish], gradient(pos, finish, [tint(lilac, .8 * intensity), tint(ice, .9 * intensity)]), 4);
        glow(finish, 63, ice, intensity);
      }
      point(pos, 6 * intensity, "white");
    }
    point(end, 3.8, "#ebdaff");
  }

  function block(p, layer, wave, light, large) {
    const active = light * bell((layer - wave) / (.93 + .26 * large));
    const a = p(layer,1,-1), b = p(layer,-1,-1), c = p(layer,-1,1), d = p(layer,1,1);
    const plane = gradient(a,c,[
      tint(sky, .33 + active * .62), tint(blue, .30 + active * .28),
      tint("26,79,169",.47), tint("8,31,82",.60)
    ]);
    solid([a,b,c,d], plane);
    // Thin glass edges and the projected patch lattice use the same camera as their plane.
    const bb = p(layer-.094,-1,-1), cc = p(layer-.094,-1,1), aa = p(layer-.094,1,-1);
    solid([b,c,cc,bb], tint(blue,.59));
    solid([a,b,bb,aa], tint(sky,.32));
    ctx.beginPath();
    for (let i = 1; i < 8; i++) {
      const s = i / 4 - 1;
      ctx.moveTo(...p(layer,s,-1)); ctx.lineTo(...p(layer,s,1));
      ctx.moveTo(...p(layer,1,s)); ctx.lineTo(...p(layer,-1,s));
    }
    ctx.lineWidth = 1.3 - .4 * large;
    ctx.strokeStyle = tint(sky,.28 - .14 * large + active * .34);
    ctx.stroke();
    if (active > .012) {
      glow(p(layer,0,0), 181, ice, .55 * active, 1.17);
      for (let col = 0; col < 8; col++) {
        const sweep = active * bell((col - 3.5 - 4 * (wave - layer)) / 2.1);
        if (sweep < .03) continue;
        for (let row = 0; row < 8; row++) {
          const level = .5 + .5 * cos(col * 3.5 + row * 2.32 + layer * 1.68);
          const cell = (du, dv) => p(layer,1 - (col + du) / 4,-1 + (row + dv) / 4);
          solid([cell(.04,.04),cell(.96,.04),cell(.96,.96),cell(.04,.96)],
            tint("200,255,255", sweep * level * .79));
        }
      }
    }
    stroke([a,b,c,d,a], gradient(a,c,["#caf4ff","#77bfff","#4589ef"]), 1.8);
    stroke([bb,cc], tint(sky,.73), 1.6);
    if (active > .012) {
      stroke([a,b,c], tint(ice,active), 4);
      glow(b, 52, ice, active);
      point(b, 4 * active, "#fff");
    }
  }

  // Cache the full-frame lighting. Only the thin strands need to move each frame.
  const background = document.createElement("canvas");
  background.width = W;
  background.height = H;
  const bg = background.getContext("2d", { alpha: false });
  bg.fillStyle = "#060e21";
  bg.fillRect(0,0,W,H);
  glow([290,310],850,"24,75,136",.48,1,bg);
  glow([810,680],770,"65,31,136",.45,1,bg);
  glow([830,210],560,"34,96,183",.3,1,bg);

  function backdrop(phase) {
    ctx.drawImage(background, 0, 0);
    // Interference strands echo the motif from the film.
    for (let i = -10; i <= 10; ++i) {
      const t = i / 10, q = phase + t * 1.22;
      ctx.beginPath();
      ctx.moveTo(-8, 711 + sin(q) * 35 + t * 36);
      ctx.bezierCurveTo(445, 830 - t * 170, 536, 596 + t * 173 + 43 * cos(q), 893, 649 - 31 * sin(q));
      ctx.bezierCurveTo(1051,681 - 45 * sin(q),1120,597 + 70 * cos(q),1250,570 + 71 * t + 55 * cos(q));
      ctx.strokeStyle = tint(i < 0 ? blue : violet, (.24 - .16 * t * t) * (i % 4 ? .6 : 1.3));
      ctx.lineWidth = i % 4 ? 1.4 : 2;
      ctx.stroke();
    }
  }

  function render(phase, pose, progress, light) {
    const { small, large, arc } = pose;
    const lastLayer = 11 + 12 * large;
    // Move the camera on its own clock. Pull back briefly as the stack opens.
    const az = .58 + .058 * sin(phase) + .032 * small - .06 * large + .08 * arc;
    const el = .386 + .039 * cos(phase) + .035 * small - .026 * large + .065 * arc;
    const ca = cos(az), sa = sin(az), ce = cos(el), se = sin(el);
    const dx = (770 + 26 * small + 69 * large) / lastLayer;
    const dy = 156 - 27 * small, dz = 127 - 19 * small + 9 * large;
    const p = (depth,u,v) => {
      const x = (depth - lastLayer / 2) * dx, y = u * dy, z = v * dz;
      const far = sa * x + ca * y;
      const f = 2950 * (1 - .12 * arc) / (2950 + ce * far + se * z);
      return [522 + 24 * small + 6 * large + (ca * x - sa * y) * f,
        419 + 9 * small + 7 * large + (ce * z - se * far) * f];
    };
    // Slow at every third block. Both ends of a pass lie outside the visible wave.
    const depth = -2.6 + progress * (lastLayer + 10);
    const wave = depth - .245 * sin(tau / 3 * (depth - 2.58));
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    backdrop(phase);
    for (let j = -4; j <= 4; j++) {
      const t = j / 4, u = .19 * sin(phase + t), v = .37 * t;
      const trail = k => p(k,u,v + .17 * sin(phase * 2 + k * .36 + t));
      const nodes = [];
      for (let k = -9; k <= 44; k++) nodes.push(trail(k));
      stroke(nodes, tint(sky,.17), 1.2);
      const n = wave - (j + 4) * .36;
      const opacity = light * ease((n + 2.35) / .85) * (1 - ease((n - lastLayer - 2.3) / 2));
      if (!opacity) continue;
      const head = trail(n), tail = trail(n - 2.9);
      stroke([tail,head],gradient(tail, head,[tint(blue,0), tint(sky,.57 * opacity), tint(ice,opacity)]), 2.8);
      glow(head, 23, ice, .78 * opacity);
      point(head, 3.6, tint(ice,opacity));
    }

    // The 12 original planes become the even-numbered blocks of MeT-Large.
    // Insert one before each, keeping the glass in back-to-front order throughout.
    for (let i = 11; i >= 0; --i) {
      const z = i * (1 + large);
      block(p, z + large, wave, light, large);
      if (i % 3 === 2) memory(p, z + large, pose, wave, phase, light);
      if (large > .001) {
        ctx.globalAlpha = ease(large);
        block(p, z, wave, light, large);
        if (i % 3 === 1) memory(p, z, pose, wave, phase, light);
        ctx.globalAlpha = 1;
      }
    }
  }

  model.value = "MeT-Base";
  let spec = models[model.value], index = 0, cycling = true;
  let pose = { small: 0, large: 0, h: spec.widths[0], arc: 0, shine: 0 };
  let phase = .56, progress = 0, light = 1, transition;
  let visible = false, raf = 0, last;
  const buttons = spec.widths.map((_, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.addEventListener("click", () => switchTo(i, false));
    return button;
  });

  function updateControls() {
    const width = spec.widths[index];
    const blocks = spec.blocks + " spatial blocks";
    const stages = spec.blocks / 3 + " memory stages";
    facts.firstElementChild.textContent = blocks;
    facts.lastElementChild.textContent = stages;
    canvas.setAttribute("aria-label", model.value + " with " + blocks + " in blue and " +
      stages + " in violet, one after every three blocks. Memory width " + width + ".");
    auto.setAttribute("aria-pressed", String(cycling));
    buttons.forEach((button, i) => {
      if (button.textContent !== String(spec.widths[i])) button.textContent = spec.widths[i];
      button.setAttribute("aria-pressed", String(i === index));
    });
  }

  function draw() {
    render(phase, pose, progress, light);
    if (canvas.hidden) {
      canvas.hidden = false;
      scene.querySelector("img").hidden = true;
    }
  }

  function settle() {
    pose = { small: spec.small, large: spec.large, h: spec.widths[index], arc: 0, shine: 0 };
    transition = null;
    progress = reduced.matches ? .41 : 0;
    light = 1;
    if (reduced.matches) draw();
  }

  // Capture the actual visible geometry, including any unfinished change.
  function switchTo(next, automatic, modelChanged = false) {
    index = next;
    cycling = automatic;
    updateControls();
    if (reduced.matches) return settle();
    const delta = Math.abs(pose.h - spec.widths[index]);
    transition = {
      from: pose, light, time: 0, modelChanged,
      duration: modelChanged ? 1.18 : delta === 0 ? .49 : .68 + Math.min(.31, delta / 1600)
    };
  }

  function advance(dt) {
    phase = (phase + dt * tau / 15) % tau;
    if (!transition) {
      progress += dt / (2.95 + 1.08 * spec.large);
      if (progress >= 1) {
        progress -= 1;
        if (cycling) switchTo((index + 1) % spec.widths.length, true);
      }
      return;
    }
    const tr = transition;
    tr.time += dt;
    const t = tr.time / tr.duration;
    if (t >= 1) return settle();
    const s = ease(t);
    const mix = (a,b) => a + (b - a) * s;
    const accent = sin(PI * s);
    const { from } = tr;
    light = tr.light * (1 - ease(t * 3));
    pose = {
      small: mix(from.small, spec.small),
      large: mix(from.large, spec.large),
      h: mix(from.h, spec.widths[index]),
      arc: mix(from.arc, 0) + (tr.modelChanged ? 1 - from.arc : 0) * accent,
      shine: mix(from.shine, 0) + (1 - from.shine) * accent
    };
  }

  function step(time) {
    const dt = last === undefined ? 0 : Math.min(.075, (time - last) / 1000);
    last = time;
    advance(dt);
    draw();
    raf = requestAnimationFrame(step);
  }
  function schedule() {
    cancelAnimationFrame(raf);
    last = undefined;
    if (visible && !document.hidden && !reduced.matches) raf = requestAnimationFrame(step);
  }

  model.addEventListener("change", () => {
    const width = spec.widths[index];
    spec = models[model.value];
    const keep = !cycling && spec.widths.includes(width);
    switchTo(keep ? spec.widths.indexOf(width) : 0, !keep, true);
  });
  auto.addEventListener("click", () => switchTo(cycling ? index : 0, !cycling));
  reduced.addEventListener("change", () => {
    if (reduced.matches) settle();
    schedule();
  });
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(scene);

  function resize() {
    const pixels = Math.min(1550, Math.round(canvas.parentElement.clientWidth * Math.max(1.5, window.devicePixelRatio)));
    if (!pixels || (canvas.width === pixels && !canvas.hidden)) return;
    canvas.width = pixels;
    canvas.height = Math.round(H * pixels / W);
    ctx.setTransform(pixels / W, 0, 0, canvas.height / H, 0, 0);
    draw();
  }
  picker.replaceChildren(...buttons);
  model.disabled = false;
  auto.hidden = false;
  updateControls();
  new ResizeObserver(resize).observe(canvas.parentElement);
  if (reduced.matches) progress = .41;
  resize();
})();
