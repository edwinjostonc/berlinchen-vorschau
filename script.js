/* Restaurant Berlinchen – page script. No framework, no build step. */
{
/* ------------------------------------------------------------------
   CLOSED_DATES – extra days the restaurant is closed
   (holidays, holiday break, private events).
   Format 'YYYY-MM-DD', one entry per day, e.g. '2027-01-01'.
   Sundays and Mondays are closed anyway and need no entry.
   EMPTY ON PURPOSE: the owner has not confirmed any dates yet.
   ------------------------------------------------------------------ */
const CLOSED_DATES = [
];

const OPEN = 17 * 60, KITCHEN = 21 * 60 + 30, CLOSE = 23 * 60;   // minutes, Berlin time
const $ = id => document.getElementById(id);
const en = () => document.body.classList.contains('en');

/* Date and time in Berlin, whatever time zone the guest's phone is in */
const berlin = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
    weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday),
    min: +p.hour * 60 + +p.minute
  };
};
const weekday = iso => new Date(iso + 'T12:00').getDay();
const isClosed = iso => [0, 1].includes(weekday(iso)) || CLOSED_DATES.includes(iso);

/* "Open today?" line */
const heute = () => {
  const b = berlin();
  let s, on = false;
  if (CLOSED_DATES.includes(b.date)) s = ['Heute geschlossen', 'Closed today'];
  else if (b.day < 2) s = ['Heute Ruhetag, Dienstag ab 17 Uhr', 'Closed today, open Tuesday from 5 pm'];
  else if (b.min < OPEN) s = ['Heute ab 17 Uhr geöffnet', 'Open today from 5 pm'], on = true;
  else if (b.min < KITCHEN) s = ['Jetzt geöffnet, Küche bis 21:30 Uhr', 'Open now, kitchen until 9:30 pm'], on = true;
  else if (b.min < CLOSE) s = ['Jetzt geöffnet bis 23 Uhr', 'Open now until 11 pm'], on = true;
  else s = b.day === 6 ? ['Dienstag wieder ab 17 Uhr', 'Open again Tuesday from 5 pm']
                       : ['Morgen wieder ab 17 Uhr', 'Open again tomorrow from 5 pm'];
  const h = $('heute');
  h.className = 'heute' + (on ? ' auf1' : '');
  h.querySelector('.d').textContent = s[0];
  h.querySelector('.e').textContent = s[1];
};
heute();
setInterval(heute, 60000);

/* Larger text */
const gr = v => { document.body.classList.toggle('gross', v); $('gross').setAttribute('aria-pressed', v); };
try { gr(localStorage.getItem('gross') === '1'); } catch {}
$('gross').onclick = () => {
  const v = !document.body.classList.contains('gross');
  gr(v);
  try { localStorage.setItem('gross', v ? '1' : '0'); } catch {}
};

