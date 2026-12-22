/* masthead.js — the single source of truth for global site navigation.
   ----------------------------------------------------------------------------
   The atlas is a hybrid: the city consoles are a full-screen map *app* (nav
   lives in the left rail) while Why / Findings / About / Home are editorial
   *pages* (nav is a top bar). So this renders ONE nav model in TWO layout
   variants. Edit the SECTIONS / identity here once and every surface updates.

   Identity (see also the project naming convention):
     "The Unelected City" .... the project / masthead wordmark
     "Accountability Atlas" ... the maps tool (the Atlas section)
     "Part IXA · 74th Amdt" ... the constitutional kicker (not a name)

   Usage:
     <header data-masthead="bar"></header>     (editorial pages — top bar)
     <header data-masthead="rail"></header>    (console — inside the rail)
     <script src="<base>/assets/masthead.js"></script>   (classic, not defer)

   The script locates its own URL synchronously to derive the site base, so the
   links resolve at any page depth and under any deploy path. */
(function () {
  // currentScript is only valid during synchronous evaluation — capture now.
  var self = document.currentScript;
  var base = (self && self.src ? self.src : "").replace(/assets\/masthead\.js.*$/, "");
  window.ATLAS_SITE_BASE = base;

  // The interrogative grammar of the site (poses questions; never a CTA).
  var SECTIONS = [
    { label: "Atlas",    key: "mh.atlas",    href: "cities/",            match: /\/cities\//,                         title: "Explore your city on the map" },
    { label: "Why",      key: "mh.why",      href: "why/",               match: /\/why\//,                            title: "Why is your city governed this way?" },
    { label: "Findings", key: "mh.findings", href: "findings/",          match: /\/(findings|devolution|labour)\//,   title: "What the data shows" },
    { label: "About",    key: "mh.about",    href: "about/",             match: /\/about\//,                          title: "What this is, and how to read it" },
  ];

  // Canonical 22 languages (English + 21 Indian official languages; no Sanskrit).
  var FALLBACK_LANGS = [
    { code: "en",  name: "English",           autonym: "English" },
    { code: "gu",  name: "Gujarati",          autonym: "ગુજરાતી" },
    { code: "hi",  name: "Hindi",             autonym: "हिन्दी" },
    { code: "as",  name: "Assamese",          autonym: "অসমীয়া" },
    { code: "bn",  name: "Bangla",            autonym: "বাংলা" },
    { code: "brx", name: "Bodo",              autonym: "बड़ो" },
    { code: "doi", name: "Dogri",             autonym: "डोगरी" },
    { code: "kn",  name: "Kannada",           autonym: "ಕನ್ನಡ" },
    { code: "ks",  name: "Kashmiri",          autonym: "کٲشُر" },
    { code: "kok", name: "Konkani",           autonym: "कोंकणी" },
    { code: "mai", name: "Maithili",          autonym: "मैथिली" },
    { code: "ml",  name: "Malayalam",         autonym: "മലയാളം" },
    { code: "mni", name: "Manipuri (Meitei)", autonym: "ꯃꯩꯇꯩꯂꯣꯟ" },
    { code: "mr",  name: "Marathi",           autonym: "मराठी" },
    { code: "ne",  name: "Nepali",            autonym: "नेपाली" },
    { code: "or",  name: "Odia",              autonym: "ଓଡ଼ିଆ" },
    { code: "pa",  name: "Punjabi",           autonym: "ਪੰਜਾਬੀ" },
    { code: "sat", name: "Santali",           autonym: "ᱥᱟᱱᱛᱟᱲᱤ" },
    { code: "sd",  name: "Sindhi",            autonym: "سنڌي" },
    { code: "ta",  name: "Tamil",             autonym: "தமிழ்" },
    { code: "te",  name: "Telugu",            autonym: "తెలుగు" },
    { code: "ur",  name: "Urdu",                 autonym: "اردو" },
    { code: "bho", name: "Bhojpuri",             autonym: "भोजपुरी" },
    { code: "mwr", name: "Rajasthani / Marwari", autonym: "राजस्थानी / मारवाड़ी" },
    { code: "bhb", name: "Bhili / Wagdi",        autonym: "भीली / वागड़ी" },
    { code: "hne", name: "Chhattisgarhi",        autonym: "छत्तीसगढ़ी" },
    { code: "awa", name: "Awadhi",               autonym: "अवधी" },
    { code: "kfr", name: "Kutchi",               autonym: "કચ્છી" },
    { code: "tcy", name: "Tulu",                 autonym: "ತುಳು" },
    { code: "gon", name: "Gondi",                autonym: "गोंडी" },
    { code: "kha", name: "Khasi",                autonym: "Khasi" },
    { code: "lus", name: "Mizo",                 autonym: "Mizo ṭawng" },
  ];

  var GLOBE = '<svg class="mh-globe" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18"/></svg>';
  var CHEV = '<svg class="mh-chev" aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';
  var SUN = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3a6.5 6.5 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function navHtml(activeIdx) {
    return SECTIONS.map(function (s, i) {
      var cls = i === activeIdx ? ' class="is-active" aria-current="page"' : "";
      return '<a' + cls + ' href="' + base + esc(s.href) + '" title="' + esc(s.title) + '" data-i18n="' + esc(s.key) + '">' + esc(s.label) + "</a>";
    }).join("");
  }

  function langButtonHtml() {
    var list = (window.ATLAS_I18N && window.ATLAS_I18N.LANGS) ? window.ATLAS_I18N.LANGS : FALLBACK_LANGS;
    var cur = (window.ATLAS_I18N && window.ATLAS_I18N.getLang) ? window.ATLAS_I18N.getLang() : "en";
    var found = list[0];
    for (var i = 0; i < list.length; i++) {
      if (list[i].code === cur) { found = list[i]; break; }
    }
    return '<button class="mh-langbtn" id="langbtn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="atlas-lang-dialog" title="Change language" aria-label="Language: ' + esc(found.name) + '">' +
      GLOBE + '<span class="mh-langcur">' + esc(found.autonym) + '</span>' + CHEV +
    '</button>';
  }

  function ensureI18n() {
    if (window.ATLAS_I18N) return;
    if (document.querySelector('script[src*="assets/i18n.js"]')) return;
    var s = document.createElement("script");
    s.src = base + "assets/i18n.js";
    s.async = false;
    document.head.appendChild(s);
  }

  function render(el) {
    var variant = el.getAttribute("data-masthead") || "bar";
    var path = location.pathname;
    var activeIdx = -1;
    SECTIONS.forEach(function (s, i) { if (s.match.test(path)) activeIdx = i; });

    var brand =
      '<a class="mh-brand" href="' + base + 'index.html" aria-label="The Unelected City — home">' +
        '<img class="mh-mark" src="' + base + 'assets/ixa-mark.png" alt="" aria-hidden="true">' +
        '<span class="mh-word"><span data-i18n="mh.brand">The Unelected City</span>' +
          '<b data-i18n="mh.sub">Part IXA · the 74th Amendment</b></span>' +
      "</a>";

    el.className = "mh mh--" + variant;
    if (variant === "rail") {
      el.innerHTML =
        brand +
        '<nav class="mh-nav" aria-label="Site">' + navHtml(activeIdx) + "</nav>" +
        langButtonHtml();
    } else {
      // The console rail already carries its own theme toggle; the bar owns one.
      var controls =
        '<div class="mh-controls">' +
          langButtonHtml() +
          '<button class="mh-theme" id="theme" type="button" aria-label="Toggle light or dark theme" title="Toggle theme">' + SUN + "</button>" +
        '</div>';
      el.innerHTML =
        brand +
        '<nav class="mh-nav" aria-label="Site">' + navHtml(activeIdx) + "</nav>" +
        controls;
    }
  }

  function init() {
    ensureI18n();
    var nodes = document.querySelectorAll("[data-masthead]");
    for (var i = 0; i < nodes.length; i++) render(nodes[i]);
    document.dispatchEvent(new CustomEvent("atlas:mastheadrendered"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
