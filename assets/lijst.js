// Gedeelde lijsten van recept-URL's (favorieten, verwijderde recepten): via Firebase als die ingesteld is, anders enkel in deze browser.
(() => {
  // Wijzigingen die de server nog niet bevestigd heeft (bv. zonder bereik). Enkel die worden later opnieuw
  // verstuurd: de volledige lokale kopie terugsturen zou weer toevoegen wat op een ander toestel gewist is.
  function maakWacht(LS) {
    let w = {};
    try { w = JSON.parse(localStorage.getItem(LS + '-wacht') || '{}') || {}; } catch (e) {}
    const bewaar = () => { try { localStorage.setItem(LS + '-wacht', JSON.stringify(w)); } catch (e) {} };
    return {
      get alle() { return Object.entries(w); },
      zet(k, v) { w[k] = v; bewaar(); },
      klaar(k, v) { if (w[k] === v) { delete w[k]; bewaar(); } }
    };
  }
  window.maakWacht = maakWacht;

  function maakLijst(LS, collectie) {
    const wacht = maakWacht(LS);
    let lokaal = [];
    try { lokaal = JSON.parse(localStorage.getItem(LS) || '[]'); } catch (e) {}
    const lijst = new Set(lokaal);
    const luisteraars = [];
    const melden = () => luisteraars.forEach(f => f());
    const bewaarLokaal = () => { try { localStorage.setItem(LS, JSON.stringify([...lijst])); } catch (e) {} };
    let online = null;

    window.dbKlaar.then(d => {
      if (!d) return;
      const { fs, db } = d;
      const ref = fs.doc(db, collectie, 'gedeeld');
      online = {
        zet: (id, aan) => fs.setDoc(ref, { lijst: aan ? fs.arrayUnion(id) : fs.arrayRemove(id) }, { merge: true })
          .then(() => wacht.klaar(id, aan))
          .catch(e => console.warn('Niet online bewaard: ' + LS, e))
      };
      let eerste = true;
      fs.onSnapshot(ref, snap => {
        const gedeeld = (snap.exists() && snap.data().lijst) || [];
        lijst.clear(); gedeeld.forEach(id => lijst.add(id));
        // wat de server nog niet heeft, blijft zichtbaar en wordt bij het openen alsnog verstuurd
        const open = wacht.alle;
        open.forEach(([id, aan]) => aan ? lijst.add(id) : lijst.delete(id));
        bewaarLokaal(); melden();
        if (eerste) { eerste = false; open.forEach(([id, aan]) => online.zet(id, aan)); }
      }, e => console.warn('Gedeelde lijst niet bereikbaar: ' + LS, e));
    });

    return {
      has: id => lijst.has(id),
      get size() { return lijst.size; },
      get alle() { return [...lijst]; },
      onChange: f => { luisteraars.push(f); f(); },
      toggle(id, aan = !lijst.has(id)) {
        aan ? lijst.add(id) : lijst.delete(id);
        wacht.zet(id, aan); bewaarLokaal(); melden();
        return online ? online.zet(id, aan) : Promise.resolve();
      }
    };
  }
  window.Fav = maakLijst('favorieten', 'favorieten');
  window.Weg = maakLijst('verborgen', 'verborgen');
})();

// Verplaatste recepten: { <receptlink>: <bordslug> }, gedeeld via Firestore bordwissel/gedeeld (anders enkel in deze browser).
(() => {
  const LS = 'bordwissel';
  let map = {};
  try { map = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) {}
  const luisteraars = [];
  const melden = () => luisteraars.forEach(f => f());
  const bewaarLokaal = () => { try { localStorage.setItem(LS, JSON.stringify(map)); } catch (e) {} };
  const wacht = window.maakWacht(LS); // sleutel → bordslug, of null = terug naar het oorspronkelijke bord
  let ref = null, fs = null;
  const stuur = (k, v) => fs.setDoc(ref, { map: { [k]: v === null ? fs.deleteField() : v } }, { merge: true })
    .then(() => wacht.klaar(k, v)).catch(e => console.warn('Verplaatsing niet online bewaard', e));
  window.dbKlaar.then(d => {
    if (!d) return;
    fs = d.fs; ref = fs.doc(d.db, 'bordwissel', 'gedeeld');
    let eerste = true;
    fs.onSnapshot(ref, snap => {
      const gedeeld = (snap.exists() && snap.data().map) || {};
      if (eerste) {
        eerste = false;
        map = { ...gedeeld };
        wacht.alle.forEach(([k, v]) => { if (v === null) delete map[k]; else map[k] = v; stuur(k, v); });
      } else map = { ...gedeeld };
      bewaarLokaal(); melden();
    }, e => console.warn('Verplaatste recepten niet bereikbaar', e));
  });
  const sleutel = id => id.replace(/[\/.#$\[\]]/g, '|');
  window.Bord = {
    // bord van dit recept: de verplaatsing als die er is, anders het oorspronkelijke bord
    van: (id, oorspr) => map[sleutel(id)] || oorspr,
    verplaatst: id => !!map[sleutel(id)],
    onChange: f => { luisteraars.push(f); f(); },
    zet(id, bord) {
      map[sleutel(id)] = bord; wacht.zet(sleutel(id), bord); bewaarLokaal(); melden();
      return ref ? stuur(sleutel(id), bord) : Promise.resolve();
    },
    terug(id) {
      delete map[sleutel(id)]; wacht.zet(sleutel(id), null); bewaarLokaal(); melden();
      return ref ? stuur(sleutel(id), null) : Promise.resolve();
    }
  };
})();