/* Menu tabs (WAI-ARIA tabs pattern). Without JS every panel simply shows. */
{
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const show = (t, focus) => {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      $(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  };
  tabs.forEach((t, n) => {
    t.onclick = () => { show(t); history.replaceState(null, '', '#' + t.getAttribute('aria-controls')); };
    t.onkeydown = e => {
      const k = { ArrowRight: n + 1, ArrowLeft: n - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      show(tabs[(k + tabs.length) % tabs.length], true);
    };
  });
  const fromHash = () => {
    const t = tabs.find(x => '#' + x.getAttribute('aria-controls') === location.hash);
    if (t) { show(t); $('karte').scrollIntoView(); }
  };
  if (tabs.length) { show(tabs[0]); fromHash(); addEventListener('hashchange', fromHash); }
}

/* Photo viewer */
document.querySelectorAll('.zoom').forEach(b => b.onclick = () => {
  const i = b.querySelector('img');
  $('big').src = i.dataset.big || i.getAttribute('src');
  $('big').alt = i.alt;
  $('dlg').showModal();
});
$('dlg').onclick = e => { if (e.target === $('dlg') || e.target === $('big')) $('dlg').close(); };

/* Reservation: the guest sends the request by email */
// Same-day tables by phone only (owner's rule): the form starts tomorrow.
const tomorrow = () => { const d = new Date(berlin().date + 'T12:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
$('tag').min = tomorrow();
$('zeit').innerHTML = Array.from({ length: 9 }, (_, i) => {
  const m = OPEN + i * 30, v = (m / 60 | 0) + ':' + (m % 60 ? '30' : '00');
  return `<option${v === '19:00' ? ' selected' : ''}>${v}</option>`;
}).join('');

const text = () => {
  const e = en(), n = $('gast').value;
  const d = new Date($('tag').value + 'T12:00').toLocaleDateString(e ? 'en-GB' : 'de-DE',
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  $('txt').textContent = [
    $('name').value.trim(),
    `${d}, ${$('zeit').value}${e ? '' : ' Uhr'}`,
    e ? `Guests: ${n}` : `Personen: ${n}`,
    $('mail').value.trim(),
    $('msg').value.trim()
  ].filter(Boolean).join('\n');
  $('mailto').href = 'mailto:restaurant-berlinchen@gmx.de?subject=' +
    encodeURIComponent(e ? 'Table request' : 'Tischanfrage') + '&body=' + encodeURIComponent($('txt').textContent);
};

const check = () => {
  const b = berlin(), day = $('tag').value;
  return [
    ['name', !$('name').value.trim(), 'Bitte geben Sie Ihren Namen ein.', 'Please enter your name.'],
    ['mail', !/^\S+@\S+\.\S+$/.test($('mail').value.trim()), 'Bitte geben Sie eine gültige E-Mail-Adresse ein.', 'Please enter a valid email address.'],
    ['tag', !day, 'Bitte wählen Sie ein Datum.', 'Please choose a date.'],
    ['tag', day === b.date, 'Für heute reservieren wir nur telefonisch. Bitte rufen Sie an: 030 219 961 77.', 'Same-day reservations by phone only. Please call 030 219 961 77.'],
    ['tag', day < b.date, 'Dieses Datum liegt in der Vergangenheit. Bitte wählen Sie einen Tag ab morgen.', 'This date is in the past. Please choose a day from tomorrow onwards.'],
    ['tag', [0, 1].includes(weekday(day)), 'Sonntag und Montag ist Ruhetag. Bitte wählen Sie Dienstag bis Samstag.', 'We are closed on Sunday and Monday. Please choose Tuesday to Saturday.'],
    ['tag', CLOSED_DATES.includes(day), 'An diesem Tag ist das Restaurant geschlossen. Bitte wählen Sie einen anderen Tag.', 'The restaurant is closed on this day. Please choose another day.'],
    ['gast', !(+$('gast').value >= 1), 'Bitte geben Sie die Personenzahl ein.', 'Please enter the number of guests.']
  ].find(x => x[1]);
};

const F = ['name', 'mail', 'tag', 'zeit', 'gast', 'msg'];
const show = (el, v) => { el.hidden = !v; el.style.display = v ? '' : 'none'; };

$('f').onsubmit = ev => {
  ev.preventDefault();
  const c = check();
  F.forEach(id => $(id).removeAttribute('aria-invalid'));
  $('err').textContent = c ? c[en() ? 3 : 2] : '';
  if (c) { $(c[0]).setAttribute('aria-invalid', 'true'); $(c[0]).focus(); return; }
  text();
  show($('f'), false); show($('send'), false);
  $('done').hidden = false;
  $('done').focus();
};
$('back').onclick = () => {
  $('done').hidden = true;
  show($('f'), true); show($('send'), true);
  $('name').focus();
};

/* Copy the prepared text, for guests whose email app does not open */
$('copy').onclick = async () => {
  const ok = ['Text kopiert. Fügen Sie ihn in eine E-Mail an restaurant-berlinchen@gmx.de ein.', 'Text copied. Paste it into an email to restaurant-berlinchen@gmx.de.'];
  try { await navigator.clipboard.writeText($('txt').textContent); $('copied').textContent = ok[en() ? 1 : 0]; }
  catch { getSelection().selectAllChildren($('txt')); $('copied').textContent = en() ? 'Please copy the selected text.' : 'Bitte kopieren Sie den markierten Text.'; }
};

/* Language */
const setL = v => {
  document.body.classList.toggle('en', v);
  document.documentElement.lang = v ? 'en' : 'de';
  $('err').textContent = '';
  $('copied').textContent = '';
  if (!$('done').hidden) text();
};
let L;
try { L = localStorage.getItem('lang'); } catch {}
// No choice saved yet: follow the browser (German browsers get German, everyone else English)
setL(L ? L === 'en' : !/^de\b/i.test(navigator.language || 'de'));
$('lang').onclick = () => {
  setL(!en());
  try { localStorage.setItem('lang', en() ? 'en' : 'de'); } catch {}
};
}
