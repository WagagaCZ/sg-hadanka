"use strict";
const $ = (s) => document.querySelector(s);
const obsah = $("#obsah");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const rasa = (klic) => RASY.find((r) => r.klic === klic);
const VORUN = { klic: "vorun", nazev: "Vorun", barva: "#3d8ef0" };
const vlastnik = (p) => (p.rasa === "vorun" ? VORUN : rasa(p.rasa));
const odkaz = (cesta, text, trida = "") => `<a href="#/${cesta}" class="${trida}">${esc(text)}</a>`;
const jmenoHrace = (r, i) => `${r.jednotne}-${String(i + 1).padStart(2, "0")}`;
const tabulka = (hlavicka, radky) =>
  `<div class="tabulka"><table><thead><tr>${hlavicka.map((h) => `<th>${h}</th>`).join("")}</tr></thead>` +
  `<tbody>${radky.map((r) => `<tr>${r.map((b) => `<td>${b}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const popis = (radky) =>
  `<table class="popis"><tbody>${radky.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("")}</tbody></table>`;

/* ---------- uložený postup ---------- */
const KLIC = "sg-hadanka-vorun";
let stav = { hotovo: 0, napovedy: {} };
try {
  const u = JSON.parse(localStorage.getItem(KLIC));
  if (u && Number.isInteger(u.hotovo) && u.napovedy) stav = u;
} catch { /* poškozený nebo nedostupný záznam: začíná se od začátku */ }
function uloz() {
  try { localStorage.setItem(KLIC, JSON.stringify(stav)); } catch { /* postup vydrží do zavření stránky */ }
}

/* ---------- příběh ---------- */
function strankaPribeh() {
  const casti = HADANKY.map((h, i) => {
    if (i > stav.hotovo) {
      return `<section class="cast zamcena"><header><span>${i + 1}/5</span><span>zamčeno</span></header></section>`;
    }
    const hotova = i < stav.hotovo;
    const videt = stav.napovedy[i] || 0;
    const dalsi = h.napovedy.length - videt;
    let html = `<section class="cast ${hotova ? "hotova" : ""}"><header><span>${esc(h.nazev)}</span><span>${hotova ? "vyřešeno" : ""}</span></header><div class="telo"><p class="autor">${odkaz("hrac/Stvořitel", "Stvořitel (Admin)", "admin")} napsal/a:</p><p class="text">${esc(h.text)}</p>`;
    html += h.napovedy.slice(0, videt).map((n) => `<div class="napoveda">${esc(n)}</div>`).join("");
    if (!hotova) {
      if (dalsi) html += `<button type="button" data-napoveda="${i}">Ukázat nápovědu (zbývá ${dalsi})</button>`;
      html += h.odpovedi.length
        ? `<form class="odpoved" data-cast="${i}"><label for="odpoved">${esc(h.pole)}</label><input id="odpoved" autocomplete="off" required><button>Odeslat</button></form><p class="zprava" role="status"></p>`
        : `<p class="zprava blizko">Řešení této části zatím není do stránky doplněné, odpověď proto nejde ověřit.</p>`;
    }
    return html + "</div></section>";
  });
  const konec = stav.hotovo >= HADANKY.length ? `<p class="zprava ok">Příběh je u konce. Gratulujeme!</p>` : "";
  obsah.innerHTML = `<h1>Příběh Vorun</h1>
    <p>Pět částí, každá se odemkne po vyřešení předchozí. Odpovědi se skrývají ve hře (menu nahoře) i ve světě Hvězdné brány, takže hledání na internetu je dovolené.</p>
    ${casti.join("")}${konec}
    <p><button type="button" id="reset">Začít znovu</button></p>`;
}

obsah.addEventListener("submit", (e) => {
  const form = e.target.closest("form.odpoved");
  if (!form) return;
  e.preventDefault();
  const i = Number(form.dataset.cast);
  const h = HADANKY[i];
  const o = otisk(form.querySelector("input").value);
  if (h.odpovedi.includes(o)) {
    stav.hotovo = i + 1;
    uloz();
    strankaPribeh();
    (obsah.querySelectorAll(".cast")[i + 1] || obsah).scrollIntoView({ behavior: "smooth" });
    return;
  }
  const z = form.nextElementSibling;
  z.className = "zprava " + (h.blizko[o] ? "blizko" : "spatne");
  z.textContent = h.blizko[o] || "Tohle to není. Netipujte :)";
});

obsah.addEventListener("click", (e) => {
  const n = e.target.closest("[data-napoveda]");
  if (n) {
    stav.napovedy[n.dataset.napoveda] = (stav.napovedy[n.dataset.napoveda] || 0) + 1;
    uloz();
    strankaPribeh();
  } else if (e.target.id === "reset" && confirm("Opravdu smazat postup a začít znovu?")) {
    stav = { hotovo: 0, napovedy: {} };
    uloz();
    strankaPribeh();
  } else if (e.target.id === "pruzkum") {
    ukazPruzkum(PLANETY[Number(e.target.dataset.planeta)]);
  }
});

/* ---------- hra ---------- */
function strankaInfo() {
  obsah.innerHTML = `<h1>Info</h1>
    <p>Vesmír Hvězdné brány, 12 ras a jeden zmizelý vůdce.</p>
    <p>19-8</p>
    ${popis([["Stav vesmíru k", "28. 12. 2026, 09:56:51"], ["Hrající rasy", RASY.length], ["Příběh vypráví", odkaz("hrac/Stvořitel", "Stvořitel (Admin)", "admin")]])}`;
}

function strankaHraci() {
  obsah.innerHTML = `<h1>Hráči</h1>` + tabulka(["Rasa", "Vůdce", "Domovský sektor"],
    RASY.map((r) => [odkaz("rasa/" + r.klic, r.nazev), odkaz("vudce/" + r.klic, "vůdce " + r.jednotne, "vudce"), odkaz("mapa/" + r.sektor, r.sektor)]));
}

function strankaRasa(klic) {
  if (klic === "vorun") {
    obsah.innerHTML = `<h1>Hráči rasy „Vornash“</h1><p class="vudce">Nih’reth (vůdce)</p><p class="zastupce">Vorthai (zástupce)</p>` +
      tabulka(["", "Jméno", "Planety", "Populace", "Síla", "Dobyt", "Útok"],
        [["1.", odkaz("hrac/KaelVornash", "KaelVornash"), "2 654", "18 274 685", "11 227 968 400 000", "0×", "nelze"]]);
    return;
  }
  if (klic === "vyvrhel") {
    obsah.innerHTML = `<h1>Vyvrhelové</h1><p>04-37 <span class="pozn">(dříve Otrokáři)</span></p>` +
      tabulka(["", "Jméno", "Planety"], [["1.", odkaz("hrac/Tartarus", "Tartarus"), "0"]]);
    return;
  }
  const r = rasa(klic);
  if (!r) return nenalezeno();
  const hraci = r.hraci
    ? tabulka(["", "Jméno", "Planety", "Populace", "Síla", "Dobyt"], r.hraci.map((h, i) => {
        const jm = h.role === "vudce" ? odkaz("vudce/" + klic, jmenoHrace(r, i), "vudce") : `<span class="${h.role}">${esc(jmenoHrace(r, i))}</span>`;
        return [i + 1 + ".", jm, h.planety, h.populace, h.sila, "0×"];
      }))
    : `<p class="pozn">Seznam hráčů této rasy není k dispozici.</p>`;
  obsah.innerHTML = `<h1>Hráči rasy „${esc(r.jednotne)}“</h1>
    <p><span class="vudce">${esc(r.titul)} (vůdce):</span> ${odkaz("vudce/" + klic, jmenoVudce(r), "vudce")}<br>
    <span class="zastupce">${r.zastupce} (zástupce)${r.hraci ? ": " + esc(jmenoHrace(r, r.hraci.findIndex((h) => h.role === "zastupce"))) : ""}</span></p>${hraci}`;
}
const jmenoVudce = (r) => (r.hraci ? jmenoHrace(r, r.hraci.findIndex((h) => h.role === "vudce")) : "vůdce " + r.jednotne);

function strankaVudce(klic) {
  const r = rasa(klic);
  if (!r) return nenalezeno();
  const i = PLANETY.findIndex((p) => p.domovska && p.rasa === klic);
  obsah.innerHTML = `<h1>${esc(jmenoVudce(r))}</h1>` + popis([
    ["Rasa", odkaz("rasa/" + klic, r.nazev)], ["Funkce", esc(r.titul) + " (vůdce)"],
    ["Domovská planeta", odkaz("planeta/" + i, PLANETY[i].nazev)], ["Domovský sektor", odkaz("mapa/" + r.sektor, r.sektor)]]);
}

function strankaHrac(jmeno) {
  const p = PROFILY.find((x) => x.jmeno === jmeno);
  if (!p) return nenalezeno();
  if (p.admin) {
    obsah.innerHTML = `<section class="profil"><h1 class="admin">${esc(p.jmeno)} (Admin)</h1><p>Statusy ve hře: <span class="admin">admin</span></p>
      <h2>Stránka o mně</h2><p>${esc(p.omne)}</p></section>`;
    return;
  }
  const radky = [["Rasa", esc(p.rasa)]];
  if (p.popis) radky.push(["Funkce", esc(p.popis)]);
  radky.push(...(p.udaje || []));
  const vek = p.vek || (p.od && dnyOd(...p.od));
  if (vek) radky.push(["Věk profilu", vek + " dní"]);
  obsah.innerHTML = `<h1>${esc(p.jmeno)}</h1>` + popis(radky) +
    (jmeno === "KaelVornash" ? `<p>${odkaz("planety/vorun", "Známé planety hráče")} · ${odkaz("mapa/vorun", "Ukázat na mapě")}</p>` : "");
}

function strankaPlanetyVorun() {
  const p = PLANETY.map((x, i) => [x, i]).filter(([x]) => x.rasa === "vorun").sort((a, b) => a[0].nazev.localeCompare(b[0].nazev));
  obsah.innerHTML = `<h1>Známé planety hráče KaelVornash</h1>` +
    tabulka(["Planeta", "Sektor"], p.map(([x, i]) => [odkaz("planeta/" + i, x.nazev), odkaz("mapa/" + x.sektor, x.sektor)]));
}

const zmena = (s) => {
  const m = s.match(/^(.*) ([+-]?\d+)$/);
  if (!m) return s;
  const n = Number(m[2]);
  return n ? `${m[1]} <span class="${n > 0 ? "plus" : "minus"}">${n > 0 ? "+" : ""}${n}</span>` : m[1];
};
function strankaSerazeni() {
  obsah.innerHTML = `<h1>Seřazení ras</h1><p class="pozn">Stav k 28. 12. 2026, 09:56:51.</p>` +
    tabulka(["Pořadí", "Rasa", "Hráči", "CP", "SP", "PP", "OP", "Planety", "Populace", "Obsazení", "Ø Rozloha"],
      SERAZENI.map((r) => r.map((b, i) => ([3, 6, 7].includes(i) ? zmena(b) : esc(b)))));
}

function strankaSmlouvy(filtr) {
  const f = rasa(filtr);
  const radky = SMLOUVY.map((s, i) => [s, i]).filter(([s]) => !f || s[1].split(" × ").includes(f.jednotne));
  obsah.innerHTML = `<h1>Smlouvy</h1><p><label>Zobrazit smlouvy rasy: <select id="filtr"><option value="">Všechny</option>` +
    RASY.map((r) => `<option value="${r.klic}" ${r === f ? "selected" : ""}>${esc(r.nazev)}</option>`).join("") + `</select></label></p>` +
    tabulka(["Podepsáno", "Rasy", "Vztah", "Stav", "Výpovědní lhůta", "Min. doba platnosti"],
      radky.map(([s, i]) => [s[0], odkaz("smlouva/" + i, s[1]), s[2], s[3], s[4], s[5]]));
  $("#filtr").onchange = (e) => { location.hash = "#/smlouvy/" + e.target.value; };
}

function strankaSmlouva(i) {
  const s = SMLOUVY[i];
  if (!s) return nenalezeno();
  const dodatek = s[1] === "Reetou × Asgard" ? " PX7-455" : "";
  obsah.innerHTML = `<h1>Smlouva ${esc(s[1])}</h1>` +
    popis([["Typ", s[2]], ["Stav", s[3]], ["Výpovědní lhůta", s[4]], ["Minimální doba platnosti", s[5]], ["Podepsáno", s[0]]]) +
    `<h2>Plné znění smlouvy</h2><p>Smlouva platí i po změně vůdců a je nastavena dle pravidel daných systémem.${dodatek}</p>
     <p>Vedení obou ras tuto smlouvu podepsalo.</p><p>${odkaz("smlouvy", "Zpět na smlouvy")}</p>`;
}

function strankaMapa(filtr) {
  const jen = filtr === "vorun" ? VORUN : rasa(filtr);
  const pripona = jen ? "/" + jen.klic : "";
  const dlazdice = SEKTORY.map((s) => {
    const pocty = {};
    PLANETY.forEach((p) => { if (p.sektor === s.id && (!jen || p.rasa === jen.klic)) pocty[p.rasa] = (pocty[p.rasa] || 0) + 1; });
    const [nej] = Object.entries(pocty).sort((a, b) => b[1] - a[1]);
    const barva = nej ? (nej[0] === "vorun" ? VORUN : rasa(nej[0])).barva : "#666";
    const celkem = Object.values(pocty).reduce((a, b) => a + b, 0);
    return `<a href="#/mapa/${encodeURIComponent(s.id)}${pripona}"><title>Sektor ${esc(s.id)}, planet: ${celkem}</title>` +
      `<polygon points="${s.tvar}" ${jen && celkem ? `style="fill:${barva}88"` : ""}/><text x="${s.x}" y="${s.y}" fill="${jen && celkem ? "#fff" : barva}">${esc(s.id)}</text></a>`;
  });
  obsah.innerHTML = `<h1>Mapa vesmíru</h1><p><label>Zobrazit planety: <select id="filtr"><option value="">všech ras</option>` +
    [...RASY, VORUN].map((r) => `<option value="${r.klic}" ${r === jen ? "selected" : ""}>${esc(r.nazev)}</option>`).join("") +
    `</select></label> <span class="pozn">${jen ? "Zvýrazněné jsou sektory, kde má rasa planety." : "Barva patří rase, která má v sektoru nejvíc planet."}</span></p>
    <div class="tabulka"><svg class="mapa" viewBox="0 0 1000 ${MAPA_VYSKA}" aria-label="Mapa sektorů">${dlazdice.join("")}</svg></div>
    <ul class="legenda" aria-label="Barevná legenda">${[...RASY, VORUN].map((r) => `<li><i style="background:${r.barva}"></i>${odkaz("mapa/" + r.klic, r.nazev)}</li>`).join("")}</ul>
    <p class="pozn">Mimo výřez mapy: ${MIMO_MAPU.map((s) => odkaz("mapa/" + s + pripona, s)).join(", ")}</p>`;
  $("#filtr").onchange = (e) => { location.hash = "#/mapa/" + e.target.value; };
}

