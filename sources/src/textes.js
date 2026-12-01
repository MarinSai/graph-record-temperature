// Tous les textes du graphique. Langue choisie à la compilation : VITE_LANGUE=fr|es|it
const L = import.meta.env.VITE_LANGUE || 'fr';

const TEXTES = {
  fr: {
    titre: 'Le monde a connu onze jours d’affilée à plus de 2 °C au-dessus des niveaux préindustriels',
    chapo: 'Écart de la température moyenne mondiale par rapport à la période préindustrielle (1850-1900).',
    periodes: ['1940-1959', '1960-1979', '1980-1999', '2000-2019', '2020-2025', '2026'],
    lire: 'Lire', pause: 'Pause', rejouer: 'Rejouer',
    mois: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    moisCourts: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
    moisLongs: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    date: (j, m) => `${j === 1 ? '1er' : j} ${m}`,
    seuil: '+2 °C',
    serie: '11 jours d’affilée au-dessus de +2 °C',
    base: 'Moyenne 1850-1900',
    record: '28 novembre 2026',
    ancienCourt: 'Précédent record',
    ancienDate: '17 nov. 2023',
    dp: ' : ',
    degres: (v, d) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(d ?? (Math.round(v * 100) % 50 ? 2 : Math.round(v * 100) % 100 ? 1 : 0)).replace('.', ',')} °C`,
    source: 'Source : Copernicus Climate Change Service (C3S), réanalyse ERA5 ; données du 29 novembre 2026 provisoires · Graphique : Le Grand Continent'
  },
  es: {
    titre: 'El mundo ha vivido once días seguidos a más de 2 °C por encima de los niveles preindustriales',
    chapo: 'Desviación de la temperatura media mundial respecto al periodo preindustrial (1850-1900).',
    periodes: ['1940-1959', '1960-1979', '1980-1999', '2000-2019', '2020-2025', '2026'],
    lire: 'Reproducir', pause: 'Pausa', rejouer: 'Repetir',
    mois: ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'],
    moisCourts: ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
    moisLongs: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    date: (j, m) => `${j} de ${m}`,
    seuil: '+2 °C',
    serie: '11 días seguidos por encima de +2 °C',
    base: 'Media 1850-1900',
    record: '28 de noviembre de 2026',
    ancienCourt: 'Récord anterior',
    ancienDate: '17 nov. 2023',
    dp: ': ',
    source: 'Fuente: Copernicus Climate Change Service (C3S), reanálisis ERA5; datos del 29 de noviembre de 2026 provisionales · Gráfico: El Grand Continent'
  },
  it: {
    titre: 'Il mondo ha vissuto undici giorni consecutivi a oltre 2 °C sopra i livelli preindustriali',
    chapo: 'Scarto della temperatura media mondiale rispetto al periodo preindustriale (1850-1900).',
    periodes: ['1940-1959', '1960-1979', '1980-1999', '2000-2019', '2020-2025', '2026'],
    lire: 'Riproduci', pause: 'Pausa', rejouer: 'Ripeti',
    mois: ['gen.', 'feb.', 'mar.', 'apr.', 'mag.', 'giu.', 'lug.', 'ago.', 'set.', 'ott.', 'nov.', 'dic.'],
    moisCourts: ['G', 'F', 'M', 'A', 'M', 'G', 'L', 'A', 'S', 'O', 'N', 'D'],
    moisLongs: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
    date: (j, m) => `${j === 1 ? '1º' : j} ${m}`,
    seuil: '+2 °C',
    serie: '11 giorni consecutivi sopra +2 °C',
    base: 'Media 1850-1900',
    record: '28 novembre 2026',
    ancienCourt: 'Record precedente',
    ancienDate: '17 nov. 2023',
    dp: ': ',
    source: 'Fonte: Copernicus Climate Change Service (C3S), rianalisi ERA5; dati del 29 novembre 2026 provvisori · Grafico: Il Grand Continent'
  }
};

const DEGRES = (v, d) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(d ?? (Math.round(v * 100) % 50 ? 2 : Math.round(v * 100) % 100 ? 1 : 0)).replace('.', ',')} °C`;
for (const k in TEXTES) TEXTES[k].degres = DEGRES;
export const T = TEXTES[L] || TEXTES.fr;
export const LANGUE = L;
