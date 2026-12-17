/* ===== MROŹNIA / ODPADY (6.8) =====
 * Magazynier zgłasza towar do mroźni (przeterminowany / uszkodzony) ze zdjęciami towaru i etykiety.
 * Kierownik (Piotr, Marcin, biuro) zatwierdza albo odrzuca, a potem oznacza odbiór do utylizacji.
 */
var OD = { lista: [], czeka: 0, filtr: '', zdj: [], foto: {}, wczytano: false, zajety: false, odrzId: 0, wedzId: 0, cel: 'WEDZ' };
(function () {
  var st = document.createElement('style');
  st.textContent =
    '.tabs{grid-template-columns:repeat(3,1fr)!important}' +
    '#tabOdp .cnt{background:#f59e0b;color:#1a1204}' +
    '.oNowy{width:100%;padding:15px;font-weight:800;border-radius:14px;background:#0ea5e9;border-color:#0ea5e9;color:#04121c;margin-bottom:10px}' +
    '.oFil{display:flex;gap:6px;overflow-x:auto;margin-bottom:10px}.oFil button{flex:0 0 auto;padding:8px 12px;border-radius:20px;font-size:.82rem;font-weight:700;color:var(--mut)}' +
    '.oFil button.on{background:var(--blue);border-color:var(--blue);color:#fff}' +
    '.oKarta{background:var(--card,#151d2e);border:1px solid #2a3550;border-radius:14px;padding:12px;margin-bottom:10px}' +
    '.oKarta.CZEKA{border-color:#f59e0b}.oTop{display:flex;gap:8px;align-items:flex-start}.oTow{flex:1;font-weight:800;font-size:1.02rem;overflow-wrap:anywhere}' +
    '.oIl{font-weight:800;font-size:1.05rem;white-space:nowrap}.oInf{color:var(--mut);font-size:.8rem;margin-top:4px;line-height:1.45}' +
    '.oSt{display:inline-block;padding:2px 8px;border-radius:10px;font-size:.72rem;font-weight:800;margin-top:6px}' +
    '.oSt.CZEKA{background:#78350f;color:#fde68a}.oSt.ZATW{background:#0c4a6e;color:#bae6fd}.oSt.ODRZ{background:#7f1d1d;color:#fecaca}.oSt.UTYL{background:#14532d;color:#bbf7d0}.oSt.WEDZ{background:#7c2d12;color:#fed7aa}.oAkc .wd{color:#fdba74;border-color:rgba(249,115,22,.6)}' +
    '.oFot{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.oFot img,.oFot span{width:74px;height:74px;object-fit:cover;border-radius:10px;border:1px solid #2a3550;background:#0f172a}' +
    '.oFot span{display:flex;align-items:center;justify-content:center;font-size:.7rem;color:var(--mut)}' +
    '.oAkc{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}.oAkc button{flex:1;padding:11px 6px;border-radius:12px;font-weight:800;font-size:.86rem}' +
    '.oAkc .ok{background:var(--green);border-color:var(--green);color:#04150f}.oAkc .no{color:#fca5a5;border-color:rgba(239,68,68,.6)}' +
    '.oSum{background:#0c4a6e;color:#e0f2fe;border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:.86rem}' +
    '.oSum button{margin-top:8px;width:100%;padding:11px;border-radius:12px;font-weight:800;background:#14532d;border-color:#14532d;color:#dcfce7}' +
    '.oZd{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}.oZd label{display:flex;align-items:center;justify-content:center;gap:4px;padding:13px 6px;border:1px dashed #475569;border-radius:12px;font-weight:700;font-size:.86rem;text-align:center;cursor:pointer}' +
    '.oZd input{display:none}.oPodg{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.oPodg div{position:relative}.oPodg img{width:78px;height:78px;object-fit:cover;border-radius:10px}' +
    '.oPodg b{position:absolute;top:-6px;right:-6px;background:#dc2626;color:#fff;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:.8rem;cursor:pointer}' +
    '#oDuze{position:fixed;inset:0;z-index:700;background:rgba(0,0,0,.94);display:none;align-items:center;justify-content:center}#oDuze img{max-width:100%;max-height:100%}' +
    '#oDuze button{position:absolute;top:calc(env(safe-area-inset-top) + 10px);right:10px;padding:10px 14px;border-radius:12px;font-weight:800}';
  document.head.appendChild(st);

  var b = document.createElement('button');
  b.id = 'tabOdp';
  b.innerHTML = '🧊 Mroźnia <span class="cnt" id="cntOdp" style="display:none">0</span>';
  b.onclick = function () { widok('odp'); };
  $('tabs').appendChild(b);

  var v = document.createElement('div');
  v.id = 'vOdp'; v.style.display = 'none';
  v.innerHTML = '<button class="oNowy" onclick="odpNowy()">➕ Zgłoś towar do mroźni / odpady</button>' +
    '<div class="oFil" id="oFil"></div><div id="oSum"></div><div id="oLista"><div class="empty">Pobieranie...</div></div>';
  var h = $('vHist');
  h.parentNode.insertBefore(v, h.nextSibling);

  var m = document.createElement('div');
  m.className = 'modal'; m.id = 'mOdp';
  m.innerHTML = '<div class="mc"><h3>🧊 Towar do mroźni / odpady</h3>' +
    '<div class="muted">Zgłoszenie trafi do zatwierdzenia przez Piotra lub Marcina.</div>' +
    '<div class="lbl">Towar</div><input type="text" id="oTowar" list="oTowLista" autocomplete="off" placeholder="np. BOCZEK ŚW BS" style="text-transform:uppercase">' +
    '<div class="g2"><div><div class="lbl">Ilość</div><input type="text" inputmode="decimal" id="oIlosc" autocomplete="off"></div>' +
    '<div><div class="lbl">Jednostka</div><select id="oJedn"><option>kg</option><option>szt.</option><option>kart.</option><option>opak.</option></select></div></div>' +
    '<div class="g2"><div><div class="lbl">Dostawca</div><input type="text" id="oDost" list="oDostLista" autocomplete="off" style="text-transform:uppercase"></div>' +
    '<div><div class="lbl">Termin na etykiecie</div><input type="date" id="oTermin"></div></div>' +
    '<div class="lbl">Powód</div><select id="oPowod"><option>Przeterminowane</option><option>Krótki termin</option><option>Uszkodzone opakowanie</option><option>Zepsute / zapach / kolor</option><option>Zwrot od klienta</option><option>Inne</option></select>' +
    '<div class="lbl">Uwagi</div><input type="text" id="oUwagi" autocomplete="off" placeholder="np. skąd, ile sztuk w kartonie">' +
    '<div class="lbl">Zdjęcia (towar + etykieta)</div>' +
    '<div class="oZd"><label>📷 Zdjęcie towaru<input type="file" accept="image/*" capture="environment" onchange="odpFoto(this)"></label>' +
    '<label>🏷 Zdjęcie etykiety<input type="file" accept="image/*" capture="environment" onchange="odpFoto(this)"></label></div>' +
    '<div class="oZd" style="grid-template-columns:1fr"><label>🖼 Dodaj z galerii<input type="file" accept="image/*" multiple onchange="odpFoto(this)"></label></div>' +
    '<div class="oPodg" id="oPodg"></div>' +
    '<button class="submit" id="oZapisz" onclick="odpZapisz()">ZGŁOŚ</button>' +
    '<button class="wide" onclick="zamknij(\'mOdp\')">✖ Anuluj</button></div>' +
    '<datalist id="oTowLista"></datalist><datalist id="oDostLista"></datalist>';
  document.body.appendChild(m);

  var r = document.createElement('div');
  r.className = 'modal'; r.id = 'mOdpOdrz';
  r.innerHTML = '<div class="mc"><h3>Odrzuć zgłoszenie</h3><div class="muted" id="oOdrzOpis"></div>' +
    '<div class="lbl">Dlaczego? (zobaczy to magazyn)</div><input type="text" id="oOdrzPow" autocomplete="off" placeholder="np. towar dobry – wraca na sprzedaż">' +
    '<button class="submit" style="background:#dc2626;border-color:#dc2626" onclick="odpOdrzucZapisz()">ODRZUĆ</button>' +
    '<button class="wide" onclick="zamknij(\'mOdpOdrz\')">✖ Anuluj</button></div>';
  document.body.appendChild(r);

  var w = document.createElement('div');
  w.className = 'modal'; w.id = 'mOdpWedz';
  w.innerHTML = '<div class="mc"><h3 id="oWedzTyt">🔥 Do wędzenia</h3><div class="muted" id="oWedzOpis"></div>' +
    '<div class="lbl" id="oWedzLbl">Ile dajesz?</div><div class="g2"><input type="text" inputmode="decimal" id="oWedzIl" autocomplete="off"><div class="muted" id="oWedzJedn" style="align-self:center"></div></div>' +
    '<div class="legend">Jeśli wpiszesz mniej, reszta zostanie w mroźni jako osobna pozycja.</div>' +
    '<div class="lbl">Uwagi (opcjonalnie)</div><input type="text" id="oWedzUw" autocomplete="off" placeholder="np. na kiełbasę / odbiór firmy">' +
    '<button class="submit" id="oWedzBtn" onclick="odpWedzZapisz()">ZAPISZ</button>' +
    '<button class="wide" onclick="zamknij(\'mOdpWedz\')">✖ Anuluj</button></div>';
  document.body.appendChild(w);

  var d = document.createElement('div');
  d.id = 'oDuze'; d.onclick = function () { d.style.display = 'none'; };
  d.innerHTML = '<img id="oDuzeImg" alt=""><button>✖ Zamknij</button>';
  document.body.appendChild(d);

  setTimeout(odpIle, 1500);
  setInterval(function () { if (!document.hidden && !OD.zajety && !modalOtwarty()) odpIle(); }, 90000);
})();

