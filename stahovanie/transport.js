(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const val = id => el(id).value.trim();
  const choice = id => el(id).selectedOptions[0].textContent;
  const t = (sk,en) => document.documentElement.lang === 'sk' ? sk : en;
  const form = el('request');
  const hour = 3600000;
  const local = new Intl.DateTimeFormat('sv-SE', {
    timeZone:'Europe/Bratislava', year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  });
  const stamp = ms => local.format(ms).replace(',','').replace(' ','T');
  el('day').min = stamp(Date.now()).slice(0,10);
  let revision = 0;
  function resetResult() {
    revision++;
    el('status').textContent = '';
    el('status').dataset.kind = '';
    el('result').hidden = true;
    el('preview').value = '';
    for (const id of ['email','sms']) el(id).removeAttribute('href');
    el('check').disabled = false;
  }
  function updateOptions() {
    const tow = val('service') === '3';
    el('extras').hidden = val('service') !== '1';
    if (el('extras').hidden) el('clean').checked = false;
    const own = ['1','2'].includes(val('vehicle'));
    if (tow && !own) el('vehicle').value = '1';
    for (const i of [0,3,4]) el('vehicle').options[i].disabled = tow;
    const required = tow || own;
    el('weightLabel').hidden = !required;
    el('weight').disabled = !required;
    el('weight').required = required;
    el('weight').max = val('vehicle') === '1' ? 730 : 1300;
  }
  updateOptions();
  form.addEventListener('input',resetResult);
  form.addEventListener('change',()=>{resetResult();updateOptions();});
  window.addEventListener('pageshow',()=>{resetResult();updateOptions();});

  async function checkCalendar(start,end) {
    if (end > Date.now()+31*24*hour) return 'manual';
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),9000);
    try {
      const response = await fetch(AVAILABILITY_API,{cache:'no-store',signal:controller.signal});
      if (!response.ok) return 'manual';
      const data = await response.json();
      if (data.error || data.ok === false || !Array.isArray(data.busy)) return 'manual';
      for (const slot of data.busy) {
        const a = Date.parse(slot.start), b = Date.parse(slot.end);
        if (!(a < b)) return 'manual';
        if (start < b && end > a) return 'busy';
      }
      return 'clear';
    } catch { return 'manual'; }
    finally { clearTimeout(timeout); }
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    resetResult();
    const current = revision;
    const status = el('status');
    for (const id of ['origin','dest','cargo']) {
      if (!val(id)) {
        status.textContent = t('Vyplňte trasu a náklad.','Enter the route and load.');
        el(id).focus();
        return;
      }
    }
    const when = val('day')+'T'+val('clock');
    // Both possible Slovak UTC offsets. Do not silently shift DST gaps or ambiguous times.
    const candidates = ['+01:00','+02:00'].map(offset=>Date.parse(when+offset))
      .filter(ms=>Number.isFinite(ms) && stamp(ms)===when);
    if (candidates.length!==1 || candidates[0]<=Date.now()) {
      status.textContent = t('Vyberte budúci čas mimo hodiny zmeny času.','Choose a future time outside the clock change hour.');
      return;
    }
    const start = candidates[0], end = start+Number(val('hours'))*hour;
    el('check').disabled = true;
    status.textContent = t('Overujem termín…','Checking availability…');
    const kind = await checkCalendar(start,end);
    if (revision !== current) return;
    el('check').disabled = false;
    status.dataset.kind = kind;
    status.textContent = {
      clear:t('V kalendári nemám v tomto čase iný záznam. Termín, vozidlo a cenu ešte potvrdím.','No calendar conflict found. I still need to confirm the time, vehicle and price.'),
      busy:t('Čas sa prekrýva s inou rezerváciou. Zmeňte termín alebo pošlite dopyt na náhradný čas.','Calendar conflict. Change the time or request an alternative.'),
      manual:t('Termín sa nepodarilo overiť alebo je mimo 31 dní. Dostupnosť preverím osobne.','Calendar unavailable or outside the 31-day window. I will check manually.')
    }[kind];
    const help = ['load','unload','carry','pack'].filter(id=>el(id).checked).map(id=>el(id).parentNode.textContent.trim());
    const body = [
      t('ERINKA TRANSPORT – DOPYT','ERINKA TRANSPORT – REQUEST'),
      choice('service'),choice('vehicle')+(el('weight').disabled?'':' ('+val('weight')+' kg)'),
      when.replace('T',' ')+' / '+choice('hours')+' (Košice)',
      val('origin')+' → '+val('dest'),val('cargo'),
      help.length ? t('Pomoc pri ','Help with ')+help.join(', ') : t('Bez pomoci','No help needed'),
      el('clean').checked && val('service')==='1' ? t('Prosím aj o samostatnú ponuku na upratanie.','Please quote separately for cleaning.') : '',
      val('notes'),kind==='busy'?t('Prosím o náhradný termín.','Please suggest another time.'):t('Prosím o potvrdenie termínu a ceny.','Please confirm time and price.')
    ].filter(Boolean).join('\n');
    el('preview').value = body;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
    el('sms').href = 'sms:+421914208898'+(ios?'&':'?')+'body='+encodeURIComponent(body);
    el('email').href = 'mailto:erinkataxi@gmail.com?subject=Erinka%20Transport&body='+encodeURIComponent(body);
    el('result').hidden = false;
    status.scrollIntoView({block:'nearest'});
  });
})();
