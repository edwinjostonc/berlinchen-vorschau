/* Subpages (Speisekarte, Impressum, Datenschutz): language, larger text, photo viewer.
   Same settings as the main page, stored only in this browser. */
{
const $ = id => document.getElementById(id);
const setL = v => { document.body.classList.toggle('en', v); document.documentElement.lang = v ? 'en' : 'de'; };
const gr = v => { document.body.classList.toggle('gross', v); $('gross').setAttribute('aria-pressed', v); };
let L = null;
try { L = localStorage.getItem('lang'); gr(localStorage.getItem('gross') === '1'); } catch {}
setL(L ? L === 'en' : !/^de\b/i.test(navigator.language || 'de'));
$('lang').onclick = () => {
  const v = !document.body.classList.contains('en');
  setL(v);
  try { localStorage.setItem('lang', v ? 'en' : 'de'); } catch {}
};
$('gross').onclick = () => {
  const v = !document.body.classList.contains('gross');
  gr(v);
  try { localStorage.setItem('gross', v ? '1' : '0'); } catch {}
};

/* Photo viewer (only where the page has one) */
const dlg = $('dlg');
if (dlg) {
  document.querySelectorAll('.zoom').forEach(b => b.onclick = () => {
    const i = b.querySelector('img');
    $('big').src = i.dataset.big || i.getAttribute('src');
    $('big').alt = i.alt;
    dlg.showModal();
  });
  dlg.onclick = e => { if (e.target === dlg || e.target === $('big')) dlg.close(); };
}
}