function strankaSektor(s, filtr) {
  const p = PLANETY.map((x, i) => [x, i]).filter(([x]) => x.sektor === s && (!filtr || x.rasa === filtr));
  const zpet = filtr ? "mapa/" + filtr : "mapa";
  const body = p.map(([x, i]) => `<circle cx="${x.x}" cy="${x.y}" r="1.5" fill="${vlastnik(x).barva}" data-i="${i}"><title>${esc(x.nazev)} (${esc(vlastnik(x).nazev)})</title></circle>`).join("");
  obsah.innerHTML = `<h1>Sektor ${s}</h1><p>${odkaz(zpet, "Zpět na mapu")}${filtr ? " · " + odkaz("mapa/" + s, "Zobrazit všechny rasy") : ""}</p>
    <svg class="sektor" viewBox="0 0 100 100" role="img" aria-label="Rozmístění planet v sektoru ${s}">${body}</svg>` +
    tabulka(["Planeta", "Vlastník"], p.map(([x, i]) => [odkaz("planeta/" + i, x.nazev), esc(vlastnik(x).nazev)]));
  $(".sektor").onclick = (e) => { if (e.target.dataset.i) location.hash = "#/planeta/" + e.target.dataset.i; };
}

function strankaPlaneta(i) {
  const p = PLANETY[i];
  if (!p) return nenalezeno();
  obsah.innerHTML = `<h1>${esc(p.nazev)}</h1>` + popis([
    ["Vlastník", p.rasa === "vorun" ? odkaz("hrac/KaelVornash", "KaelVornash") : odkaz("rasa/" + p.rasa, vlastnik(p).nazev)],
    ["Sektor", odkaz("mapa/" + p.sektor, p.sektor)], ...(p.domovska ? [["Typ", "Domovská planeta"]] : [])]) +
    `<button type="button" id="pruzkum" data-planeta="${i}">Vyslat průzkumné družice</button><div id="vysledek" role="status"></div>`;
}

