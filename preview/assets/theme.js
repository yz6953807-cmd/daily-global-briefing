const TZ = "Asia/Shanghai";
const THEME_KEY = "globalBriefingTheme";
const DECOR_KEY = "globalBriefingDecor";
const SOUND_KEY = "globalBriefingSound";
const MOTION_KEY = "globalBriefingReduceMotion";

const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

function chinaParts(date = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-u-ca-chinese", { timeZone: TZ, month: "long", day: "numeric" });
  return Object.fromEntries(formatter.formatToParts(date).filter(part => part.type !== "literal").map(part => [part.type, part.value]));
}

export function autoTheme(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, month: "numeric", day: "numeric" }).formatToParts(now);
  const date = Object.fromEntries(parts.filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
  const month = date.month;
  const day = date.day;
  const lunar = chinaParts(now);
  const lunarMonth = String(lunar.month || "").toLowerCase();
  const lunarDay = Number(lunar.day || 0);
  if (month === 12 && day >= 20 && day <= 26) return "christmas";
  if ((month === 12 && day >= 29) || (month === 1 && day <= 3)) return "newyear";
  if (/first month|正月/i.test(lunarMonth) && lunarDay >= 1 && lunarDay <= 7) return "spring-festival";
  if (/first month|正月/i.test(lunarMonth) && lunarDay === 15) return "lantern";
  if (/eighth month|八月/i.test(lunarMonth) && lunarDay === 15) return "mid-autumn";
  if (month === 10 && day === 31) return "halloween";
  if ([3, 4, 5].includes(month)) return "spring";
  if ([6, 7, 8].includes(month)) return "summer";
  if ([9, 10, 11].includes(month)) return "autumn";
  return "winter";
}

