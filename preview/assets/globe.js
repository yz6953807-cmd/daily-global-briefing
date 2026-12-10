const hubs = [
  { lat: 40.7128, lng: -74.006, name: "纽约 · NYSE / NASDAQ" },
  { lat: 51.5072, lng: -0.1276, name: "伦敦 · LSE" },
  { lat: 22.3193, lng: 114.1694, name: "香港 · HKEX" },
  { lat: 35.6762, lng: 139.6503, name: "东京 · TSE" }
];

const colorFor = layer => layer === "official_raw" ? "#82c9b1" : layer === "market_view" ? "#dbb66f" : "#78c2ce";
const coords = item => item.eventLocation && Number.isFinite(Number(item.eventLocation.lat)) && Number.isFinite(Number(item.eventLocation.lng)) ? item.eventLocation : null;

function appendScript() {
  return new Promise((resolve, reject) => {
    if (window.Globe) return resolve(window.Globe);
    const script = document.createElement("script");
    script.src = new URL("./globe.gl.min.js", import.meta.url).href;
    script.async = true;
    script.onload = () => window.Globe ? resolve(window.Globe) : reject(new Error("Globe.gl loaded without the Globe constructor"));
    script.onerror = () => reject(new Error("Globe.gl CDN unavailable"));
    document.head.appendChild(script);
  });
}

