// Paint Excalidraw-style hand-drawn shapes behind every [data-sketch] element using rough.js.
// data-sketch = "rect" | "ellipse" | "underline" | "highlight";  data-fill = colour;  data-style = rough fillStyle.
(function () {
  const INK = "#1e1e1e";
  const NS = "http://www.w3.org/2000/svg";

  function seedFor(el) {
    if (!el.dataset.seed) el.dataset.seed = String(1 + Math.floor(Math.random() * 100000));
    return Number(el.dataset.seed);
  }

  function paint(el) {
    let svg = el.querySelector(":scope > svg.rough");
    if (!svg) {
      svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "rough");
      svg.setAttribute("aria-hidden", "true");
      el.prepend(svg);
    }
    const w = el.offsetWidth + 12, h = el.offsetHeight + 12;
    if (w < 14 || h < 14) return;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    const kind = el.dataset.sketch || "rect";
    const fill = el.dataset.fill;
    const opts = {
      seed: seedFor(el), roughness: Number(el.dataset.rough || 1.3), bowing: 1.2,
      stroke: el.dataset.stroke || INK, strokeWidth: Number(el.dataset.width || 1.6),
      fill: fill || undefined, fillStyle: el.dataset.style || "hachure",
      hachureGap: Number(el.dataset.gap || 7), fillWeight: 1.1, hachureAngle: -41,
    };
    let node;
    if (kind === "ellipse") node = rc.ellipse(w / 2, h / 2, w - 8, h - 8, opts);
    else if (kind === "underline") node = rc.curve([[6, h - 6], [w * 0.35, h - 9], [w * 0.7, h - 4], [w - 6, h - 8]], { ...opts, fill: undefined, strokeWidth: 2.6, stroke: el.dataset.stroke || "#1971c2" });
    else if (kind === "highlight") node = rc.rectangle(4, h * 0.42, w - 8, h * 0.5, { ...opts, stroke: "none", fillStyle: "solid", roughness: 2.2 });
    else node = rc.rectangle(6, 6, w - 12, h - 12, opts);
    svg.appendChild(node);
  }

  function doodleArrows() {
    document.querySelectorAll("svg.doodle").forEach((svg) => {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      const rc = rough.svg(svg);
      const o = { stroke: svg.dataset.stroke || "#e8590c", strokeWidth: 2.2, roughness: 1.4, seed: Number(svg.dataset.seed || 7) };
      svg.appendChild(rc.curve([[4, 10], [40, 6], [78, 22], [104, 52]], o));
      svg.appendChild(rc.line(104, 52, 88, 48, o));
      svg.appendChild(rc.line(104, 52, 102, 36, o));
    });
  }

  function paintAll() {
    document.querySelectorAll("[data-sketch]").forEach(paint);
    doodleArrows();
  }

  function start() {
    if (!window.rough) return; // plain page still works without the sketches
    paintAll();
    const ro = new ResizeObserver((entries) => entries.forEach((e) => paint(e.target)));
    document.querySelectorAll("[data-sketch]").forEach((el) => ro.observe(el));
    // Excalidraw-like "wiggle": buttons get a fresh hand-drawn outline on hover
    document.querySelectorAll(".btn[data-sketch]").forEach((b) => {
      b.addEventListener("mouseenter", () => { b.dataset.seed = ""; paint(b); });
    });
    if (document.fonts) document.fonts.ready.then(paintAll);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
