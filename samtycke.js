/* Studio Skimmer: cookie-samtycke och Google Ads-mätning (Consent Mode v2, grundläge).
   Google-taggen laddas först när besökaren valt Godkänn. Inget laddas före valet eller efter Neka. */
(function () {
  var TAGG = 'AW-XXXXXXXXXX';          /* Google Ads tagg-id, fylls i när kontot finns */
  var ETIKETT = 'XXXXXXXXXXXXXXXXXXXX'; /* konverteringsetikett för "Kontakt" */
  var NYCKEL = 'ss-samtycke';
  var KLAR = TAGG.indexOf('X') === -1;

  function hamta() { try { return localStorage.getItem(NYCKEL); } catch (e) { return null; } }
  function spara(v) { try { localStorage.setItem(NYCKEL, v); } catch (e) {} }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });

  var laddad = false;
  function ladda() {
    if (laddad || !KLAR) return;
    laddad = true;
    gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'denied' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + TAGG;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', TAGG);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (a && hamta() === 'ja' && KLAR) gtag('event', 'conversion', { send_to: TAGG + '/' + ETIKETT });
    var c = e.target.closest && e.target.closest('[data-cookies]');
    if (c) { e.preventDefault(); visa(); }
  });

  var css = '#samtycke{position:fixed;z-index:60;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100vw - 32px));background:#fffaf0;color:#1d2a2c;border:1px solid rgba(29,42,44,.14);border-radius:22px;box-shadow:0 18px 50px rgba(29,42,44,.18);padding:20px 22px;font:400 15px/1.55 "Jost",system-ui,sans-serif}'
    + '#samtycke p{margin:0 0 14px}#samtycke a{color:#2f7fae}'
    + '#samtycke .knappar{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
    + '#samtycke button{min-height:44px;border-radius:999px;border:1px solid #1d2a2c;background:#fffaf0;color:#1d2a2c;font:600 12px/1 "Jost",sans-serif;letter-spacing:.3em;text-transform:uppercase;cursor:pointer}'
    + '#samtycke button:hover,#samtycke button:focus-visible{background:#1d2a2c;color:#fffaf0}';

  function visa() {
    if (document.getElementById('samtycke')) return;
    if (!document.getElementById('samtycke-css')) {
      var st = document.createElement('style'); st.id = 'samtycke-css'; st.textContent = css; document.head.appendChild(st);
    }
    var d = document.createElement('div');
    d.id = 'samtycke'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Kakor');
    d.innerHTML = '<p>Får vi använda kakor från Google för att se vilka annonser som leder till att du hör av dig? Nekar du laddas ingenting. <a href="/integritet#kakor">Läs mer</a></p>'
      + '<div class="knappar"><button type="button" data-v="nej">Neka</button><button type="button" data-v="ja">Godkänn</button></div>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-v'); var var_ja = hamta() === 'ja';
      spara(v); d.remove();
      if (v === 'ja') ladda();
      else if (var_ja) { /* återkallat: rensa Googles kakor och ladda om utan taggen */
        document.cookie.split(';').forEach(function (k) { var n = k.split('=')[0].trim(); if (/^_g/.test(n)) { ['', '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (dm) { document.cookie = n + '=; Max-Age=0; path=/' + dm; }); } });
        location.reload();
      }
    });
    document.body.appendChild(d);
  }

  function start() {
    var v = hamta();
    if (v === 'ja') ladda();
    else if (v !== 'nej') visa();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