export async function createGlobe(onSelect) {
  const mount = document.getElementById("globe-mount");
  const fallback = document.getElementById("globe-fallback");
  let globe = null;
  let lightweight = false;
  let fallbackRotation = 0;
  let fallbackScale = 1;
  let fallbackDrag = null;
  let currentItems = [];
  let currentFilter = "all";

  function drawFallback(items = currentItems, filter = currentFilter) {
    fallback.replaceChildren();
    fallback.hidden = false;
    mount.hidden = true;
    fallback.classList.add("is-active");
    const map = document.createElement("div");
    map.className = "fallback-map";
    map.style.transform = `translateX(${fallbackRotation}px) scale(${fallbackScale})`;
    fallback.appendChild(map);
    const size = fallback.getBoundingClientRect().width;
    const layerItems = items.filter(item => filter === "all" || item.layer === filter);
    for (const item of layerItems) {
      const point = coords(item);
      if (!point) continue;
      const longitude = ((Number(point.lng) + fallbackRotation / size * 360 + 540) % 360) - 180;
      const x = (longitude + 180) / 360;
      const y = (90 - Number(point.lat)) / 180;
      if (x < 0.12 || x > 0.88 || y < .1 || y > .9) continue;
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "fallback-event-point";
      dot.style.left = `${x * 100}%`;
      dot.style.top = `${y * 100}%`;
      dot.style.setProperty("--point-color", colorFor(item.layer));
      dot.title = `${item.title} · ${point.name || "来源坐标"}`;
      dot.setAttribute("aria-label", `打开新闻：${item.title}`);
      dot.addEventListener("click", () => onSelect(item));
      fallback.appendChild(dot);
    }
  }

  function installFallback() {
    lightweight = true;
    document.body.classList.add("low-performance");
    drawFallback();
    fallback.addEventListener("pointerdown", event => {
      if (event.target.closest("button")) return;
      fallbackDrag = { x: event.clientX, rotation: fallbackRotation };
      fallback.setPointerCapture?.(event.pointerId);
    });
    fallback.addEventListener("pointermove", event => {
      if (!fallbackDrag) return;
      fallbackRotation = fallbackDrag.rotation + event.clientX - fallbackDrag.x;
      drawFallback();
    });
    const end = () => { fallbackDrag = null; };
    fallback.addEventListener("pointerup", end);
    fallback.addEventListener("pointercancel", end);
    fallback.addEventListener("wheel", event => {
      event.preventDefault();
      fallbackScale = Math.max(.9, Math.min(1.32, fallbackScale + (event.deltaY < 0 ? .04 : -.04)));
      drawFallback();
    }, { passive: false });
    return { setData, setLightweight, isLightweight: () => lightweight, focus: () => {}, destroy: () => {} };
  }

  function setData(items = [], filter = "all") {
    currentItems = items;
    currentFilter = filter;
    const points = items.filter(item => coords(item) && (filter === "all" || item.layer === filter));
    document.getElementById("globe-empty").hidden = points.length !== 0;
    if (lightweight || !globe) return drawFallback(items, filter);
    globe.pointsData(points).pointLat(item => Number(item.eventLocation.lat)).pointLng(item => Number(item.eventLocation.lng))
      .pointAltitude(.026).pointRadius(item => item.layer === "official_raw" ? .16 : .12)
      .pointColor(item => colorFor(item.layer)).pointLabel(item => `<strong>${escapeHtml(item.title)}</strong><br>${escapeHtml(item.eventLocation.name || "来源提供的地点")}`);
    const arcs = [];
    for (const item of points) {
      for (const connection of item.connections || []) {
        const from = connection.from;
        const to = connection.to;
        if (from && to && [from.lat, from.lng, to.lat, to.lng].every(value => Number.isFinite(Number(value)))) {
          arcs.push({ startLat: Number(from.lat), startLng: Number(from.lng), endLat: Number(to.lat), endLng: Number(to.lng), color: colorFor(item.layer), label: item.title });
        }
      }
    }
    globe.arcsData(arcs).arcStartLat(arc => arc.startLat).arcStartLng(arc => arc.startLng).arcEndLat(arc => arc.endLat).arcEndLng(arc => arc.endLng)
      .arcColor(arc => arc.color).arcDashLength(.24).arcDashGap(.72).arcDashAnimateTime(1800).arcStroke(.35);
  }

  function setLightweight(on) {
    if (on && !lightweight) {
      if (globe) { globe._destructor?.(); globe = null; }
      installFallback();
    } else if (!on && lightweight) {
      window.location.reload();
    }
  }

  try {
    const smallDevice = Number(navigator.deviceMemory || 8) <= 2 || localStorage.getItem("globalBriefingLightweight") === "on";
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (smallDevice || reduced) throw new Error("low-resource display mode");
    const Globe = await appendScript();
    globe = Globe()(mount)
      .globeImageUrl(new URL("./earth-blue-marble.jpg", import.meta.url).href)
      .backgroundColor("rgba(0,0,0,0)")
      .showAtmosphere(true).atmosphereColor("#70c3b4").atmosphereAltitude(.12)
      .showGraticules(true)
      .arcDashInitialGap(() => Math.random()).arcsTransitionDuration(350)
      .labelsData(hubs).labelLat(hub => hub.lat).labelLng(hub => hub.lng).labelText(hub => hub.name)
      .labelSize(0.48).labelDotRadius(.12).labelColor(() => "rgba(210,229,218,.56)").labelResolution(2)
      .enablePointerInteraction(true);
    globe.pointOfView({ lat: 19, lng: 14, altitude: 1.88 }, 0);
    await applyDaylight(globe, new Date());
    window.setInterval(() => applyDaylight(globe, new Date()), 5 * 60 * 1000);
    const controls = globe.controls();
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = .22;
    controls.enableDamping = true;
    controls.dampingFactor = .075;
    controls.minDistance = 130;
    controls.maxDistance = 460;
    const resize = () => {
      if (!globe) return;
      const size = mount.getBoundingClientRect().width;
      globe.width(size).height(size);
    };
    new ResizeObserver(resize).observe(mount);
    resize();
    document.addEventListener("themechange", event => {
      const accent = getComputedStyle(document.body).getPropertyValue("--theme-accent").trim();
      globe?.atmosphereColor(accent);
    });
    document.addEventListener("visibilitychange", () => { if (globe) globe.controls().autoRotate = !document.hidden && !document.body.classList.contains("reduce-motion"); });
    document.addEventListener("motionchange", event => { if (globe) globe.controls().autoRotate = !event.detail.reduceMotion; });
    const api = { setData, setLightweight, isLightweight: () => lightweight, focus: item => { const point = coords(item); if (point && globe) globe.pointOfView({ lat: Number(point.lat), lng: Number(point.lng), altitude: 1.48 }, 850); }, destroy: () => globe?._destructor?.() };
    setData();
    return api;
  } catch (error) {
    document.body.dataset.globeMode = "fallback";
    document.body.dataset.globeError = error?.stack || String(error);
    document.getElementById("feed-state").classList.toggle("is-error", error.message !== "low-resource display mode");
    return installFallback();
  }
}

function escapeHtml(text) {
  return String(text || "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
import { applyDaylight } from "./daynight.js";

