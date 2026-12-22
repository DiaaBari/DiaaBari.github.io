// Source rectangles share the same foot line within each row.
const motion = (() => {
  const actors = { bird: "art/wings.webp", hero: "art/steps.webp" };
  const sequences = {
    walk: ["hero", [0, 1, 2, 3, 4, 5], 900],
    joy: ["hero", [6, 6, 7, 7, 7, 7, 6, 7, 7], 1350],
    wave: ["bird", [0, 1, 2, 1, 2, 1, 0, 0], 1200],
    point: ["bird", [0, 1, 1, 1, 1, 1, 0], 1400],
    fly: ["bird", [3, 4, 5, 4], 420],
    cheer: ["bird", [6, 7, 8, 8, 7, 6, 7, 8, 8, 7, 6], 1320],
  };
  const loaded = new Map();
  function load(key) {
    if (!loaded.has(key)) {
      const img = new Image();
      img.src = actors[key];
      loaded.set(
        key,
        img.decode().then(() => img),
      );
    }
    return loaded.get(key);
  }
  function draw(ctx, img, key, id) {
    const bird = key === "bird";
    const w = 418,
      h = bird ? 418 : 470;
    const x = (id % (bird ? 3 : 4)) * w,
      y = Math.floor(id / (bird ? 3 : 4)) * h;
    // Align the bird's eyes for the perched poses, boots for the walk.
    const dx = bird
      ? [-32, -18, 7, -7, 10, 0, 0, 0, 0][id]
      : [-15, 8, -8, -14, 0, 0, 0, 0][id];
    const dy = bird ? (id === 3 ? -12 : 0) : id < 4 ? 16 : 0;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, x, y, w, h, dx, dy, w, h);
  }
  function play(target, name, cycles = 1, allowMotion = false) {
    const [key, frames, duration] = sequences[name];
    const canvas = document.createElement("canvas");
    canvas.width = 418;
    canvas.height = key === "bird" ? 418 : 470;
    canvas.className = "motion " + name;
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    const fallback = target.querySelector("img.actor");
    target.querySelector("canvas.motion")?.remove();
    if (fallback) fallback.hidden = false;
    target.append(canvas);
    const reduced = () =>
      document.body.classList.contains("still") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!allowMotion && reduced()) {
      canvas.remove();
      return;
    }
    load(key)
      .then((img) => {
        if (!canvas.isConnected) return;
        if (fallback) fallback.hidden = true;
        let start, previous;
        function tick(now) {
          if (!canvas.isConnected) return;
          start ??= now;
          const elapsed = now - start;
          if ((!allowMotion && reduced()) || elapsed >= duration * cycles) {
            if (fallback) fallback.hidden = false;
            canvas.remove();
            return;
          }
          const pos = Math.floor(
            ((elapsed % duration) * frames.length) / duration,
          );
          if (previous !== pos) {
            draw(ctx, img, key, frames[pos]);
            previous = pos;
          }
          if (name === "walk" || name === "fly") {
            if (cycles === Infinity) {
              const leg = elapsed / (name === "walk" ? 2400 : 1550);
              const reverse = Math.floor(leg) % 2 === 1;
              const position = reverse ? 1 - leg % 1 : leg % 1;
              canvas.style.left = 5 + position * 90 + "%";
              canvas.style.transform = "translateX(-" + position * 100 + "%) scaleX(" + (reverse ? -1 : 1) + ")";
            } else {
              canvas.style.left = -20 + elapsed / (duration * cycles) * 42 + "%";
            }
          }
          requestAnimationFrame(tick);
        }
        tick(performance.now());
      })
      .catch(() => {
        canvas.remove();
        if (fallback) fallback.hidden = false;
      });
  }
  return { play };
})();
