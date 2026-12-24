// The controls in the corner of the brain: the whole brain, out and in, with a small brain that shows where you are.
// Changed from the brain-map skill for a brain inside a longer page: no addresses after # and no Back or Forward,
// because those would scroll and route the page around it. Keys work only while the brain has the focus.
import { outline } from "./brain.js";

const STEP = 1.6, HELD_STEP = 1.06, HELD_MS = 30, HOLD_AFTER_MS = 350, KEY_TURN_PX = 70;
const MOVES = [["out", "Zoom out", "\u2212", "M4 10h12"], ["in", "Zoom in", "+", "M4 10h12M10 4v12"]];

// atStart() says whether the brain shows its start page; reset() goes back to it.
export function makeMoves(box, name, atStart, reset) {
  box.innerHTML = `<button type="button" data-move="whole" title="Back to the whole brain (0)" aria-label="Back to the whole brain"><svg viewBox="0 0 36 28" aria-hidden="true"><path d="${outline()}"/><circle r="3.5"/></svg></button>`
    + MOVES.map(([k, t, keys, d]) => `<button type="button" data-move="${k}" title="${t} (${keys})" aria-label="${t}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg></button>`).join("") + "<a hidden></a>";
  const dot = box.querySelector("circle"), here = box.querySelector("a"), button = k => box.querySelector(`[data-move=${k}]`);
  let brain = null, route = null, looking = { exploring: false };

  function show() {
    const off = { whole: atStart() && !looking.exploring, out: looking.farthest, in: looking.nearest };
    // Not disabled, which would take the keyboard's place away from under it.
    for (const [k, v] of Object.entries(off)) button(k).setAttribute("aria-disabled", !!v);
    dot.style.opacity = looking.spot ? 1 : 0;
    if (looking.spot) dot.style.transform = `translate(${looking.spot[0]}px,${looking.spot[1]}px)`;
    here.hidden = looking.area === undefined;
    if (!here.hidden) { const l = name({ area: looking.area }); here.innerHTML = l.text; here.href = l.href; }
  }
  function move(kind) {
    if (button(kind).getAttribute("aria-disabled") === "true") return;
    if (kind === "in" || kind === "out") brain.zoom(kind === "in" ? STEP : 1 / STEP);
    if (kind === "whole") atStart() ? route() : reset();
  }

  // Zooming goes on for as long as its button is held.
  let timer = 0;
  box.onpointerdown = e => {
    const b = e.target.closest("[data-move=in], [data-move=out]");
    if (!b || e.button) return;
    b.setPointerCapture(e.pointerId);
    move(b.dataset.move);
    const more = () => { brain.zoom(b.dataset.move === "in" ? HELD_STEP : 1 / HELD_STEP); timer = setTimeout(more, HELD_MS); };
    timer = setTimeout(more, HOLD_AFTER_MS);
  };
  box.onpointerup = box.onpointercancel = box.onlostpointercapture = () => clearTimeout(timer);
  box.onclick = e => {
    const b = e.target.closest("[data-move]");
    if (b && (e.detail === 0 || !/^(in|out)$/.test(b.dataset.move))) move(b.dataset.move); // a press on those has already moved it
  };
  box.parentElement.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const kind = { "+": "in", "=": "in", "-": "out", "0": "whole" }[e.key], way = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (kind) { e.preventDefault(); move(kind); }
    if (way && e.target === box.parentElement) { e.preventDefault(); brain.turn(...way.map(v => v * KEY_TURN_PX)); } // elsewhere the arrows scroll the text
  });

  return {
    box,
    moved(v) { looking = v; show(); },
    // draw() shows the present page; call shown() after changing it.
    start(b, draw) { brain = b; route = draw; show(); route(); },
    shown() { show(); route(); },
  };
}
