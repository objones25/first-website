// The pieces run in iframes, which the recorder's clock doesn't reach by itself.
export const patch = `{ const step = window.__step; window.__step = ms => { step(ms); for (const f of document.querySelectorAll("iframe")) f.contentWindow?.__step?.(ms); }; }`;
const real = ms => new Promise(r => setTimeout(r, ms));
export default { dashboard: async h => {
  await h.open("gallery/index.html?theme=swiss", ".shell__themes button");
  const piece = n => h.js(`{ const b = [...document.querySelectorAll(".browse__list button")].find(b => b.piece.name === "${n}"); if (!b) throw new Error("no ${n}"); b.scrollIntoView({ block: "center" }); b.click(); }`);
  const theme = n => h.js(`document.querySelector('.shell__themes [data-theme="${n}"], .shell__themes [title="${n}"], .shell__themes [aria-label*="${n}"]').click()`);
  const settle = async s => { for (let i = 0; i < 8; i++) { await real(150); await h.warm(s / 8); } };
  await piece("creature-octopus"); await settle(3); await h.sec(2.6);
  for (const [t, p] of [["blueprint", "elevation-plate"], ["nocturne", "split-flap"], ["riso", "riso-overprint"]]) {
    await theme(t); await h.sec(.9); await piece(p); await settle(.3); await h.sec(2.4);
  }
  await theme("swiss"); await h.sec(.7); await piece("creature-octopus"); await settle(.2); await h.sec(.5);
} };
