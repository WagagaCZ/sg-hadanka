"use strict";
// Odpovědi jsou uložené jen jako otisk. Nový otisk získáš v konzoli prohlížeče (F12):
//   otisk("tvoje odpověď")

function normalizuj(text) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function otisk(text) {
  const s = normalizuj(text);
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

// Stáří profilu ve dnech (profily s pevným "vek" se nemění).
function dnyOd(rok, mesic, den) {
  const d = new Date();
  return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(rok, mesic - 1, den)) / 864e5);
}

const PROFILY = [
  { jmeno: "KaelVornash", rasa: "Vorun", popis: "Nih’reth (vůdce)", od: [2026, 11, 2],
    udaje: [["Planety", "2 654"], ["Populace", "18 274 685"], ["Síla", "11 227 968 400 000"]] },
  { jmeno: "Stvořitel", admin: true,
    omne: "38.74008904144329, -104.87755271212923" },
  { jmeno: "Tartarus", rasa: "Vyvrhelové", popis: "", vek: 20800, udaje: [["Planety", "0"]] },
];

// odpovedi: otisky správných odpovědí; blizko: otisk -> reakce na slibný mezikrok
const HADANKY = [
  {
    nazev: "1/5 – Pokračujeme v příběhu",
    text: `V sídle se odpověď skrývá


Tím máte vše, co potřebujete.

Odpovědi chci s popisem, co se vám podaří za informace zjistit o tom, co hledám.`,
    napovedy: [
      "S předchozím příběhem to nemá nic společného, neztrácejte tím čas.",
      "Vůdce\n\nNápovědy používejte ideálně v kombinaci :)",
      "Žádná nebude :)",
    ],
    pole: "Co hledám?",
    odpovedi: ["13sb08nck3m","tt16xy45hg","vii6oyad1a","24glgz9g78","16v4udsopsm"],
    blizko: {
      "2a3elyeyh4h": "Označení máš. Pod jakým jménem ji známe?"
    },
  },
  {
    nazev: "2/5",
    text: `Přímo na očích - tam kde nezačíná smrt, ale něco mnohdy horšího - tam kde nedosvítí slunce

Jen teda jedna věc - tyto "mini" příběhy jsou cílené na svět stargate, ať již hra, seriály, filmy nebo kombinace.

Takže odpovědi "oční víčka zevnitř" nemusíte posílat`,
    napovedy: [],
    pole: "Kde to je? (označení planety)",
    odpovedi: ["lv1tgu7pub","k6acfi48rn"],
    blizko: {
      "1xqcsxk806f": "Správný směr. Které místo to je?",
      "2o4gjyz2y5": "Správný směr. Které místo to je?",
      "2gln9n7ropy": "Správný směr. Které místo to je?",
      "6fbe064dux": "Adresu máš složenou. Kam vede?",
      "1e6lugmghpq": "Adresu máš složenou. Kam vede?"
    },
  },
  {
    nazev: "3/5",
    text: `KaelVornash, vůdce vorun byl uvězněn. Pro vaše poslední tři úkoly bude cíl jediný, zachránit ho aby mohl být součástí dalších věků, a zároveň budete mít šanci na podíl v jeho bohatství.

- Jediné co víme, že při úniku před uvěznitelem navštěvoval více a více světů, dokud konečně nebyl dopaden. Nedělal to ale náhodou, věděl kdo se ho snaží dostat, a možná Vám návštěvou planet chtěl nechat nápovědu. Jediný, poslední symbol z planety, která nese jméno toho, jež dobře známe.

Zjistěte o nositeli co půjde, vypadá to, že k vězení bude potřeba kód - ale pozor, přesně jednou za 24 hodin se mění.`,
    napovedy: [],
    pole: "Kód k vězení",
    odpovedi: ["1tpxchkqp57"],
    blizko: {
      "eakfqkzruh": "Symbol máš. Adresa které planety jím končí?",
      "1rrhogwyz94": "Symbol máš. Adresa které planety jím končí?",
      "2cm8m51a4qt": "Toho ve hře nenajdeš, ale jeho příběh tě dovede dál. Jak se jmenuje jeho planeta?",
      "qer60tpo12": "Jméno máš. Co se u jeho nositele ve hře mění každých 24 hodin?"
    },
  },
  {
    nazev: "4/5",
    text: `Vorun pronikl do mysli stvořitele, aby zanechal vzkaz k hvězdnému datu, tomu ve kterém došlo k události jež je třeba zvrátit.

Stvořitel má nyní v sobě informace, které Vás uvedou na cestu. Hledejte informace o velitelství tam, kde vězí Česká verze studnice informací, na třetí planetě toho, co je základ všeho, Vorun zanechal odkaz, který Vás k datu dovede, jako když čtete knihu.`,
    napovedy: [],
    pole: "Datum (den, měsíc, rok)",
    odpovedi: ["1t49r4qv953","1zxj7c4apgn","1lk5dd6x0kj","1l31j42n8ry","1b82hih1hz0","krh5hbf1pn","1klc1ei644q","sy60r29t81","ll62bb0pqd"],
    blizko: {
      "1428qyuzi14": "Na té planetě se rozhlédni pořádně.",
      "6hcumqecjp": "Skoro. Co se stalo, když tam SG-1 mířila?",
      "q6qgjopy3s": "Skoro. Co se stalo, když tam SG-1 mířila?",
      "315z4utjaw": "Rok sedí. Potřebuji přesný den.",
      "1v9w9qiyzaf": "Rok sedí. Potřebuji přesný den.",
      "1hvxmofa04t": "Rok sedí. Potřebuji přesný den."
    },
  },
  {
    nazev: "5/5",
    text: `Vůdce Vorun unikl, ale k nalezení není. Je možné, že ne vše je tak, jak se zdá?

Rozluštěný kód byl předán rasám takovým, aby mu svými specifickými schopnostmi mohly pomoci nepozorovaně utéci z vězení a následně se i dostat z planety. Učinily tak a společně ho přesunuly na planetu, ke které se váže velice specifický příběh. Proč zrovna tato planeta? Máme snad hledat něco nám známého, přesto pro většinu očí skrytého?

Opakující se signál z planety jako by nás měl k něčemu dovést… ale k čemu? 18=>1=>11 Datum? Adresa? … Jméno?… Ale to přece nesedí, ten za tím již být nemůže. Cesta, jak rozklíčovat, kdo za vším vězí, musí být…`,
    napovedy: [
      `Rasy, které pomohli vůdci Vorun utéci podepsali mlčenlivost krví. Jedna, kde po prvé míříme hvězdnou branou mimo naši galaxii. Druhá, jejíž tajemství zneužil Goauld.

Informace, které o planetě následně zjistíte si ponechte. Na jejím povrchu neleží odpověď, pouze klíč k pochopení poslední zprávy.

Pouze až zjistíte co

18.
1.
11.

znamená, je čas se nad planetou pouze zamyslet..`,
      `Rasa ovládá teleportační paprsek se spojila rasou, kterou zneužila k získání schopnosti Nirti.

Vztah který stvrdili mezi sebou nese název planety, ke které vás nezajímají údaje, spíše příběh samotný. Ponechte si v hlavě tento příběh, a dál s planetou nijak nekalkulujte. (příběh planety hledejte mimo hru)

18. - Kdy?
1. - Jaká skupina?
11. - Kdo?

Nehledáte planetu, na konci se Vám zjeví člověk, který je stále mezi námi, tady v této hře.

To ale nedává smysl, nebo ano? Nyní si vzpomeňte na daný příběh o planetě, a zkuste se zamyslet znovu :)`,
    ],
    pole: "Kdo za vším vězí?",
    odpovedi: [], // zatím neznámé: sem patří otisk jména
    blizko: {},
  },
];
