// Tous les textes du graphique. Langue choisie à la compilation : VITE_LANGUE=fr|es|it
const L = import.meta.env.VITE_LANGUE || 'fr';

const TEXTES = {
  fr: {
    titre: 'Onze jours d’affilée à plus de 2 °C au-dessus des niveaux préindustriels, une première depuis 1940',
    chapo: 'Écart de la température moyenne mondiale de chaque jour par rapport à la période préindustrielle (1850-1900), une ligne par année. Le 28 novembre 2026, il a atteint +2,30 °C, un record.',
    periodes: ['1940-1959', '1960-1979', '1980-1999', '2000-2019', '2020-2025', '2026'],
    compteur: (n) => `${n} jour${n > 1 ? 's' : ''} au-dessus de +2 °C depuis 1940`,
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
    degres: (v, d) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(d ?? (Math.round(v * 100) % 50 ? 2 : Math.round(v * 100) % 100 ? 1 : 0)).replace('.', ',')} °C`,
    source: 'Source : Copernicus Climate Change Service (C3S), réanalyse ERA5 ; données du 29 novembre 2026 provisoires · Graphique : Le Grand Continent'
  }
};

export const T = TEXTES[L] || TEXTES.fr;
export const LANGUE = L;
