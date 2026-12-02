// Shared between the Worker (server render) and the page script (client.js embeds
// syringeSVG's source). Keep syringeSVG self-contained: no closures, no imports.

/**
 * The Meth syringe, same geometry as Meth/UI/SyringeGlyph.swift (24-unit design space,
 * needle bottom-left, plunger top-right). `fill` 0…1 is the liquid level.
 */
export function syringeSVG(fill, ink, liquid, lw) {
  var f = Math.max(0, Math.min(1, fill));
  var t = lw * 0.5;
  var ticks = "";
  for (var x = -3.6; x <= 2.41; x += 2) ticks += "M" + x.toFixed(1) + " -2.9V-1.4";
  return '<svg class="syr" viewBox="-12 -12 24 24" role="img" aria-label="Meth syringe" stroke-linecap="round" stroke-linejoin="round">' +
    '<g transform="rotate(-45)">' +
    '<rect class="liq" x="' + (-5.8 + t) + '" y="' + (-2.9 + t) + '" width="' + (10.6 - lw) + '" height="' + (5.8 - lw) + '" rx=".8" fill="' + liquid + '" ' +
      'style="transform-box:fill-box;transform-origin:0 50%;transform:scaleX(' + f + ')"/>' +
    '<g class="ink" stroke="' + ink + '" fill="' + ink + '">' +
      '<path d="M-11.6 0H-7.2" fill="none" stroke-width="' + lw + '"/>' +
      '<rect x="-7.4" y="-1.25" width="1.6" height="2.5" stroke="none"/>' +
      '<rect x="-5.8" y="-2.9" width="10.6" height="5.8" rx="1.2" fill="none" stroke-width="' + lw + '"/>' +
      '<path d="' + ticks + '" fill="none" stroke-width="' + (lw * 0.55) + '"/>' +
      '<rect x="4.8" y="-4.6" width="1.5" height="9.2" rx=".6" stroke="none"/>' +
      '<rect x="6.3" y="-.8" width="3.6" height="1.6" stroke="none"/>' +
      '<rect x="9.9" y="-3.1" width="1.6" height="6.2" rx=".6" stroke="none"/>' +
    '</g></g></svg>';
}

/** Mode facts shown on the page. Colors are for the light hero; the menu bar uses white. */
export const MODES = {
  sober: {
    name: "Sober", fill: 0, ink: "#aeaeb2", liquid: "#aeaeb2",
    mac: "Sleeps as usual", display: "Sleeps as usual", equiv: "pmset defaults",
    say: "Nothing held. Your Mac sleeps exactly as it always did.",
  },
  bump: {
    name: "Bump", fill: 0.4, ink: "#1d1d1f", liquid: "#0071e3",
    mac: "Stays awake", display: "May sleep", equiv: "caffeinate -i",
    say: "Downloads finish. Builds finish. The screen can rest.",
  },
  high: {
    name: "High", fill: 1, ink: "#1d1d1f", liquid: "#0071e3",
    mac: "Stays awake", display: "Stays on", equiv: "caffeinate -di",
    say: "Awake and bright. Perfect for dashboards and long reads.",
  },
  overdose: {
    name: "Overdose", fill: 1, ink: "#1d1d1f", liquid: "#ff9500",
    mac: "Awake, lid closed", display: "Stays on", equiv: "pmset disablesleep 1",
    say: "Even with the lid closed. Time-limited, and always restored.",
  },
};

/** White template look of the menu bar icon; Overdose keeps its orange. */
export function barColors(mode) {
  const ink = mode === "sober" ? "rgba(255,255,255,.5)" : "#fff";
  return { ink, liquid: mode === "overdose" ? "#ff9f0a" : ink };
}