var odpWidokOrg = widok;
widok = function (w) {
  if (w === 'odp') {
    odpWidokOrg('lista');
    $('vLista').style.display = 'none';
    $('vOdp').style.display = 'block';
    $('tabLista').className = '';
    $('tabOdp').className = 'on';
    S.widok = 'odp';
    if (!OD.filtr) OD.filtr = pelne() && OD.czeka ? 'CZEKA' : 'WSZ';
    if (OD.wczytano) odpRender();
    odpLaduj();
    return;
  }
  $('vOdp').style.display = 'none';
  $('tabOdp').className = '';
  odpWidokOrg(w);
};

function odpApi(f, a) {
  return sbApi(f, [a || {}]).then(function (j) {
    if (!j || j.status !== 'OK') throw new Error((j && j.message) || 'Błąd serwera.');
    return j;
  });
}
function odpUstaw(j) {
  OD.lista = j.lista || []; OD.czeka = j.czeka || 0; OD.wczytano = true;
  var c = $('cntOdp'); c.textContent = OD.czeka; c.style.display = OD.czeka && pelne() ? '' : 'none';
  $('oTowLista').innerHTML = (j.towary || []).map(function (t) { return '<option value="' + esc(t) + '">'; }).join('');
  $('oDostLista').innerHTML = (j.dostawcy || []).map(function (t) { return '<option value="' + esc(t) + '">'; }).join('');
  if (S.widok === 'odp') odpRender();
}
function odpIle() { odpApi('pobierzOdpady').then(odpUstaw).catch(function () {}); }
function odpLaduj() {
  odpApi('pobierzOdpady').then(odpUstaw).catch(function (e) {
    if (!OD.wczytano) $('oLista').innerHTML = '<div class="empty">Nie udało się pobrać listy: ' + esc(e.message) + '</div>';
  });
}