export function initThemeEngine() {
  const body = document.body;
  const themeButton = document.getElementById("theme-button");
  const menu = document.getElementById("theme-menu");
  const select = document.getElementById("theme-select");
  const decor = document.getElementById("decor-toggle");
  const sound = document.getElementById("sound-toggle");
  const motion = document.getElementById("motion-toggle");
  const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const savedTheme = read(THEME_KEY, "auto");
  const savedDecor = read(DECOR_KEY, "on") !== "off";
  const savedSound = read(SOUND_KEY, "off") === "on";
  const savedMotion = read(MOTION_KEY, prefersReduced ? "on" : "off") === "on";
  const canvas = document.getElementById("seasonal-particles");
  const context = canvas?.getContext("2d");
  const palette = {
    spring: ["#9fd4b6", "#d7bbcb"], summer: ["#75c8d0", "#c5d8d0"], autumn: ["#d8a66d", "#b77753"], winter: ["#bdd3e1", "#e9e3d2"],
    christmas: ["#deb86c", "#a95c55"], newyear: ["#e6d18c", "#bcb2e0"], "spring-festival": ["#e4b66f", "#c85a4b"],
    lantern: ["#edbe70", "#cf7550"], "mid-autumn": ["#e2d394", "#8ebdd0"], halloween: ["#bc8dc7", "#d89b59"]
  };
  let particles = [];
  let animationFrame = 0;
  let lastFrame = 0;
  let themeNow = "winter";
  let decorNow = true;
  let motionNow = savedMotion;

  function resizeCanvas() {
    if (!canvas || !context) return;
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(bounds.width * ratio));
    canvas.height = Math.max(1, Math.round(bounds.height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(matchMedia("(max-width: 700px)").matches ? 9 : 23, Math.floor(bounds.width / 42));
    particles = Array.from({ length: count }, (_, index) => ({ x: Math.random() * bounds.width, y: Math.random() * bounds.height, size: .7 + Math.random() * 2, phase: Math.random() * Math.PI * 2, speed: .16 + Math.random() * .28, color: palette[themeNow]?.[index % 2] || "#9fc5bb", kind: themeNow }));
    draw(0, true);
  }

  function draw(timestamp = 0, staticFrame = false) {
    if (!canvas || !context || !decorNow || document.hidden) return;
    if (!staticFrame && timestamp - lastFrame < 32) { animationFrame = requestAnimationFrame(draw); return; }
    lastFrame = timestamp;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      const drift = motionNow || staticFrame ? 0 : Math.sin(timestamp / 2200 + particle.phase) * 5;
      if (!motionNow && !staticFrame) particle.y = (particle.y + particle.speed) % (height + 5);
      context.save();
      context.translate(particle.x + drift, particle.y);
      context.globalAlpha = .32 + Math.sin(particle.phase + timestamp / 2500) * .1;
      context.fillStyle = particle.color;
      if (["spring", "autumn"].includes(particle.kind)) {
        context.rotate(Math.sin(particle.phase + timestamp / 1500) * .55);
        context.beginPath();
        context.ellipse(0, 0, particle.size * 1.25, particle.size * .62, 0, 0, Math.PI * 2);
        context.fill();
      } else if (["christmas", "newyear", "spring-festival", "lantern", "mid-autumn", "halloween"].includes(particle.kind)) {
        context.beginPath();
        context.arc(0, 0, particle.size, 0, Math.PI * 2);
        context.fill();
      } else {
        context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
      }
      context.restore();
    }
    if (!motionNow && !staticFrame) animationFrame = requestAnimationFrame(draw);
  }

  function renderBunny(theme, enabled) {
    const bunny = document.getElementById("briefingBunny");
    if (!bunny) return;
    bunny.dataset.seasonTheme = theme;
    let accessory = bunny.querySelector(".bunny-season-accessory");
    if (!enabled) { accessory?.remove(); return; }
    if (!accessory) {
      accessory = document.createElement("span");
      accessory.className = "bunny-season-accessory";
      accessory.setAttribute("aria-hidden", "true");
      bunny.appendChild(accessory);
    }
    accessory.textContent = ({ spring: "✿", summer: "◌", autumn: "🍂", winter: "✦", christmas: "❄", newyear: "✧", "spring-festival": "福", lantern: "灯", "mid-autumn": "☾", halloween: "☽" })[theme] || "✦";
  }

  function configureParticles(theme, decor, reduceMotion) {
    themeNow = theme;
    decorNow = decor;
    motionNow = reduceMotion;
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    renderBunny(theme, decor);
    if (!canvas || !context) return;
    canvas.hidden = !decor;
    if (!decor) { context.clearRect(0, 0, canvas.width, canvas.height); return; }
    resizeCanvas();
    if (!motionNow && !document.hidden) animationFrame = requestAnimationFrame(draw);
  }

  function paintTheme() {
    const chosen = select.value === "auto" ? autoTheme() : select.value;
    body.dataset.theme = chosen;
    body.dataset.decor = decor.checked ? "on" : "off";
    body.classList.toggle("reduce-motion", motion.checked);
    decor.setAttribute("aria-label", decor.checked ? "关闭环境装饰" : "开启环境装饰");
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: chosen, decor: decor.checked, reduceMotion: motion.checked } }));
    configureParticles(chosen, decor.checked, motion.checked);
  }

  select.value = savedTheme;
  decor.checked = savedDecor;
  sound.checked = savedSound;
  motion.checked = savedMotion;
  themeButton.addEventListener("click", () => {
    const isOpen = !menu.hidden;
    menu.hidden = isOpen;
    themeButton.setAttribute("aria-expanded", String(!isOpen));
  });
  select.addEventListener("change", () => { write(THEME_KEY, select.value); paintTheme(); });
  decor.addEventListener("change", () => { write(DECOR_KEY, decor.checked ? "on" : "off"); paintTheme(); });
  motion.addEventListener("change", () => { write(MOTION_KEY, motion.checked ? "on" : "off"); paintTheme(); });
  sound.addEventListener("change", () => write(SOUND_KEY, sound.checked ? "on" : "off"));
  document.addEventListener("pointerdown", event => {
    if (!menu.hidden && !menu.contains(event.target) && event.target !== themeButton) {
      menu.hidden = true;
      themeButton.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("bunnyready", () => renderBunny(body.dataset.theme, decor.checked));
  window.addEventListener("resize", resizeCanvas, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && animationFrame) { cancelAnimationFrame(animationFrame); animationFrame = 0; }
    else if (!document.hidden && decorNow && !motionNow && !animationFrame) animationFrame = requestAnimationFrame(draw);
  });
  paintTheme();
  setInterval(() => { if (select.value === "auto") paintTheme(); }, 60_000);
  return { getSoundEnabled: () => sound.checked, getTheme: () => body.dataset.theme };
}

export function playSoftTone(enabled, frequency = 520) {
  if (!enabled) return;
  try {
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.14);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.15);
    oscillator.onended = () => context.close();
  } catch {}
}
