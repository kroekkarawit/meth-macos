// The page's interactive layer, served as /app.js. It is a preview only: it never
// talks to anything, stores nothing and changes nothing on the visitor's Mac.

import { syringeSVG, MODES, barColors } from "./shared.js";

function main(MODES, syringeSVG, barColors) {
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var state = { mode: "high", dur: 3600, left: 3573 };
  var auto = !reduce;
  var order = ["sober", "bump", "high", "overdose"];

  function two(n) { return (n < 10 ? "0" : "") + n; }
  function clock(s) {
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return h ? h + ":" + two(m) + ":" + two(x) : m + ":" + two(x);
  }
  function compact(s) {
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return h ? h + ":" + two(m) : Math.max(1, m) + "m";
  }
  function timed() { return state.mode !== "sober" && state.dur > 0; }

  function setText(key, value) { $$('[data-k="' + key + '"]').forEach(function (el) { el.textContent = value; }); }

  function renderTime() {
    var m = MODES[state.mode];
    var leftLong = state.mode === "sober" ? "Off" : timed() ? clock(state.left) + " left" : "No time limit";
    setText("time", leftLong);
    setText("left", state.mode === "sober" ? "—" : timed() ? clock(state.left) : "∞");
    setText("status", state.mode === "sober" ? "Mac sleeps as usual" : m.name + " · " + (timed() ? clock(state.left) + " left" : "no time limit"));
    $$(".bar-item.live").forEach(function (el) {
      var c = barColors(state.mode);
      el.innerHTML = syringeSVG(m.fill, c.ink, c.liquid, 1.7) + (timed() ? "<b>" + compact(state.left) + "</b>" : "");
    });
  }

  function apply() {
    var m = MODES[state.mode];
    $$("[data-hero]").forEach(function (ring) {
      ring.setAttribute("data-mode", state.mode);
      var liq = ring.querySelector(".liq"), ink = ring.querySelector(".ink");
      if (liq) { liq.style.transform = "scaleX(" + m.fill + ")"; liq.setAttribute("fill", m.liquid); }
      if (ink) { ink.setAttribute("stroke", m.ink); ink.setAttribute("fill", m.ink); }
    });
    setText("mac", m.mac); setText("display", m.display); setText("name", m.name);
    setText("equiv", m.equiv); setText("say", m.say);
    $$(".dots [data-set], .chips [data-set]").forEach(function (b) {
      var on = b.getAttribute("data-set") === state.mode;
      b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false");
    });
    $$(".pr").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-set") === state.mode); });
    $$(".seg button").forEach(function (b) { b.classList.toggle("on", +b.getAttribute("data-dur") === state.dur); });
    renderTime();
  }

  function choose(mode, fromPopover) {
    // Like the app: clicking the active mode again turns it off.
    if (fromPopover && mode === state.mode && mode !== "sober") mode = "sober";
    if (mode !== state.mode) state.left = state.dur || 0;
    state.mode = mode;
    apply();
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-set], [data-dur]");
    if (!b) return;
    auto = false;
    if (b.hasAttribute("data-dur")) {
      state.dur = +b.getAttribute("data-dur");
      state.left = state.dur;
      apply();
    } else {
      choose(b.getAttribute("data-set"), b.classList.contains("pr"));
    }
  });

  // Hero autoplay: walk through the modes until the visitor takes over.
  var step = order.indexOf(state.mode);
  setInterval(function () {
    if (!auto || document.hidden) return;
    step = (step + 1) % order.length;
    state.mode = order[step];
    state.left = state.dur || 0;
    apply();
  }, 2800);

  setInterval(function () {
    if (!timed()) return;
    state.left -= 1;
    if (state.left <= 0) { state.mode = "sober"; apply(); return; }
    renderTime();
  }, 1000);

  // Fade sections in as they scroll into view.
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  apply();
}

// Wrangler's bundler (esbuild keepNames) inserts __name(fn, "name") calls into these
// function bodies; give the browser a no-op so the serialized source still runs.
export const CLIENT_JS =
  "var __name = function (f) { return f; };\n(" + main.toString() + ")(" + JSON.stringify(MODES) + "," + syringeSVG.toString() + "," + barColors.toString() + ");\n";
