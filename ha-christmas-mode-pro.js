/* HA Christmas Mode PRO 1.0.0
 * HACS dashboard resource / global frontend module.
 * Decorative only: overlays do not intercept input.
 */
(() => {
  if (window.__christmasPro) return;
  window.__christmasPro = true;

  const defaults = {
    enabled: true, season: true, climb: true, hang: true, hide: true,
    snow: true, lights: true, count: 6, flakes: 30, speed: 1, size: 40
  };
  const key = "ha-christmas-pro-v1";
  let cfg = { ...defaults };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(key) || "{}")); } catch (_) {}
  for (const k of Object.keys(defaults)) {
    if (typeof cfg[k] !== typeof defaults[k]) cfg[k] = defaults[k];
  }
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  cfg.count = clamp(cfg.count, 0, 15);
  cfg.flakes = clamp(cfg.flakes, 0, 100);
  cfg.speed = clamp(cfg.speed, 0.5, 2);
  cfg.size = clamp(cfg.size, 24, 72);
  const active = () => {
    const d = new Date();
    return cfg.enabled && (
      !cfg.season || d.getMonth() === 11 ||
      (d.getMonth() === 0 && d.getDate() <= 6)
    );
  };

  const elf = '<svg viewBox="0 0 40 54" aria-hidden="true">' +
    '<path d="M10 26L5 13M30 26L35 13" stroke="#777" stroke-width="5" stroke-linecap="round"/>' +
    '<g class="leg"><path d="M16 35L12 47H5M24 35L28 47H35" fill="none" stroke="#252525" stroke-width="5" stroke-linecap="round"/></g>' +
    '<rect x="10" y="24" width="20" height="15" rx="5" fill="#777"/>' +
    '<circle cx="20" cy="19" r="10" fill="#f2c39d"/>' +
    '<path d="M8 15Q10 4 29 1L32 15Z" fill="#bd2635"/>' +
    '<path d="M8 15H32" stroke="#a41c29" stroke-width="4"/>' +
    '<circle cx="16" cy="20" r="1.2"/><circle cx="24" cy="20" r="1.2"/>' +
    '<path d="M16 25Q20 28 24 25" fill="none" stroke="#823"/></svg>';

  const css = ':host{position:fixed;inset:0;pointer-events:none;z-index:8;overflow:hidden}' +
    '.frame{position:absolute;box-sizing:border-box;border-radius:14px}' +
    '.lit{border:2px dotted #f4c64e;animation:glow 1.8s infinite alternate;box-shadow:0 0 5px #e44}' +
    '.lit:after{content:"";position:absolute;inset:2px;border:2px dotted #49c981;border-radius:inherit;animation:glow 1.8s -.9s infinite alternate}' +
    '@keyframes glow{to{border-color:#e54b52;box-shadow:0 0 6px #4d8cff}}' +
    '.elf{position:absolute;width:var(--size);height:calc(var(--size)*1.35);filter:drop-shadow(0 2px 2px #0005)}' +
    '.elf svg{width:100%;height:100%}' +
    '.climb{right:-8px;animation:climb var(--duration) infinite linear}' +
    '.hang{left:30%;top:-4px;animation:hang var(--duration) infinite ease-in-out;transform-origin:top center}' +
    '.hide{left:0;top:30%;animation:hide var(--duration) infinite ease-in-out}' +
    '@keyframes climb{0%{top:calc(100% - var(--size)*1.35)}50%{top:0}100%{top:calc(100% - var(--size)*1.35)}}' +
    '@keyframes hang{0%,100%{transform:rotate(-15deg)}50%{transform:rotate(15deg)}}' +
    '@keyframes hide{0%,25%,100%{opacity:0;transform:translateX(-70%)}40%,70%{opacity:1;transform:translateX(0)}}' +
    '.leg{transform-origin:20px 35px;animation:step .45s infinite alternate}' +
    '@keyframes step{to{transform:rotate(20deg)}}' +
    '.snow{position:absolute;top:-25px;color:white;text-shadow:0 0 4px #789;animation:fall linear infinite}' +
    '@keyframes fall{to{transform:translate(45px,110vh)}}' +
    '@media(prefers-reduced-motion:reduce){*{animation:none!important}.elf,.snow{display:none}}';

  let host = null, root = null, frames = null;
  const entries = new Map();
  let route = "";

  function clear() {
    if (host) host.remove();
    host = null; root = null; frames = null;
    entries.clear();
  }
  function mount() {
    host = document.createElement("div");
    host.setAttribute("aria-hidden", "true");
    root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<style>' + css + '</style><div id="snow"></div><div id="frames"></div>';
    document.body.append(host);
    frames = root.querySelector("#frames");
    if (cfg.snow) {
      const snow = root.querySelector("#snow");
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < cfg.flakes; i++) {
        const s = document.createElement("span");
        s.className = "snow";
        s.textContent = "❄";
        s.style.cssText = 'left:' + (Math.random()*100) + 'vw;font-size:' +
          (8 + Math.random()*12) + 'px;animation-duration:' +
          ((7 + Math.random()*12)/cfg.speed) + 's;animation-delay:-' +
          (Math.random()*15) + 's;opacity:' + (.3 + Math.random()*.5);
        fragment.append(s);
      }
      snow.append(fragment);
    }
  }
  function scan(node, out) {
    for (const e of node.querySelectorAll("*")) {
      if (e.localName === "hui-root") out.views.push(e);
      if (e.localName === "ha-card") out.cards.push(e);
      if (e.shadowRoot) scan(e.shadowRoot, out);
    }
  }
  function update() {
    if (!active() || !document.body || document.hidden) { clear(); return; }
    const ha = document.querySelector("home-assistant");
    if (!ha) { clear(); return; }
    const out = { views: [], cards: [] };
    scan(ha.shadowRoot || ha, out);
    if (!out.views.length) { clear(); return; }
    if (route !== location.pathname) { clear(); route = location.pathname; }
    if (!host) mount();
    const visible = out.cards.filter(e => {
      const r = e.getBoundingClientRect();
      return r.width > 100 && r.height > 65 &&
        r.bottom > 0 && r.top < innerHeight &&
        r.right > 0 && r.left < innerWidth &&
        (!e.checkVisibility || e.checkVisibility());
    });
    const selected = new Set(visible.slice(0, 40));
    for (const [e, f] of entries) {
      if (!selected.has(e)) { f.remove(); entries.delete(e); }
    }
    const modes = ["climb", "hang", "hide"].filter(k => cfg[k]);
    let i = 0;
    for (const e of selected) {
      let f = entries.get(e);
      if (!f) {
        f = document.createElement("div");
        f.className = "frame";
        frames.append(f);
        entries.set(e, f);
      }
      f.classList.toggle("lit", cfg.lights);
      const mode = i < cfg.count && modes.length ? modes[i % modes.length] : "";
      if (f.dataset.mode !== mode) {
        f.replaceChildren();
        f.dataset.mode = mode;
        if (mode) {
          const n = document.createElement("div");
          n.className = "elf " + mode;
          n.style.cssText = '--size:' + cfg.size + 'px;--duration:' +
            ((mode === "hang" ? 3 : 8 + Math.random()*6)/cfg.speed) +
            's;animation-delay:-' + Math.random()*6 + 's';
          n.innerHTML = elf;
          f.append(n);
        }
      }
      const r = e.getBoundingClientRect();
      Object.assign(f.style, {
        left: r.left + "px", top: r.top + "px",
        width: r.width + "px", height: r.height + "px"
      });
      i++;
    }
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(cfg)); } catch (_) {}
    clear();
    update();
    window.dispatchEvent(new Event("christmas-pro-change"));
  }
  class ChristmasProCard extends HTMLElement {
    setConfig(c) { this.config = c; this.render(); }
    connectedCallback() {
      this.listener = () => this.render();
      window.addEventListener("christmas-pro-change", this.listener);
      this.render();
    }
    disconnectedCallback() {
      window.removeEventListener("christmas-pro-change", this.listener);
    }
    getCardSize() { return 7; }
    render() {
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      const labels = {
        enabled: "Aktivér Christmas Mode",
        season: "Kun 1. december – 6. januar",
        climb: "Klatrende nisser", hang: "Hængende nisser",
        hide: "Gemmenisser", snow: "Sne", lights: "Julelys"
      };
      this.shadowRoot.innerHTML =
        '<ha-card><style>.body{padding:18px}label{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:12px 0}' +
        'input{accent-color:var(--primary-color)}button{padding:9px;margin:5px;color:var(--primary-text-color);' +
        'background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:8px}' +
        'small{color:var(--secondary-text-color)}</style><div class="body"><h2>🎄 Christmas Mode PRO</h2>' +
        '<p>' + (active() ? "🟢 Aktiv" : "⚪ Inaktiv") + '</p>' +
        Object.entries(labels).map(([k,v]) =>
          '<label>' + v + '<input type="checkbox" data-k="' + k + '" ' +
          (cfg[k] ? "checked" : "") + '></label>').join("") +
        [["count","Antal nisser",0,15,1],["flakes","Snefnug",0,100,5],
          ["speed","Hastighed",.5,2,.1],["size","Nissestørrelse (px)",24,72,4]]
          .map(([k,v,min,max,step]) =>
            '<label>' + v + ': ' + cfg[k] + '<input type="range" data-k="' + k +
            '" min="' + min + '" max="' + max + '" step="' + step +
            '" value="' + cfg[k] + '"></label>').join("") +
        '<button id="test">Test nu</button><button id="reset">Nulstil</button>' +
        '<small>Indstillinger gemmes i denne browser.</small></div></ha-card>';
      this.shadowRoot.querySelectorAll("input").forEach(el => {
        el.onchange = () => {
          cfg[el.dataset.k] = el.type === "checkbox" ? el.checked : Number(el.value);
          save();
        };
      });
      this.shadowRoot.querySelector("#test").onclick = () => {
        cfg.enabled = true;
        cfg.season = false;
        save();
      };
      this.shadowRoot.querySelector("#reset").onclick = () => {
        cfg = { ...defaults };
        save();
      };
    }
  }
  if (!customElements.get("christmas-pro-card")) {
    customElements.define("christmas-pro-card", ChristmasProCard);
  }
  window.customCards = window.customCards || [];
  if (!window.customCards.some(c => c.type === "christmas-pro-card")) {
    window.customCards.push({
      type: "christmas-pro-card",
      name: "Christmas Mode PRO",
      description: "Indstil juleeffekter"
    });
  }
  setInterval(update, 1000);
  document.addEventListener("visibilitychange", update);
  update();
})();