var OD_ST = { CZEKA: '⏳ Czeka na zatwierdzenie', ZATW: '🧊 W mroźni (zatwierdzone)', ODRZ: '✖ Odrzucone', UTYL: '♻️ Do utylizacji', WEDZ: '🔥 Do wędzenia' };
function odpLiczba(n) { return String(Math.round(Number(n) * 1000) / 1000).replace('.', ','); }
function odpData(d) { return d ? String(d).slice(8, 10) + '.' + String(d).slice(5, 7) + '.' + String(d).slice(0, 4) : ''; }
function odpRender() {
  var ile = { CZEKA: 0, ZATW: 0, WEDZ: 0, ODRZ: 0, UTYL: 0 };
  OD.lista.forEach(function (x) { ile[x.status]++; });
  var f = [['CZEKA', '⏳ Czeka'], ['ZATW', '🧊 W mroźni'], ['WEDZ', '🔥 Wędzenie'], ['ODRZ', '✖ Odrzucone'], ['UTYL', '♻️ Utylizacja'], ['WSZ', 'Wszystkie']];
  $('oFil').innerHTML = f.map(function (p) {
    return '<button class="' + (OD.filtr === p[0] ? 'on' : '') + '" onclick="OD.filtr=\'' + p[0] + '\';odpRender()">' + p[1] +
      (p[0] !== 'WSZ' ? ' (' + ile[p[0]] + ')' : '') + '</button>';
  }).join('');
  var l = OD.lista.filter(function (x) { return OD.filtr === 'WSZ' || x.status === OD.filtr; });
  var sum = '';
  if ((OD.filtr === 'ZATW' || OD.filtr === 'WEDZ') && l.length) {
    var kg = {}; l.forEach(function (x) { kg[x.jedn] = (kg[x.jedn] || 0) + Number(x.ilosc); });
    if (OD.filtr === 'WEDZ') sum = '<div class="oSum" style="background:#7c2d12;color:#ffedd5">Do wędzenia (ostatnie 90 dni): <b>' + Object.keys(kg).map(function (j) { return odpLiczba(kg[j]) + ' ' + j; }).join(' + ') + '</b> (' + l.length + ' poz.)</div>';
    else sum = '<div class="oSum">W mroźni: <b>' + Object.keys(kg).map(function (j) { return odpLiczba(kg[j]) + ' ' + j; }).join(' + ') + '</b> (' + l.length + ' poz.)' +
      '<button onclick="odpUtylWszystkie(this)">♻️ Wszystko z mroźni do utylizacji</button>' + '</div>';
  }
  $('oSum').innerHTML = sum;
  if (!l.length) { $('oLista').innerHTML = '<div class="empty">' + (OD.filtr === 'CZEKA' ? 'Nic nie czeka na zatwierdzenie.' : 'Brak zgłoszeń.') + '</div>'; return; }
  $('oLista').innerHTML = l.map(odpKarta).join('');
  odpMiniatury();
}
function odpKarta(x) {
  var p = pelne(), ja = x.wpisal === S.user || (SESJA && x.wpisal === SESJA.kierowca);
  var inf = [];
  if (x.dostawca) inf.push('Dostawca: <b>' + esc(x.dostawca) + '</b>');
  if (x.termin) inf.push('Termin: <b>' + odpData(x.termin) + '</b>');
  if (x.powod) inf.push(esc(x.powod));
  var h = '<div class="oKarta ' + x.status + '"><div class="oTop"><div class="oTow">' + esc(x.towar) + '</div><div class="oIl">' + odpLiczba(x.ilosc) + ' ' + esc(x.jedn) + '</div></div>' +
    '<div class="oInf">' + inf.join(' · ') + (x.uwagi ? '<br>💬 ' + esc(x.uwagi) : '') +
    '<br>Zgłosił: <b>' + esc(x.wpisal) + '</b>, ' + esc(x.wpisano) +
    (x.decKto ? '<br>' + (x.status === 'ODRZ' ? 'Odrzucił' : 'Zatwierdził') + ': <b>' + esc(x.decKto) + '</b>, ' + esc(x.decKiedy) + (x.decUwagi ? ' – ' + esc(x.decUwagi) : '') : '') +
    (x.wedzKto ? '<br>Do wędzenia: <b>' + esc(x.wedzKto) + '</b>, ' + esc(x.wedzKiedy) : '') +
    (x.zId ? '<br><i>Reszta z pozycji, z której część poszła do wędzenia</i>' : '') +
    (x.utylKto ? '<br>Do utylizacji: ' + esc(x.utylKto) + ', ' + esc(x.utylKiedy) : '') + '</div>' +
    '<span class="oSt ' + x.status + '">' + OD_ST[x.status] + '</span>';
  h += '<div class="oFot">' + (x.foto.length ? x.foto.map(function (id) {
    return OD.foto[id] ? '<img src="' + OD.foto[id] + '" onclick="odpDuze(' + id + ')">' : '<span data-f="' + id + '" onclick="odpDuze(' + id + ')">📷 …</span>';
  }).join('') : '<span>bez zdjęć</span>') + '</div>';
  var akc = '';
  if (p && x.status === 'CZEKA') akc = '<button class="ok" onclick="odpZmien(' + x.id + ',\'ZATW\',this)">✅ Zatwierdź – do mroźni</button><button class="no" onclick="odpOdrzuc(' + x.id + ')">✖ Odrzuć</button>';
  else if (x.status === 'ZATW') akc = '<button class="wd" onclick="odpCel(' + x.id + ',\'WEDZ\')">🔥 Do wędzenia</button><button onclick="odpCel(' + x.id + ',\'UTYL\')">♻️ Do utylizacji</button>' +
    (p ? '<button onclick="odpZmien(' + x.id + ',\'COFNIJ\',this)">↩ Cofnij</button>' : '');
  else if (p && (x.status === 'ODRZ' || x.status === 'UTYL' || x.status === 'WEDZ')) akc = '<button onclick="odpZmien(' + x.id + ',\'COFNIJ\',this)">↩ Cofnij decyzję</button>';
  if ((ja && x.status === 'CZEKA') || p) akc += '<button class="no" onclick="odpUsun(' + x.id + ',this)">🗑 Usuń</button>';
  if (akc) h += '<div class="oAkc">' + akc + '</div>';
  return h + '</div>';
}
function odpMiniatury() {
  var s = document.querySelectorAll('#oLista span[data-f]');
  Array.prototype.forEach.call(s, function (el) {
    var id = el.getAttribute('data-f');
    odpPobierzFoto(id).then(function (src) {
      var i = document.createElement('img'); i.src = src; i.onclick = function () { odpDuze(id); };
      if (el.parentNode) el.parentNode.replaceChild(i, el);
    }).catch(function () { el.textContent = '—'; });
  });
}
function odpPobierzFoto(id) {
  if (OD.foto[id]) return Promise.resolve(OD.foto[id]);
  return odpApi('zdjecieOdpadu', { id: id }).then(function (j) { OD.foto[id] = j.jpg; return j.jpg; });
}
function odpDuze(id) {
  var d = $('oDuze'), i = $('oDuzeImg'); i.src = OD.foto[id] || ''; d.style.display = 'flex';
  if (!OD.foto[id]) odpPobierzFoto(id).then(function (s) { i.src = s; });
}