function ukazPruzkum(p) {
  let html = "";
  if (p.typ) html += `<p>Druh planety: ${esc(p.typ)} a na planetě ${p.brana ? "je" : "není"} hvězdná brána.</p>`;
  if (p.stavby) {
    const n = ["Města", "BS", "Výrobny", "SDI", "Laboratoře", "PO"];
    html += `<p>Byly zjištěny následující stavby:</p><div class="stavby">${p.stavby.map((x, i) => `<div>${n[i]}<b>${x}</b></div>`).join("")}</div>`;
  }
  $("#vysledek").innerHTML = html || "<p>Družice zjistily nějaké informace, ale nedokázaly je pro poruchu odeslat.</p>";
}

const nenalezeno = () => { obsah.innerHTML = "<h1>Nenalezeno</h1><p>Taková stránka ve vesmíru není.</p>"; };

/* ---------- hledání ---------- */
$("#hledani").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = normalizuj($("#dotaz").value);
  if (!q) return;
  const planeta = e.submitter && e.submitter.value === "planeta";
  let nalez;
  if (planeta) {
    nalez = PLANETY.map((p, i) => [p, i]).filter(([p]) => normalizuj(p.nazev).includes(q))
      .map(([p, i]) => `${odkaz("planeta/" + i, p.nazev)} – ${esc(vlastnik(p).nazev)}, sektor ${p.sektor}`);
  } else {
    nalez = PROFILY.filter((p) => normalizuj(p.jmeno).includes(q)).map((p) => odkaz("hrac/" + p.jmeno, p.jmeno))
      .concat(RASY.filter((r) => normalizuj(jmenoVudce(r)).includes(q)).map((r) => odkaz("vudce/" + r.klic, jmenoVudce(r))));
  }
  history.replaceState(null, "", "#/hledani");
  obsah.innerHTML = `<h1>Výsledky hledání</h1>` + (nalez.length
    ? `<ul>${nalez.slice(0, 50).map((n) => `<li>${n}</li>`).join("")}</ul>${nalez.length > 50 ? "<p>Zobrazeno prvních 50 výsledků, zkus dotaz upřesnit.</p>" : ""}`
    : `<p>Nic jsme nenašli.</p>`);
});

