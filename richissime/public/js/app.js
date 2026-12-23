// Point d'entrée — connexion, état, aiguillage des écrans
(function () {
  const RD = window.RD;
  const { $, h, clear } = RD;

  const S = (RD.S = {
    socket: null, meta: null, room: null, game: null, token: RD.store.get("token", null), code: RD.store.get("code", null),
    chat: [], connected: false, ui: { vals: {}, open: {}, tab: "vie", rtab: "gazette", mob: "jeu" },
  });

  function connect() {
    const socket = (S.socket = io({ path: location.pathname.replace(/[^\/]*$/, "") + "socket.io", transports: ["websocket", "polling"] }));
    socket.on("connect", () => {
      S.connected = true;
      // à chaque (re)connexion, on se rattache à sa partie. Le nouveau socket n'est lié à aucun salon tant qu'on ne le demande pas
      if (S.token && S.code) socket.emit("room:reconnect", { code: S.code, token: S.token });
      render();
    });
    socket.on("disconnect", () => { S.connected = false; RD.toast("Connexion perdue, reconnexion en cours…", "error"); });
    // si le serveur n'a rien envoyé depuis un moment, on redemande l'état. Cela rattrape un paquet perdu ou un socket silencieux
    setInterval(() => { if (S.socket && S.socket.connected && S.token && S.code && S.room && S.room.status !== "lobby") S.socket.emit("game:sync", { code: S.code, token: S.token }); }, 12000);
    socket.on("meta", (m) => { S.meta = m; render(); });
    socket.on("toast", (t) => RD.toast(t.text, t.type));
    socket.on("room:joined", ({ code, token }) => { S.goneTries = 0; S.restoring = false; S.token = token; S.code = code; RD.store.set("token", token); RD.store.set("code", code); history.replaceState(null, "", "?room=" + code); });
    // Copie de secours de la partie, gardée dans le navigateur. Elle permet de remonter la partie si le serveur l'a oubliée.
    socket.on("room:backup", (b) => {
      if (!b || !b.code || !b.data) return;
      try { localStorage.setItem("rd.backup", JSON.stringify(b)); } catch (e) { /* place insuffisante, tant pis */ }
    });
    socket.on("room:gone", (info) => {
      const tok = S.token, code = S.code;
      let b = null; try { b = JSON.parse(localStorage.getItem("rd.backup") || "null"); } catch (e) { b = null; }
      const usable = b && code && b.code === code && Date.now() - b.savedAt < 8 * 3600 * 1000 && !(info && info.fatal);
      if (usable && tok && (S.goneTries || 0) < 4) {
        // le serveur redémarre peut-être encore, on réessaie un peu avant de remonter la partie nous-mêmes
        S.goneTries = (S.goneTries || 0) + 1;
        S.restoring = true; S.room = null; S.game = null; render();
        setTimeout(() => {
          if (!S.socket || !S.socket.connected) return;
          if (S.goneTries <= 2) socket.emit("room:reconnect", { code, token: tok });
          else socket.emit("room:restore", { code, token: tok, data: b.data });
        }, 2500);
        return;
      }
      S.goneTries = 0; S.restoring = false;
      S.room = null; S.game = null; S.code = null; RD.store.del("code");
      if (usable === false && b && code) RD.toast("La partie n'a pas pu être retrouvée.", "error");
      render();
    });
    // reprise d'une partie en cours, le serveur propose les places libres
    socket.on("resume:seats", ({ code, seats }) => { RD.seatPicker(code, seats); });
    socket.on("room:kicked", () => { RD.toast("Tu as été retiré du salon.", "error"); resetRoom(); });
    socket.on("room:lobbyAgain", () => { S.game = null; render(); });
    socket.on("room:state", (r) => {
      const sig = JSON.stringify(r);
      if (sig === S.roomSig) return;
      S.roomSig = sig;
      S.room = r;
      softRender();
    });
    socket.on("game:state", (st) => {
      RD.serverOffset = st.serverTime - Date.now();
      // un état identique à l'ancien ne change rien à l'écran. Reconstruire la page pour rien fait perdre des clics
      const sig = JSON.stringify(st, (k, v) => (k === "serverTime" ? undefined : v));
      if (sig === S.gameSig) return;
      S.gameSig = sig;
      const prev = S.game;
      S.game = st;
      RD.onGameState && RD.onGameState(prev, st);
      softRender();
    });
    socket.on("chat:history", (list) => { S.chat = list.slice(); RD.refreshChat && RD.refreshChat(); });
    socket.on("chat:message", (m) => { S.chat.push(m); if (S.chat.length > 60) S.chat.shift(); RD.refreshChat && RD.refreshChat(); });
  }

  function resetRoom() {
    S.room = null; S.game = null; S.code = null; S.chat = [];
    RD.store.del("code");
    history.replaceState(null, "", location.pathname);
    render();
  }
  RD.leaveRoom = () => { S.socket.emit("room:leave"); try { localStorage.removeItem("rd.backup"); } catch (e) { /* ignore */ } resetRoom(); };
  RD.emit = (ev, data) => S.socket.emit(ev, data);

  // petite fenêtre au centre de l'écran
  RD.closeModal = () => { const m = document.getElementById("modal"); if (m) { m.innerHTML = ""; m.classList.add("hidden"); } };
  RD.openModal = (node) => {
    const m = document.getElementById("modal"); if (!m) return;
    m.innerHTML = ""; m.classList.remove("hidden");
    m.onclick = (ev) => { if (ev.target === m) RD.closeModal(); };
    m.appendChild(node);
  };
  // choix de la vie à reprendre
  RD.seatPicker = (code, seats) => {
    const h = RD.h;
    RD.openModal(h("div.card",
      h("h3", "Quelle vie veux-tu reprendre ?"),
      h("p.muted.small", "Le personnage garde son histoire, son argent et ses relations. Tu joues à partir de l'année en cours."),
      h("div.list", seats.map((s) => h("button.btn.light", { style: { display: "flex", alignItems: "center", gap: "10px", width: "100%", textAlign: "left", marginBottom: "8px" }, on: { click: () => { RD.closeModal(); RD.play("select"); S.socket.emit("room:take", { code, id: s.id }); } } },
        RD.avatar ? RD.avatar(s.avatar, 36) : null,
        h("span", { style: { flex: "1" } }, h("b", s.name), h("br"), h("span.small.muted", s.age + " ans, patrimoine " + RD.money(s.net) + (s.kind === "bot" ? ", joué par un robot" : ", ancien joueur parti"))))
      )),
      h("div", { style: { marginTop: "6px" } }, h("button.btn.small.light", { on: { click: () => RD.closeModal() } }, "Annuler"))));
  };

  // ---------- rendu avec conservation du focus et du défilement ----------
  RD.keep = function (fn) {
    const a = document.activeElement;
    const k = a && a.dataset ? a.dataset.k : null;
    const sel = k && typeof a.selectionStart === "number" ? [a.selectionStart, a.selectionEnd] : null;
    const y = window.scrollY;
    const inner = {};
    RD.$$("[data-keepscroll]").forEach((n) => { inner[n.dataset.keepscroll] = n.scrollTop; });
    fn();
    if (k) {
      const n = document.querySelector('[data-k="' + k + '"]');
      if (n) { n.focus({ preventScroll: true }); if (sel && n.setSelectionRange) { try { n.setSelectionRange(sel[0], sel[1]); } catch (e) { /* ignore */ } } }
    }
    window.scrollTo(0, y);
    RD.$$("[data-keepscroll]").forEach((n) => { if (inner[n.dataset.keepscroll] !== undefined) n.scrollTop = inner[n.dataset.keepscroll]; });
  };

  // Pas de reconstruction de la page pendant qu'un doigt ou une souris est enfoncé, sinon le clic en cours est perdu
  let pressed = false, pendingRender = false;
  let pressTimer = null;
  window.addEventListener("pointerdown", () => { pressed = true; clearTimeout(pressTimer); pressTimer = setTimeout(release, 2500); }, true);
  const release = () => { pressed = false; if (pendingRender) { pendingRender = false; setTimeout(() => render(), 0); } };
  window.addEventListener("pointerup", () => setTimeout(release, 30), true);
  window.addEventListener("pointercancel", release, true);
  window.addEventListener("blur", release);
  function softRender() { if (pressed) { pendingRender = true; return; } render(); }
  let screenKey = "";
  function render() {
    const root = $("#app");
    if (!S.meta) { clear(root); root.appendChild(h("div.wrap.center", h("p.muted", "Chargement…"))); return; }
    let key, fn;
    if (!S.room && S.restoring) { key = "restoring"; fn = (r) => { clear(r); r.appendChild(h("div.wrap.center", h("h2", "Le serveur a redémarré"), h("p.muted", "On remonte ta partie, ne ferme pas la page."))); }; }
    else if (!S.room) { key = "home"; fn = RD.renderHome; }
    else if (S.room.status === "lobby") { key = "lobby"; fn = RD.renderLobby; }
    else if (S.game && S.game.phase === "review" && S.game.review) { key = "review" + S.game.review.idx; fn = RD.renderReview; }
    else if (S.game && S.game.phase === "over") { key = "end"; fn = RD.renderEnd; }
    else if (S.game) { key = "game"; fn = RD.renderGame; }
    else { key = "wait"; fn = (r) => { clear(r); r.appendChild(h("div.wrap.center", h("h2", "La partie démarre…"))); }; }
    const fresh = key !== screenKey;
    screenKey = key;
    try { RD.keep(() => { fn(root, fresh); }); } catch (err) { console.error("render", err); screenKey = ""; }
    if (fresh) window.scrollTo(0, 0);
  }
  RD.render = render;

  // ---------- chrono et décompte, sans reconstruire la page ----------
  setInterval(() => {
    RD.$$("[data-deadline]").forEach((n) => {
      const dl = Number(n.dataset.deadline); const total = Number(n.dataset.total) || 1;
      const rest = RD.remaining(dl);
      if (n.classList.contains("timer")) n.firstChild.style.width = Math.max(0, Math.min(100, (rest / total) * 100)) + "%";
      else n.textContent = Math.ceil(rest / 1000) + " s";
    });
  }, 250);

  RD.timerBar = function (deadline, total) {
    if (!deadline) return null;
    const rest = RD.remaining(deadline);
    return h("div.timer", { "data-deadline": deadline, "data-total": Math.max(total || 25000, rest) }, h("i", { style: { width: "100%" } }));
  };

  // ---------- démarrage ----------
  const qs = new URLSearchParams(location.search);
  if (qs.get("room") && !S.code) S.ui.joinCode = qs.get("room").toUpperCase();
  window.addEventListener("pointerdown", () => { /* débloque l'audio */ }, { once: true });
  let started = false;
  const start = () => { if (started) return; started = true; render(); connect(); };
  document.addEventListener("DOMContentLoaded", start);
  if (document.readyState !== "loading") start();
})();