/* ---------- zgłoszenie ---------- */
function odpNowy() {
  ['oTowar', 'oIlosc', 'oDost', 'oTermin', 'oUwagi'].forEach(function (k) { $(k).value = ''; });
  $('oJedn').value = 'kg'; $('oPowod').selectedIndex = 0;
  OD.zdj = []; odpPodglad();
  var b = $('oZapisz'); b.disabled = false; b.textContent = 'ZGŁOŚ';
  pokaz('mOdp');
}
function odpFoto(inp) {
  var pliki = Array.prototype.slice.call(inp.files || []);
  inp.value = '';
  pliki.forEach(function (f) {
    if (OD.zdj.length >= 4) { toast('Najwyżej 4 zdjęcia.', false); return; }
    odpZmniejsz(f).then(function (d) { if (OD.zdj.length < 4) { OD.zdj.push(d); odpPodglad(); } })
      .catch(function () { toast('Nie udało się wczytać zdjęcia.', false); });
  });
}
// zdjęcie z telefonu zmniejszone do 1024 px (JPEG ~100 KB) – mało danych, etykieta czytelna po powiększeniu
function odpZmniejsz(f) {
  return new Promise(function (ok, zle) {
    var u = URL.createObjectURL(f), img = new Image();
    img.onload = function () {
      var k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
      var c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      var d = c.toDataURL('image/jpeg', 0.55);
      if (d.indexOf('data:image/jpeg') !== 0) { zle(new Error('jpeg')); return; }
      ok(d);
    };
    img.onerror = function () { URL.revokeObjectURL(u); zle(new Error('img')); };
    img.src = u;
  });
}
function odpPodglad() {
  $('oPodg').innerHTML = OD.zdj.map(function (d, i) { return '<div><img src="' + d + '"><b onclick="OD.zdj.splice(' + i + ',1);odpPodglad()">✖</b></div>'; }).join('');
}
function odpZapisz() {
  if (OD.zajety) return;
  var a = { towar: $('oTowar').value, ilosc: $('oIlosc').value, jedn: $('oJedn').value, dostawca: $('oDost').value, termin: $('oTermin').value,
            powod: $('oPowod').value, uwagi: $('oUwagi').value, zdjecia: OD.zdj };
  if (!a.towar.trim()) { toast('Wpisz, jaki to towar.', false); return; }
  if (!a.ilosc.trim()) { toast('Wpisz ilość.', false); return; }
  if (!OD.zdj.length && !pelne()) { toast('Dodaj zdjęcie towaru i etykiety.', false); return; }
  var b = $('oZapisz'); b.disabled = true; b.textContent = 'Wysyłam…'; OD.zajety = true;
  odpApi('zapiszOdpad', a).then(function (j) {
    OD.zajety = false; zamknij('mOdp'); OD.filtr = 'WSZ'; odpUstaw(j); toast('✅ ' + (j.message || 'Zgłoszono.'), true);
  }).catch(function (e) {
    OD.zajety = false; b.disabled = false; b.textContent = 'ZGŁOŚ'; toast(e.message, false);
  });
}