/* ---------- směrování ---------- */
function smeruj() {
  const [kam = "", a, b] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  const cesty = {
    pribeh: strankaPribeh, info: strankaInfo, hraci: strankaHraci, serazeni: strankaSerazeni,
    rasa: () => strankaRasa(a), vudce: () => strankaVudce(a), hrac: () => strankaHrac(a),
    planety: strankaPlanetyVorun, planeta: () => strankaPlaneta(Number(a)),
    smlouvy: () => strankaSmlouvy(a), smlouva: () => strankaSmlouva(Number(a)),
    mapa: () => (SEKTORY.some((s) => s.id === a) || MIMO_MAPU.includes(a) ? strankaSektor(a, b) : strankaMapa(a)),
  };
  (kam ? cesty[kam] || nenalezeno : strankaPribeh)();
  document.querySelectorAll("#menu a, .submenu a").forEach((x) =>
    x.classList.toggle("zde", x.getAttribute("href") === "#/" + (kam || "pribeh")));
  scrollTo(0, 0);
}
$("#rasy").innerHTML = [
  ...["Antikové", "Ascheni", "Jaffové", "Oanessané"].map((n) => `<s>${n}</s>`),
  ...RASY.map((r) => odkaz("rasa/" + r.klic, r.nazev)),
  odkaz("rasa/vyvrhel", "Vyvrhelové", "zvlastni"), odkaz("rasa/vorun", "Vorun"),
].join("");
addEventListener("hashchange", smeruj);
smeruj();
