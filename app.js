const PRICING = {
      szobor: {
        nev: '3D fotószobor',
        fotoKotelezo: true,
        valtozatok: {
          egy:   { nev: 'Egy alak',  egyszinu: 14900, festett: 39900 },
          paros: { nev: 'Két alak',  egyszinu: 19900, festett: 59900 }
        },
        kivitelek: { egyszinu: 'egyszínű', festett: 'kézzel festett' },
        meretek: {
          '15': { nev: '15 cm', felar: 0 },
          '20': { nev: '20 cm', felar: 4500 }
        },
        szinek: ['Matt csontfehér', 'Fehér márvány', 'Matt hamuszürke', 'Bronz'],
        extrak: {
          festokeszlet: { nev: 'Festőkészlet', ar: 3900 },
          nfc:          { nev: 'NFC-címke',    ar: 1990 }
        },
        hatarido: { egyszinu: 3, festett: 5, nagyMeretTobblet: 2 }
      },
      aprosag: {
        nev: 'Kreatív apróságok',
        fotoKotelezo: false,
        valtozatok: {
          szett:      { nev: '3 db-os kifesthető mini figura szett festékkel', ar: 3900 },
          kulcstarto: { nev: 'Névre szóló kisállat-kulcstartó',                ar: 2490 }
        },
        extrak: {
          nfc: { nev: 'NFC-címke', ar: 1990 }
        },
        hatarido: 3
      },
      litofan: {
        nev: 'Világító fotós litofán',
        fotoKotelezo: false,
        hamarosan: true
      }
    };

    const SZALLITAS = {
      automata:  { nev: 'Szállítás csomagautomatába', ar: 1290 },
      hazhoz:    { nev: 'Szállítás házhoz, törékeny kezeléssel', ar: 3990 },
      szemelyes: { nev: 'Személyes átvétel Mogyoródon', ar: 0 }
    };

    const FOTO_MAX_MB = 10;
    const FOTO_KITERJESZTESEK = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'];

    const NBSP = '\u00A0';
    const $ = (id) => document.getElementById(id);

    function formatFt(osszeg) {
      return String(osszeg).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP) + NBSP + 'Ft';
    }

    function szoveg(elem, ertek) { elem.textContent = ertek; }

    const menuGomb = $('menu-gomb');
    const mobilMenu = $('mobil-menu');

    function menuAllit(nyitva) {
      mobilMenu.hidden = !nyitva;
      menuGomb.setAttribute('aria-expanded', String(nyitva));
      menuGomb.setAttribute('aria-label', nyitva ? 'Menü bezárása' : 'Menü megnyitása');
      $('menu-ikon-nyit').hidden = nyitva;
      $('menu-ikon-zar').hidden = !nyitva;
    }

    menuGomb.addEventListener('click', () => menuAllit(mobilMenu.hidden));
    mobilMenu.addEventListener('click', (e) => { if (e.target.closest('a')) menuAllit(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobilMenu.hidden) { menuAllit(false); menuGomb.focus(); }
    });

    const litoKapcsolo = $('lito-kapcsolo');
    litoKapcsolo.addEventListener('click', () => {
      const be = litoKapcsolo.getAttribute('aria-checked') !== 'true';
      litoKapcsolo.setAttribute('aria-checked', String(be));
      $('lito').classList.toggle('be', be);
      szoveg($('lito-allapot'), be ? 'Felkapcsolva: meleg fénnyel átvilágított kép' : 'Lekapcsolva: letisztult fehér dombormű');
    });

    const urlap = $('urlap');
    let elozoTipus = 'szobor';

    function kivalasztas() {
      const e = urlap.elements;
      return {
        tipus: e['tipus'].value,
        szobor: {
          valtozat: e['szobor-valtozat'].value,
          kivitel: e['szobor-kivitel'].value,
          meret: e['szobor-meret'].value,
          szin: e['szobor-szin'].value,
          festokeszlet: $('szobor-festokeszlet').checked,
          nfc: $('szobor-nfc').checked
        },
        aprosag: {
          valtozat: e['aprosag-valtozat'].value,
          nfc: $('aprosag-nfc').checked
        },
        atvetel: $('atvetel').value
      };
    }

    function szamol(k) {
      const tetelek = [];
      let tol = false;
      let napok = null;
      let termek = '';

      if (k.tipus === 'szobor') {
        const p = PRICING.szobor;
        const v = p.valtozatok[k.szobor.valtozat];
        const meret = p.meretek[k.szobor.meret];
        const festett = k.szobor.kivitel === 'festett';
        tol = festett;
        termek = v.nev + ', ' + p.kivitelek[k.szobor.kivitel] + ', ' + meret.nev;
        tetelek.push({ nev: termek.replace(', ' + meret.nev, ', 15 cm'), ar: v[k.szobor.kivitel], tol: festett });
        if (meret.felar > 0) tetelek.push({ nev: meret.nev + '-es méret', ar: meret.felar });
        if (!festett) tetelek.push({ nev: 'Szín: ' + k.szobor.szin, megjegyzes: 'felár nélkül' });
        if (k.szobor.festokeszlet && !festett) { tetelek.push({ nev: p.extrak.festokeszlet.nev, ar: p.extrak.festokeszlet.ar }); termek += ', festőkészlettel'; }
        if (k.szobor.nfc) { tetelek.push({ nev: p.extrak.nfc.nev, ar: p.extrak.nfc.ar }); termek += ', NFC-címkével'; }
        if (!festett) termek += ' (' + k.szobor.szin.toLowerCase() + ')';
        napok = p.hatarido[k.szobor.kivitel] + (meret.felar > 0 ? p.hatarido.nagyMeretTobblet : 0);
      } else if (k.tipus === 'aprosag') {
        const p = PRICING.aprosag;
        const v = p.valtozatok[k.aprosag.valtozat];
        termek = v.nev;
        tetelek.push({ nev: v.nev, ar: v.ar });
        if (k.aprosag.nfc && k.aprosag.valtozat === 'kulcstarto') { tetelek.push({ nev: p.extrak.nfc.nev, ar: p.extrak.nfc.ar }); termek += ', NFC-címkével'; }
        napok = p.hatarido;
      } else {
        termek = PRICING.litofan.nev + ' (érdeklődés)';
      }

      const osszeg = tetelek.reduce((s, t) => s + (t.ar || 0), 0);
      return { tetelek, osszeg, tol, napok, termek, hamarosan: k.tipus === 'litofan' };
    }

    function vegosszegSzoveg(e) {
      if (e.hamarosan) return 'Hamarosan';
      return formatFt(e.osszeg) + (e.tol ? '-tól' : '');
    }

    function frissit() {
      const k = kivalasztas();
      const p = PRICING[k.tipus];

      if (k.tipus !== elozoTipus) {
        if (elozoTipus === 'szobor') { $('szobor-festokeszlet').checked = false; $('szobor-nfc').checked = false; urlap.elements['szobor-meret'].value = '15'; }
        if (elozoTipus === 'aprosag') { $('aprosag-nfc').checked = false; }
        elozoTipus = k.tipus;
        return frissit();
      }

      $('panel-szobor').hidden = k.tipus !== 'szobor';
      $('panel-aprosag').hidden = k.tipus !== 'aprosag';
      $('panel-litofan').hidden = k.tipus !== 'litofan';

      const festett = k.szobor.kivitel === 'festett';
      $('szin-mezo').hidden = festett;
      const keszlet = $('szobor-festokeszlet');
      keszlet.disabled = festett;
      if (festett && keszlet.checked) { keszlet.checked = false; return frissit(); }
      const sv = PRICING.szobor.valtozatok[k.szobor.valtozat];
      szoveg($('ar-egyszinu'), formatFt(sv.egyszinu));
      szoveg($('ar-festett'), formatFt(sv.festett) + '-tól');

      const apNfc = $('aprosag-nfc');
      apNfc.disabled = k.aprosag.valtozat !== 'kulcstarto';
      if (apNfc.disabled && apNfc.checked) { apNfc.checked = false; return frissit(); }

      const kellNfc = (k.tipus === 'szobor' && k.szobor.nfc) || (k.tipus === 'aprosag' && k.aprosag.nfc);
      $('nfc-mezo').hidden = !kellNfc;

      szoveg($('foto-jelzes'), p.fotoKotelezo ? '(kötelező)' : '(nem kötelező)');
      if (!p.fotoKotelezo) hibaTorol('foto');

      $('szandek-sor').hidden = k.tipus === 'litofan';
      $('fotonyilatkozat-sor').hidden = !fotoFajl;
      szoveg($('kuldes-felirat'), k.tipus === 'litofan' ? 'Szóljatok, ha rendelhető' : 'Kérem az ingyenes látványtervet');

      const e = szamol(k);
      const lista = $('osszesito-tetelek');
      lista.replaceChildren();
      if (e.hamarosan) {
        const li = document.createElement('li');
        li.className = 'text-stone-700 leading-relaxed';
        li.textContent = 'A litofán még nem rendelhető, ezért nincs ára.';
        lista.appendChild(li);
      }
      e.tetelek.forEach((t) => {
        const li = document.createElement('li');
        li.className = 'flex justify-between gap-4' + (t.megjegyzes ? ' text-stone-600' : '');
        const bal = document.createElement('span');
        bal.textContent = t.nev;
        const jobb = document.createElement('span');
        jobb.className = 'whitespace-nowrap';
        jobb.textContent = t.megjegyzes ? t.megjegyzes : formatFt(t.ar) + (t.tol ? '-tól' : '');
        li.append(bal, jobb);
        lista.appendChild(li);
      });
      szoveg($('osszesito-vegosszeg'), vegosszegSzoveg(e));

      const sz = SZALLITAS[k.atvetel];
      $('osszesito-szallitas').hidden = e.hamarosan;
      szoveg($('osszesito-szallitas'), sz.ar > 0 ? sz.nev + ': +' + formatFt(sz.ar) : sz.nev + ': díjmentes');

      if (e.napok && k.tipus === 'szobor') szoveg($('hatarido-szobor'), e.napok + ' munkanapon belül');
    }

    urlap.addEventListener('change', frissit);

    document.querySelectorAll('.termek-cta').forEach((gomb) => {
      gomb.addEventListener('click', () => {
        const tipus = gomb.dataset.termek;
        const valtozat = gomb.dataset.valtozat;
        if (tipus) urlap.elements['tipus'].value = tipus;
        if (tipus === 'szobor' && valtozat) urlap.elements['szobor-valtozat'].value = valtozat;
        if (tipus === 'aprosag' && valtozat) urlap.elements['aprosag-valtozat'].value = valtozat;
        frissit();
      });
    });

    const fotoInput = $('foto');
    const fotoEjto = $('foto-ejto');
    let fotoFajl = null;
    let fotoUrl = null;

    function kiterjesztes(nev) {
      const i = nev.lastIndexOf('.');
      return i === -1 ? '' : nev.slice(i + 1).toLowerCase();
    }

    function fotoEllenoriz(fajl) {
      if (!FOTO_KITERJESZTESEK.includes(kiterjesztes(fajl.name))) {
        return 'Ezt a fájltípust nem tudjuk fogadni. JPG, PNG, WebP vagy HEIC képet tölts fel.';
      }
      const mb = fajl.size / (1024 * 1024);
      if (mb > FOTO_MAX_MB) {
        return 'Ez a fájl ' + mb.toFixed(1).replace('.', ',') + ' MB. Legfeljebb ' + FOTO_MAX_MB + ' MB lehet, válassz kisebb képet.';
      }
      return '';
    }

    function fotoBeallit(fajl) {
      const hiba = fotoEllenoriz(fajl);
      if (hiba) { hibaMutat('foto', hiba); return; }
      hibaTorol('foto');
      if (fotoUrl) URL.revokeObjectURL(fotoUrl);
      fotoFajl = fajl;

      const kep = $('foto-kep');
      const ikon = $('foto-fajlikon');
      const csakNev = () => { kep.hidden = true; ikon.hidden = false; };
      if (['heic', 'heif'].includes(kiterjesztes(fajl.name))) {
        fotoUrl = null;
        csakNev();
      } else {
        fotoUrl = URL.createObjectURL(fajl);
        kep.onerror = csakNev;
        kep.onload = () => { kep.hidden = false; ikon.hidden = true; };
        kep.src = fotoUrl;
        kep.hidden = false; ikon.hidden = true;
      }
      szoveg($('foto-nev'), fajl.name);
      szoveg($('foto-meret'), (fajl.size / (1024 * 1024)).toFixed(1).replace('.', ',') + ' MB');
      $('foto-elonezet').hidden = false;
      fotoEjto.hidden = true;
      frissit();
    }

    function fotoTorol() {
      if (fotoUrl) URL.revokeObjectURL(fotoUrl);
      fotoFajl = null; fotoUrl = null;
      fotoInput.value = '';
      $('fotonyilatkozat').checked = false;
      $('foto-elonezet').hidden = true;
      fotoEjto.hidden = false;
      frissit();
      fotoEjto.focus();
    }

    fotoEjto.addEventListener('click', () => fotoInput.click());
    fotoEjto.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fotoInput.click(); }
    });
    ['dragenter', 'dragover'].forEach((ev) => fotoEjto.addEventListener(ev, (e) => {
      e.preventDefault(); fotoEjto.classList.add('border-accent');
    }));
    ['dragleave', 'drop'].forEach((ev) => fotoEjto.addEventListener(ev, (e) => {
      e.preventDefault(); fotoEjto.classList.remove('border-accent');
    }));
    fotoEjto.addEventListener('drop', (e) => {
      const fajl = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (fajl) fotoBeallit(fajl);
    });
    fotoInput.addEventListener('change', (e) => {
      e.stopPropagation();
      if (fotoInput.files && fotoInput.files[0]) fotoBeallit(fotoInput.files[0]);
    });
    $('foto-csere').addEventListener('click', () => fotoInput.click());
    $('foto-torles').addEventListener('click', fotoTorol);

    function hibaMutat(mezoId, uzenet) {
      const hiba = $(mezoId + '-hiba');
      hiba.textContent = uzenet;
      hiba.hidden = false;
      const mezo = mezoId === 'foto' ? fotoEjto : $(mezoId);
      if (mezo) mezo.setAttribute('aria-invalid', 'true');
    }

    function hibaTorol(mezoId) {
      const hiba = $(mezoId + '-hiba');
      if (!hiba) return;
      hiba.hidden = true;
      hiba.textContent = '';
      const mezo = mezoId === 'foto' ? fotoEjto : $(mezoId);
      if (mezo) mezo.removeAttribute('aria-invalid');
    }

    function ellenoriz() {
      const k = kivalasztas();
      const hibak = [];
      const nfcLink = $('nfc-link').value.trim();
      const nev = $('nev').value.trim();
      const email = $('email').value.trim();
      const telefon = $('telefon').value.trim();

      if (!$('nfc-mezo').hidden && nfcLink && !/^https?:\/\/\S+\.\S+/i.test(nfcLink)) {
        hibak.push(['nfc-link', 'Ez nem tűnik linknek. Így kezdődjön: https://']);
      }
      if (PRICING[k.tipus].fotoKotelezo && !fotoFajl) {
        hibak.push(['foto', 'A szoborhoz fotó kell. Tölts fel egy JPG, PNG, WebP vagy HEIC képet.']);
      }
      if (!nev) {
        hibak.push(['nev', 'Írd be a neved, hogy tudjuk, kinek készül a látványterv.']);
      }
      if (!email) {
        hibak.push(['email', 'Írd be az e-mail-címed, ide küldjük a látványtervet.']);
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        hibak.push(['email', 'Ez nem tűnik érvényes e-mail-címnek. Ilyen formában írd: nev@pelda.hu']);
      }
      const szamjegyek = telefon.replace(/\D/g, '');
      if (!telefon) {
        hibak.push(['telefon', 'Írd be a telefonszámod, hogy kérdés esetén elérjünk.']);
      } else if (!/^[+\d][\d\s\/().-]*$/.test(telefon) || szamjegyek.length < 9 || szamjegyek.length > 15) {
        hibak.push(['telefon', 'A telefonszám 9–15 számjegyből álljon, például +36 30 123 4567.']);
      }
      if (k.tipus !== 'litofan' && !$('szandek').checked) {
        hibak.push(['szandek', 'Jelöld be, hogy tetszés esetén megrendeled. Fizetned csak a jóváhagyás után kell.']);
      }
      if (fotoFajl && !$('fotonyilatkozat').checked) {
        hibak.push(['fotonyilatkozat', 'Jelöld be a nyilatkozatot. E nélkül nem dolgozhatunk a fotóval.']);
      }
      if (!$('adatkezeles-elfogadas').checked) {
        hibak.push(['adatkezeles-elfogadas', 'Jelöld be, hogy elolvastad az Adatkezelési tájékoztatót.']);
      }
      return hibak;
    }

    ['nev', 'email', 'telefon', 'nfc-link'].forEach((id) => $(id).addEventListener('input', () => hibaTorol(id)));
    ['szandek', 'fotonyilatkozat', 'adatkezeles-elfogadas'].forEach((id) => $(id).addEventListener('change', () => hibaTorol(id)));


    function submitOrder(formData) {
      return new Promise((resolve) => {
        window.setTimeout(() => resolve({ ok: true }), 900);
      });
    }

    function toltesAllit(tolt) {
      const gomb = $('kuldes');
      gomb.disabled = tolt;
      gomb.setAttribute('aria-busy', String(tolt));
      $('kuldes-toltes').hidden = !tolt;
      if (tolt) szoveg($('kuldes-felirat'), 'Küldjük…'); else frissit();
    }

    urlap.addEventListener('submit', async (esemeny) => {
      esemeny.preventDefault();
      $('kuldes-hiba').hidden = true;

      ['nfc-link', 'foto', 'nev', 'email', 'telefon', 'szandek', 'fotonyilatkozat', 'adatkezeles-elfogadas'].forEach(hibaTorol);
      const hibak = ellenoriz();
      hibak.forEach(([id, uzenet]) => hibaMutat(id, uzenet));
      if (hibak.length > 0) {
        const elso = hibak[0][0] === 'foto' ? (fotoEjto.hidden ? $('foto-csere') : fotoEjto) : $(hibak[0][0]);
        elso.focus();
        return;
      }

      const k = kivalasztas();
      const eredmeny = szamol(k);
      const formData = new FormData(urlap);
      formData.delete('foto');
      if (fotoFajl) formData.set('foto', fotoFajl, fotoFajl.name);
      formData.set('termek', eredmeny.termek);
      formData.set('vegosszeg', String(eredmeny.osszeg));

      toltesAllit(true);
      try {
        await submitOrder(formData);
        visszaigazol(k, eredmeny);
      } catch (hiba) {
        const h = $('kuldes-hiba');
        h.textContent = 'A küldés nem sikerült. Ellenőrizd az internetkapcsolatot, és próbáld újra.';
        h.hidden = false;
        toltesAllit(false);
      }
    });

    function visszaigazol(k, eredmeny) {
      const nev = $('nev').value.trim();
      const email = $('email').value.trim();
      const litofan = k.tipus === 'litofan';
      szoveg($('visszaigazolas-cim'), litofan ? 'Köszönjük, ' + nev + '! Feljegyeztük az érdeklődésed.' : 'Köszönjük, ' + nev + '! Megkaptuk a kérésed.');
      szoveg($('visszaigazolas-termek'), eredmeny.termek);
      szoveg($('visszaigazolas-osszeg'), litofan ? 'A litofánnak még nincs ára.' : vegosszegSzoveg(eredmeny) + ', a szállítási díj nélkül');
      szoveg($('visszaigazolas-lepes'), litofan
        ? 'Szólunk a(z) ' + email + ' címen, amint a litofán rendelhető.'
        : '1 munkanapon belül e-mailben küldjük a látványtervet a(z) ' + email + ' címre. Fizetned csak akkor kell, ha jóváhagytad.');
      urlap.hidden = true;
      $('visszaigazolas').hidden = false;
      $('visszaigazolas-cim').focus();
    }

    if (window.lucide) window.lucide.createIcons();
    frissit();
