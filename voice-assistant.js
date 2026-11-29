/*
 * Sindhuja Sarvam - free voice guide (no AI model, no paid service, ₹0 running cost)
 * - Listens with the browser's built-in speech recognition, answers with built-in speech output.
 * - Answers come from the site's own DIVISIONS list, so it stays in sync with the page.
 * - Every answer ends with a "Continue on WhatsApp" button that pre-fills the division name.
 * Add once, just before </body>, AFTER the main page script:  <script src="/voice-assistant.js" defer></script>
 */
(function () {
  "use strict";

  // ---- 1. Data from the page (falls back to hiding the feature if the page has none) ----
  var DIVS = (typeof DIVISIONS !== "undefined" && Array.isArray(DIVISIONS)) ? DIVISIONS : [];
  var WA_NUM = (typeof WA !== "undefined" && WA) ? WA : "919524755970";
  if (!DIVS.length) return;

  function waLink(text) { return "https://wa.me/" + WA_NUM + "?text=" + encodeURIComponent(text); }

  // ---- 2. Keywords per division id (English + a few Hindi words). Extend freely. ----
  var KEYS = {
    "paper-napkins": ["napkin", "napkins", "tissue", "serviette", "paper", "नैपकिन", "टिशू"],
    "insurance": ["insurance", "insurances", "policy", "renewal", "claim", "vehicle", "car", "bike", "two wheeler", "scooter", "बीमा", "इंश्योरेंस"],
    "ai-academy": ["ai", "academy", "training", "workshop", "course", "school", "college", "prompt", "artificial", "एआई", "प्रशिक्षण"],
    "foods": ["food", "foods", "shawarma", "parotta", "paratha", "tea", "chai", "restaurant", "खाना", "चाय"],
    "import-export": ["import", "export", "spice", "spices", "pulses", "dal", "grain", "grains", "shipping", "निर्यात"],
    "plastic-recycling": ["plastic", "recycling", "recycle", "pet", "hdpe", "pp", "flakes", "regrind", "scrap", "प्लास्टिक"],
    "water": ["water", "jar", "jars", "drinking", "dispenser", "can", "पानी", "जार"],
    "aluminium-foil": ["foil", "aluminium", "aluminum", "wrap", "फॉयल", "एल्युमिनियम"],
    "banana-leaves": ["banana", "leaf", "leaves", "plantain", "केला", "पत्ता", "पत्ते"]
  };

  var STOP = { the: 1, a: 1, an: 1, of: 1, and: 1, for: 1, to: 1, is: 1, are: 1, do: 1, you: 1, your: 1, have: 1, i: 1, me: 1, want: 1, need: 1, about: 1, tell: 1, what: 1, how: 1, can: 1, we: 1, in: 1, on: 1, with: 1, please: 1 };

  function words(s) {
    return (s || "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  }

  // Score each division against the question; return best or null.
  function findDivision(q) {
    var ws = words(q), text = " " + ws.join(" ") + " ", best = null, bestScore = 0;
    DIVS.forEach(function (d) {
      var score = 0;
      (KEYS[d.id] || []).forEach(function (k) {
        if (k.indexOf(" ") > -1) { if (text.indexOf(" " + k + " ") > -1) score += 3; }
        else if (ws.indexOf(k) > -1) score += 3;
      });
      words(d.short + " " + d.name).forEach(function (w) { if (w.length > 3 && !STOP[w] && ws.indexOf(w) > -1) score += 1; });
      (d.offers || []).forEach(function (o) {
        words(o[0]).forEach(function (w) { if (w.length > 3 && !STOP[w] && ws.indexOf(w) > -1) score += 1; });
      });
      if (score > bestScore) { best = d; bestScore = score; }
    });
    return bestScore >= 3 ? best : null;
  }

  function has(q, list) {
    var t = " " + words(q).join(" ") + " ";
    return list.some(function (k) { return t.indexOf(" " + k + " ") > -1; });
  }

  function listNames(arr) {
    if (arr.length < 2) return arr.join("");
    return arr.slice(0, -1).join(", ") + " and " + arr[arr.length - 1];
  }

  // ---- 3. Answer builder. Returns { text, spoken, wa }. Never invents prices or claims. ----
  function answer(q) {
    var hi = /[ऀ-ॿ]/.test(q);
    var d = findDivision(q);

    if (d) {
      var offers = (d.offers || []).slice(0, 4).map(function (o) { return o[0]; });
      var text = d.name + ": " + d.blurb + " We offer " + listNames(offers) + "." + (d.note ? " " + d.note : "");
      var asks = has(q, ["price", "prices", "cost", "rate", "rates", "quote", "quotation", "how much", "कीमत", "रेट", "दाम"]);
      if (asks) text += " Prices depend on quantity, so please share your requirement on WhatsApp and we will send a clear quote.";
      return { text: text, spoken: text, wa: "Hello Sindhuja Sarvam, I would like to enquire about " + d.name + ". (Asked by voice: " + q + ")" };
    }
    if (has(q, ["whatsapp", "contact", "phone", "number", "call", "email", "reach", "enquiry", "enquire", "order", "संपर्क", "नंबर"])) {
      var t1 = "You can reach us on WhatsApp at 95247 55970. One message reaches the right division.";
      return { text: t1, spoken: t1, wa: "Hello Sindhuja Sarvam, I would like to make an enquiry. (Asked by voice: " + q + ")" };
    }
    if (has(q, ["where", "location", "address", "city", "office", "chennai", "bengaluru", "bangalore", "कहाँ"])) {
      var t2 = "Our corporate head office is in Chennai, and our business operations are in Bengaluru.";
      return { text: t2, spoken: t2, wa: "Hello Sindhuja Sarvam, I would like to know more about your locations. (Asked by voice: " + q + ")" };
    }
    if (has(q, ["who", "founder", "director", "ceo", "owner", "leadership", "sindhuja", "aashish"])) {
      var t3 = "Mrs. S. Sindhuja is the Founder and Director, and Aashish is the Co-founder, Co-director and CEO of Sindhuja Sarvam.";
      return { text: t3, spoken: t3, wa: "Hello Sindhuja Sarvam, I would like to make a business enquiry. (Asked by voice: " + q + ")" };
    }
    if (has(q, ["divisions", "businesses", "services", "products", "offer", "offers", "sell", "hello", "hi", "hey", "नमस्ते", "सेवाएं"]) || !q.trim()) {
      var names = DIVS.map(function (x) { return x.short; });
      var t4 = "Sindhuja Sarvam has " + DIVS.length + " businesses: " + listNames(names) + ". Which one would you like to know about?";
      return { text: t4, spoken: t4, wa: "Hello Sindhuja Sarvam, I would like to make a business enquiry. (Asked by voice: " + q + ")" };
    }
    var t5 = "I am not sure about that one, and I do not want to guess. Please send your question on WhatsApp and our team will answer you.";
    return { text: t5, spoken: t5, wa: "Hello Sindhuja Sarvam, I have a question: " + q };
  }

  // ---- 4. UI (brand colours from the site's CSS variables, with fallbacks) ----
  var css = [
    ".ssv-fab{position:fixed;left:max(16px,env(safe-area-inset-left,0px));bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:9998;display:flex;align-items:center;gap:8px;padding:12px 16px;border:0;border-radius:999px;background:var(--plum,#2E1446);color:#fff;font:600 14px var(--body,system-ui,sans-serif);box-shadow:0 6px 20px rgba(33,13,50,.35);cursor:pointer}",
    ".ssv-fab:focus-visible,.ssv-btn:focus-visible,.ssv-in:focus-visible,.ssv-sel:focus-visible{outline:3px solid var(--gold,#C9A45C);outline-offset:2px}",
    ".ssv-panel{position:fixed;left:max(16px,env(safe-area-inset-left,0px));bottom:calc(max(16px,env(safe-area-inset-bottom,0px)) + 58px);z-index:9999;width:min(360px,calc(100vw - 32px));max-height:min(520px,70vh);display:none;flex-direction:column;background:#fff;color:var(--text,#17141D);border:1px solid var(--line,#E8E6EC);border-radius:var(--r,14px);box-shadow:0 12px 40px rgba(33,13,50,.3);font:400 14px/1.5 var(--body,system-ui,sans-serif);overflow:hidden}",
    ".ssv-panel.open{display:flex}",
    ".ssv-head{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:var(--plum,#2E1446);color:#fff;font-weight:700}",
    ".ssv-x{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1}",
    ".ssv-log{padding:12px 14px;overflow:auto;flex:1;display:flex;flex-direction:column;gap:10px}",
    ".ssv-m{padding:9px 12px;border-radius:12px;max-width:92%}",
    ".ssv-u{align-self:flex-end;background:var(--lilac,#F1EFF4)}",
    ".ssv-b{align-self:flex-start;background:#fff;border:1px solid var(--line,#E8E6EC)}",
    ".ssv-row{display:flex;gap:8px;padding:10px 14px;border-top:1px solid var(--line,#E8E6EC);align-items:center}",
    ".ssv-in{flex:1;min-width:0;padding:9px 10px;border:1px solid var(--line,#E8E6EC);border-radius:10px;font:inherit}",
    ".ssv-btn{padding:9px 12px;border:0;border-radius:10px;background:var(--royal,#951BA8);color:#fff;font:600 13px var(--body,system-ui,sans-serif);cursor:pointer}",
    ".ssv-btn.on{background:#b3261e}",
    ".ssv-wa{display:inline-block;margin-top:8px;padding:8px 12px;border-radius:10px;background:#1f8f4e;color:#fff!important;font-weight:600;text-decoration:none}",
    ".ssv-sel{padding:8px;border:1px solid var(--line,#E8E6EC);border-radius:10px;font:inherit;background:#fff}",
    ".ssv-note{padding:0 14px 10px;font-size:11px;color:var(--muted,#575063)}"
  ].join("");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var canSpeak = "speechSynthesis" in window;

  var fab = el("button", "ssv-fab"); fab.type = "button";
  fab.setAttribute("aria-haspopup", "dialog"); fab.setAttribute("aria-expanded", "false");
  fab.appendChild(el("span", "", "🎙")); fab.appendChild(el("span", "", "Ask by voice"));

  var panel = el("div", "ssv-panel"); panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Voice guide");
  var head = el("div", "ssv-head"); head.appendChild(el("span", "", "Sindhuja Sarvam voice guide"));
  var x = el("button", "ssv-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Close voice guide"); head.appendChild(x);
  var log = el("div", "ssv-log"); log.setAttribute("aria-live", "polite");
  var row = el("div", "ssv-row");
  var sel = el("select", "ssv-sel"); sel.setAttribute("aria-label", "Language");
  [["en-IN", "English"], ["hi-IN", "हिन्दी"]].forEach(function (l) { var o = el("option", "", l[1]); o.value = l[0]; sel.appendChild(o); });
  var inp = el("input", "ssv-in"); inp.type = "text"; inp.placeholder = SR ? "Type or tap Speak" : "Type your question"; inp.setAttribute("aria-label", "Your question");
  var mic = el("button", "ssv-btn", "Speak"); mic.type = "button";
  var go = el("button", "ssv-btn", "Ask"); go.type = "button";
  if (SR) row.appendChild(sel);
  row.appendChild(inp); if (SR) row.appendChild(mic); row.appendChild(go);
  var note = el("div", "ssv-note", SR
    ? "Your voice is processed by your browser's speech service. Nothing is stored by us."
    : "Voice input is not supported in this browser. You can type your question.");
  panel.appendChild(head); panel.appendChild(log); panel.appendChild(row); panel.appendChild(note);
  document.body.appendChild(fab); document.body.appendChild(panel);

  function say(text, cls) { var m = el("div", "ssv-m " + cls, text); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }

  function speak(text) {
    if (!canSpeak) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = "en-IN"; u.rate = 0.95; /* answers are English; Hindi speech input still works */
      var vs = window.speechSynthesis.getVoices();
      for (var i = 0; i < vs.length; i++) { if (vs[i].lang && vs[i].lang.toLowerCase() === "en-in") { u.voice = vs[i]; break; } }
      window.speechSynthesis.speak(u);
    } catch (e) { /* speech output is optional */ }
  }

  function ask(q) {
    q = (q || "").trim();
    if (!q) return;
    say(q, "ssv-u");
    var a = answer(q);
    var m = say(a.text, "ssv-b");
    var link = el("a", "ssv-wa", "Continue on WhatsApp"); link.href = waLink(a.wa); link.target = "_blank"; link.rel = "noopener";
    m.appendChild(document.createElement("br")); m.appendChild(link);
    speak(a.spoken + " To continue, tap the WhatsApp button.");
  }

  // Speech recognition
  var rec = null, listening = false;
  function stopListen() { listening = false; mic.textContent = "Speak"; mic.classList.remove("on"); }
  if (SR) {
    mic.addEventListener("click", function () {
      if (listening && rec) { rec.stop(); return; }
      try {
        if (canSpeak) window.speechSynthesis.cancel();
        rec = new SR(); rec.lang = sel.value; rec.interimResults = false; rec.maxAlternatives = 1;
        rec.onresult = function (e) { var t = e.results[0][0].transcript; inp.value = ""; ask(t); };
        rec.onerror = function (e) {
          stopListen();
          var msg = (e.error === "not-allowed" || e.error === "service-not-allowed")
            ? "Microphone access is blocked. Please allow the microphone, or type your question."
            : (e.error === "no-speech" ? "I did not hear anything. Tap Speak and try again." : "I could not hear that. Please try again or type your question.");
          say(msg, "ssv-b");
        };
        rec.onend = stopListen;
        rec.start(); listening = true; mic.textContent = "Listening…"; mic.classList.add("on");
      } catch (e) { stopListen(); say("Voice input could not start. Please type your question.", "ssv-b"); }
    });
  }

  go.addEventListener("click", function () { var v = inp.value; inp.value = ""; ask(v); });
  inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { var v = inp.value; inp.value = ""; ask(v); } });

  var greeted = false;
  function open() {
    panel.classList.add("open"); fab.setAttribute("aria-expanded", "true");
    if (!greeted) { greeted = true; say("Hello! Ask me about any of our " + DIVS.length + " businesses, for example “Do you supply paper napkins?”", "ssv-b"); }
    inp.focus();
  }
  function close() {
    panel.classList.remove("open"); fab.setAttribute("aria-expanded", "false");
    if (rec && listening) { try { rec.abort(); } catch (e) {} }
    if (canSpeak) window.speechSynthesis.cancel();
    fab.focus();
  }
  fab.addEventListener("click", function () { panel.classList.contains("open") ? close() : open(); });
  x.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("open")) close(); });

  // Test hook (harmless in production)
  window.__ssvAnswer = answer;
})();
