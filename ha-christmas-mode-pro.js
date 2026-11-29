/* HA Christmas Mode PRO 1.4.0
 * HACS dashboard resource / global frontend module.
 * Decorative only: overlays do not intercept input.
 */
(() => {
  if (window.__christmasPro) return;
  window.__christmasPro = true;

  const defaults = {
    enabled: true, season: true, climb: true, hang: true, hide: true,
    snow: true, lights: true, count: 6, flakes: 30, speed: 1, size: 40, bulbSize: 7, placement: "both", allCards: true, cardCount: 5, garland: true, startDate: "2026-12-01", endDate: "2027-01-06"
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
  cfg.bulbSize = clamp(cfg.bulbSize > 14 ? 7 : cfg.bulbSize, 3, 14);
  cfg.cardCount = clamp(cfg.cardCount, 0, 15);
  if (!["both","cards","dashboard"].includes(cfg.placement)) cfg.placement = "both";
  // Annual recurring dates; the year in the date pickers is ignored.
  // Cross-year ranges (e.g. Dec 1 - Jan 6) are supported.
  const validDay = v => /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v) &&
    !Number.isNaN(new Date(v + "T12:00:00").getTime()) &&
    new Date(v + "T12:00:00").getMonth() + 1 === Number(v.slice(5,7));
  const active = () => {
    if (!cfg.enabled) return false;
    if (!cfg.season) return true;
    const start = validDay(cfg.startDate) ? cfg.startDate.slice(5) : "12-01";
    const end = validDay(cfg.endDate) ? cfg.endDate.slice(5) : "01-06";
    const d = new Date();
    const today = String(d.getMonth() + 1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
    return start <= end ? today >= start && today <= end : today >= start || today <= end;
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

  const css = ':host{position:fixed;inset:0;pointer-events:none;z-index:999;overflow:hidden}' +
    '.snow{position:absolute;top:-25px;color:white;text-shadow:0 0 4px #789;animation:fall linear infinite}' +
    '@keyframes fall{to{transform:translate(45px,110vh)}}' +
    '.bulb{position:absolute;z-index:2;width:var(--bulb);height:var(--bulb);border-radius:50%;background:currentColor;box-shadow:0 0 4px 1px currentColor,0 0 9px currentColor;animation:twinkle 2.2s infinite alternate ease-in-out}' +
    '@keyframes twinkle{0%{opacity:.55;filter:brightness(.8)}100%{opacity:1;filter:brightness(1.3)}}' +
    '.garland{position:absolute;z-index:1;box-sizing:border-box;overflow:hidden;filter:drop-shadow(0 2px 2px #001a0d99)}' +
    '.garland.horizontal{height:28px;width:100%}' +
    '.garland.vertical{width:28px;height:100%}' +
    '.garland svg{display:block;width:100%;height:100%}' +
    '.elf{position:absolute;width:var(--size);height:calc(var(--size)*1.35);filter:drop-shadow(0 2px 2px #0008)}' +
    '.elf svg{width:100%;height:100%}' +
    '.edge-left{animation:up var(--duration) infinite linear}' +
    '.edge-right{animation:down var(--duration) infinite linear}' +
    '.wander{animation:across var(--duration) infinite linear}' +
    '.hang{top:0;animation:hang var(--duration) infinite ease-in-out;transform-origin:top center}' +
    '.peek{animation:peek var(--duration) infinite ease-in-out}' +
    '@keyframes up{0%{top:105%}100%{top:-20%}}' +
    '@keyframes down{0%{top:-20%}100%{top:105%}}' +
    '@keyframes across{0%{left:-15%}50%{left:100%}51%{transform:scaleX(-1)}100%{left:-15%;transform:scaleX(-1)}}' +
    '@keyframes hang{0%,100%{transform:rotate(-20deg)}50%{transform:rotate(20deg)}}' +
    '@keyframes peek{0%,20%,100%{transform:translateY(-85%);opacity:0}35%,75%{transform:translateY(0);opacity:1}}' +
    '.card-frame{position:absolute;box-sizing:border-box;overflow:visible}' +
    '.card-climb{right:-5px;animation:card-climb var(--duration) infinite linear}' +
    '.card-hang{left:28%;top:-4px;animation:hang var(--duration) infinite ease-in-out;transform-origin:top center}' +
    '.card-peek{left:-3px;top:45%;animation:card-peek var(--duration) infinite ease-in-out}' +
    '@keyframes card-climb{0%{top:calc(100% - var(--size)*1.35)}50%{top:-6%}100%{top:calc(100% - var(--size)*1.35)}}' +
    '@keyframes card-peek{0%,20%,100%{transform:translateX(-80%);opacity:0}35%,75%{transform:translateX(0);opacity:1}}' +
    '.leg{transform-origin:20px 35px;animation:step .45s infinite alternate}' +
    '@keyframes step{to{transform:rotate(20deg)}}' +
    '@media(prefers-reduced-motion:reduce){.elf,.snow{display:none}.bulb{animation:none}}';

  let host = null, root = null;
  let route = "";
  let displayWidth = 0, displayHeight = 0;
  const cardFrames = new Map();

  function clear() {
    if (host) host.remove();
    host = null; root = null;
    cardFrames.clear();
  }
  function mount() {
    host = document.createElement("div");
    host.setAttribute("aria-hidden", "true");
    root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<style>' + css + '</style><div id="snow"></div><div id="lights"></div><div id="elves"></div><div id="card-elves"></div>';
    document.body.append(host);
    displayWidth = innerWidth; displayHeight = innerHeight;
    if (cfg.snow) {
      const snow = root.querySelector("#snow");
      const frag = document.createDocumentFragment();
      for (let i = 0; i < cfg.flakes; i++) {
        const f = document.createElement("span");
        f.className = "snow";
        f.textContent = "❄";
        f.style.cssText = 'left:' + (Math.random()*100) + 'vw;font-size:' +
          (8 + Math.random()*12) + 'px;animation-duration:' +
          ((7 + Math.random()*12)/cfg.speed) + 's;animation-delay:-' +
          (Math.random()*15) + 's;opacity:' + (.3 + Math.random()*.5);
        frag.append(f);
      }
      snow.append(frag);
    }
    if (cfg.lights || cfg.garland) {
      const lights = root.querySelector("#lights");
      // Small naturalistic pine sprigs composed of layered needles and a woody twig.
      // An SVG is repeated along the viewport edges, with no external image requests.
      const segment = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 28" preserveAspectRatio="none">' +
        '<path d="M0 15Q30 12 60 15T120 15" stroke="#56412b" stroke-width="3" fill="none"/>' +
        Array.from({length:30},(_,i)=>{
          const x=i*4, y=13+Math.sin(i/2)*2;
          const shade=["#163b26","#245333","#316844","#3d7650","#1a4930"][i%5];
          return '<path d="M'+x+' '+y+'l'+(i%2?9:-7)+' '+(i%3?13:-12)+
            'M'+x+' '+y+'l'+(i%2?-6:8)+' '+(i%3?-11:11)+'" stroke="'+shade+
            '" stroke-width="2.3" stroke-linecap="round"/>';
        }).join("") + '</svg>';
      if (cfg.garland) {
        for (const side of ["top","right","bottom","left"]) {
          const vertical = side === "left" || side === "right";
          const pine = document.createElement("div");
          pine.className = "garland " + (vertical ? "vertical" : "horizontal");
          pine.style[side] = "0";
          pine.style.display = "flex";
          pine.style.flexDirection = vertical ? "column" : "row";
          const total = vertical ? innerHeight : innerWidth;
          const sections = Math.ceil(total / 120);
          for (let i = 0; i < sections; i++) {
            const sprig = document.createElement("span");
            sprig.style.cssText = vertical ?
              "flex:0 0 120px;width:28px;transform:rotate(90deg) translateY(-28px);transform-origin:0 0" :
              "flex:0 0 120px;height:28px";
            sprig.innerHTML = segment;
            pine.append(sprig);
          }
          lights.append(pine);
        }
      }
      if (cfg.lights) {
        const colors = ["#ffe7a4","#fff2cf","#ffd797","#fff9dd"];
        const interval = 28;
        const frag = document.createDocumentFragment();
        for (const side of ["top","right","bottom","left"]) {
          const count = Math.max(1,Math.ceil((side === "top" || side === "bottom" ? innerWidth : innerHeight)/interval));
          for (let i = 0; i <= count; i++) {
            const bulb = document.createElement("span");
            bulb.className = "bulb";
            bulb.style.setProperty("--bulb", cfg.bulbSize + "px");
            bulb.style.color = colors[i % colors.length];
            bulb.style.animationDelay = (-((i % 9)/4)) + "s";
            const at = (i/count)*100 + "%";
            if (side === "top") {bulb.style.left=at;bulb.style.top="13px";}
            else if (side === "bottom"){bulb.style.left=at;bulb.style.bottom="13px";}
            else if (side === "left"){bulb.style.left="13px";bulb.style.top=at;}
            else {bulb.style.right="13px";bulb.style.top=at;}
            frag.append(bulb);
          }
        }
        lights.append(frag);
      }
    }
    const modes = cfg.placement === "cards" ? [] : ["edge-left", "edge-right", "hang", "wander", "peek"].filter(mode =>
      (mode === "edge-left" || mode === "edge-right") ? cfg.climb :
      mode === "hang" ? cfg.hang : cfg.hide
    );
    const elves = root.querySelector("#elves");
    for (let i = 0; i < cfg.count && modes.length; i++) {
      const mode = modes[i % modes.length];
      const n = document.createElement("span");
      n.className = "elf " + mode;
      n.style.setProperty("--size", cfg.size + "px");
      n.style.setProperty("--duration", ((mode === "hang" ? 3 : 10 + (i % 5)*3)/cfg.speed) + "s");
      n.style.animationDelay = -(i * 2.6) + "s";
      if (mode === "edge-left") n.style.left = (14 + (i % 2) * 25) + "px";
      if (mode === "edge-right") n.style.right = (17 + (i % 2) * 22) + "px";
      if (mode === "hang") n.style.left = ((15 + i * 17) % 85) + "vw";
      if (mode === "wander") n.style.top = (30 + (i * 19) % 53) + "vh";
      if (mode === "peek") {
        n.style.left = ((10 + i * 23) % 80) + "vw";
        n.style.top = (55 + (i * 17) % 35) + "vh";
      }
      n.innerHTML = elf;
      elves.append(n);
    }
  }
  function scan(node, out, depth = 0) {
    if (!node || depth > 14) return;
    for (const e of node.querySelectorAll("*")) {
      if (e.localName === "hui-root") out.dashboard = true;
      if (e.localName === "ha-card") out.cards.push(e);
      if (e.shadowRoot) scan(e.shadowRoot, out, depth + 1);
    }
  }
  function updateCards(cards) {
    const layer = root.querySelector("#card-elves");
    const candidates = cards.filter(e => {
      const r = e.getBoundingClientRect();
      return r.width > 100 && r.height > 70 &&
        r.bottom > 0 && r.top < innerHeight &&
        r.right > 0 && r.left < innerWidth &&
        (!e.checkVisibility || e.checkVisibility());
    });
    // Every visible card; cards revealed by scrolling are picked up on the next refresh.
    const selected = cfg.placement === "dashboard" ? [] :
      (cfg.allCards ? [...new Set(candidates)] : [...new Set(candidates)].slice(0, cfg.cardCount));
    const keep = new Set(selected);
    for (const [el, overlay] of cardFrames) {
      if (!keep.has(el)) { overlay.remove(); cardFrames.delete(el); }
    }
    const modes = ["card-climb", "card-hang", "card-peek"].filter(m =>
      m === "card-climb" ? cfg.climb : m === "card-hang" ? cfg.hang : cfg.hide
    );
    for (let i = 0; i < selected.length; i++) {
      const el = selected[i];
      let overlay = cardFrames.get(el);
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "card-frame";
        layer.append(overlay);
        cardFrames.set(el, overlay);
      }
      const mode = cfg.allCards && cfg.climb ? "card-climb" : (modes.length ? modes[i % modes.length] : null);
      if (overlay.dataset.mode !== (mode || "")) {
        overlay.replaceChildren();
        overlay.dataset.mode = mode || "";
        if (mode) {
          const n = document.createElement("span");
          n.className = "elf " + mode;
          n.style.setProperty("--size", cfg.size + "px");
          n.style.setProperty("--duration", ((mode === "card-hang" ? 3 : 8 + i * 1.5) / cfg.speed) + "s");
          n.style.animationDelay = -(i * 1.3) + "s";
          n.innerHTML = elf;
          overlay.append(n);
        }
      }
      const r = el.getBoundingClientRect();
      Object.assign(overlay.style, {
        left: r.left + "px", top: r.top + "px",
        width: r.width + "px", height: r.height + "px"
      });
    }
  }
  function update() {
    if (!active() || !document.body || document.hidden) { clear(); return; }
    const ha = document.querySelector("home-assistant");
    if (!ha) { clear(); return; }
    const out = { dashboard: false, cards: [] };
    scan(ha.shadowRoot || ha, out);
    if (!out.dashboard) { clear(); return; }
    if (route !== location.pathname || displayWidth !== innerWidth || displayHeight !== innerHeight) {
      clear(); route = location.pathname;
    }
    if (!host) mount();
    updateCards(out.cards);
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
        season: "Automatisk datoperiode",
        climb: "Klatrende nisser", hang: "Hængende nisser",
        hide: "Gemmenisser", snow: "Sne", lights: "Julelys", garland: "Granguirlander omkring dashboard", allCards: "Kravlenisser på alle synlige kort"
      };
      const placeSelect = '<label>Placering af nisser <select id="placement">' +
        [['both','Både kort og dashboard'],['cards','Kun på kort'],['dashboard','Kun på dashboard']]
          .map(([v,label]) => '<option value="' + v + '"' + (cfg.placement === v ? ' selected' : '') + '>' + label + '</option>').join('') +
        '</select></label>';
      this.shadowRoot.innerHTML =
        '<ha-card><style>.body{padding:18px}label{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:12px 0}' +
        'input{accent-color:var(--primary-color)}select{max-width:58%;padding:7px;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:6px}button{padding:9px;margin:5px;color:var(--primary-text-color);' +
        'background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:8px}' +
        'small{color:var(--secondary-text-color)}</style><div class="body"><h2>🎄 Christmas Mode PRO</h2>' +
        '<p>' + (active() ? "🟢 Aktiv" : "⚪ Inaktiv") + '</p>' +
        placeSelect +
        '<label>Startdato <input type="date" data-date="startDate" value="' + cfg.startDate + '"></label>' +
        '<label>Slutdato <input type="date" data-date="endDate" value="' + cfg.endDate + '"></label>' +
        '<small>Datoerne gentages hvert år, også hen over nytår. Begge datoer er inkluderet.</small>' +
        Object.entries(labels).map(([k,v]) =>
          '<label>' + v + '<input type="checkbox" data-k="' + k + '" ' +
          (cfg[k] ? "checked" : "") + '></label>').join("") +
        [["count","Antal nisser på dashboard",0,15,1],["cardCount","Antal kort-nisser (hvis alle er fravalgt)",0,15,1],["flakes","Snefnug",0,100,5],
          ["speed","Hastighed",.5,2,.1],["size","Nissestørrelse (px)",24,72,4],["bulbSize","Små julelys (px)",3,14,1]]
          .map(([k,v,min,max,step]) =>
            '<label>' + v + ': ' + cfg[k] + '<input type="range" data-k="' + k +
            '" min="' + min + '" max="' + max + '" step="' + step +
            '" value="' + cfg[k] + '"></label>').join("") +
        '<button id="test">Test nu</button><button id="reset">Nulstil</button>' +
        '<small>Indstillinger gemmes i denne browser.</small></div></ha-card>';
      this.shadowRoot.querySelectorAll("input[data-k]").forEach(el => {
        el.onchange = () => {
          cfg[el.dataset.k] = el.type === "checkbox" ? el.checked : Number(el.value);
          save();
        };
      });
      this.shadowRoot.querySelectorAll("input[data-date]").forEach(el => {
        el.onchange = () => {
          if (!validDay(el.value)) { this.render(); return; }
          cfg[el.dataset.date] = el.value;
          save();
        };
      });
      this.shadowRoot.querySelector("#placement").onchange = e => {
        cfg.placement = e.target.value;
        save();
      };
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