/* ---------- decyzje ---------- */
function odpZmien(id, akcja, btn, uwagi) {
  if (OD.zajety) return;
  OD.zajety = true; if (btn) btn.disabled = true;
  odpApi('zmienOdpad', { id: id, akcja: akcja, uwagi: uwagi || '' }).then(function (j) {
    OD.zajety = false; odpUstaw(j); toast('✅ ' + (j.message || 'Zapisano.'), true);
    if (OD.filtr === 'CZEKA' && !OD.czeka) { OD.filtr = 'WSZ'; odpRender(); }
  }).catch(function (e) { OD.zajety = false; if (btn) btn.disabled = false; toast(e.message, false); });
}
function odpOdrzuc(id) {
  var x = OD.lista.filter(function (y) { return y.id === id; })[0];
  OD.odrzId = id; $('oOdrzPow').value = '';
  $('oOdrzOpis').textContent = x ? x.towar + ' – ' + odpLiczba(x.ilosc) + ' ' + x.jedn + ' (zgłosił ' + x.wpisal + ')' : '';
  pokaz('mOdpOdrz'); $('oOdrzPow').focus();
}
function odpOdrzucZapisz() {
  var u = $('oOdrzPow').value.trim();
  if (!u) { toast('Wpisz, dlaczego odrzucasz.', false); return; }
  zamknij('mOdpOdrz'); odpZmien(OD.odrzId, 'ODRZ', null, u);
}
function odpCel(id, cel) {
  var x = OD.lista.filter(function (y) { return y.id === id; })[0];
  if (!x) return;
  OD.wedzId = id; OD.cel = cel;
  var w = cel === 'WEDZ';
  $('oWedzTyt').textContent = w ? '🔥 Do wędzenia' : '♻️ Do utylizacji';
  $('oWedzLbl').textContent = w ? 'Ile dajesz do wędzenia?' : 'Ile idzie do utylizacji?';
  var b = $('oWedzBtn'); b.textContent = w ? '🔥 DO WĘDZENIA' : '♻️ DO UTYLIZACJI';
  b.style.background = b.style.borderColor = w ? '#ea580c' : '#15803d';
  $('oWedzOpis').textContent = x.towar + ' – w mroźni ' + odpLiczba(x.ilosc) + ' ' + x.jedn;
  $('oWedzIl').value = odpLiczba(x.ilosc); $('oWedzJedn').textContent = x.jedn; $('oWedzUw').value = '';
  pokaz('mOdpWedz');
}
function odpWedzZapisz() {
  if (OD.zajety) return;
  var il = $('oWedzIl').value.trim();
  if (!il) { toast('Wpisz ilość.', false); return; }
  OD.zajety = true;
  odpApi('wedzOdpad', { id: OD.wedzId, cel: OD.cel, ilosc: il, uwagi: $('oWedzUw').value }).then(function (j) {
    OD.zajety = false; zamknij('mOdpWedz'); odpUstaw(j); toast('✅ ' + (j.message || 'Zapisano.'), true);
    if (OD.filtr === 'CZEKA' && !OD.czeka) { OD.filtr = 'WSZ'; odpRender(); }
  }).catch(function (e) { OD.zajety = false; toast(e.message, false); });
}
function odpUsun(id, btn) {
  if (btn.getAttribute('data-p') !== '1') {
    btn.setAttribute('data-p', '1'); btn.textContent = 'Na pewno? Dotknij jeszcze raz';
    setTimeout(function () { if (btn) { btn.removeAttribute('data-p'); btn.textContent = '🗑 Usuń'; } }, 4000);
    return;
  }
  odpZmien(id, 'usun', btn);
}
function odpUtylWszystkie(btn) {
  if (btn.getAttribute('data-p') !== '1') {
    btn.setAttribute('data-p', '1'); btn.textContent = 'Na pewno CAŁA mroźnia do utylizacji? Dotknij jeszcze raz';
    return;
  }
  if (OD.zajety) return;
  OD.zajety = true; btn.disabled = true;
  odpApi('utylizujWszystkie').then(function (j) { OD.zajety = false; odpUstaw(j); toast('✅ ' + j.message, true); })
    .catch(function (e) { OD.zajety = false; btn.disabled = false; toast(e.message, false); });
}

var odpPrawaOrg = prawa;
prawa = function () {
  odpPrawaOrg();
  var c = $('cntOdp'); if (c) c.style.display = OD.czeka && pelne() ? '' : 'none';
  if (S.widok === 'odp' && OD.wczytano) odpRender();
};
