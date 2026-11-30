// Référentiel des pays d'Afrique.
// Clé = code ISO 3166-1 numérique, utilisé comme `id` dans world-atlas (Natural Earth).
// On s'appuie sur ces codes plutôt que sur les noms : c'est ce qui permet de
// distinguer sans ambiguïté le Congo (178) de la RD Congo (180).

export const AFRICA = {
  '012': { iso3: 'DZA', nom: 'Algérie', region: "Afrique du Nord" },
  '024': { iso3: 'AGO', nom: 'Angola', region: 'Afrique Centrale' },
  '204': { iso3: 'BEN', nom: 'Bénin', region: "Afrique de l'Ouest" },
  '072': { iso3: 'BWA', nom: 'Botswana', region: 'Afrique Australe' },
  '854': { iso3: 'BFA', nom: 'Burkina Faso', region: "Afrique de l'Ouest" },
  '108': { iso3: 'BDI', nom: 'Burundi', region: "Afrique de l'Est" },
  '132': { iso3: 'CPV', nom: 'Cap-Vert', region: "Afrique de l'Ouest" },
  '120': { iso3: 'CMR', nom: 'Cameroun', region: 'Afrique Centrale' },
  '140': { iso3: 'CAF', nom: 'Centrafrique', region: 'Afrique Centrale' },
  '148': { iso3: 'TCD', nom: 'Tchad', region: 'Afrique Centrale' },
  '174': { iso3: 'COM', nom: 'Comores', region: "Afrique de l'Est" },
  '178': { iso3: 'COG', nom: 'Congo', region: 'Afrique Centrale' },
  '180': { iso3: 'COD', nom: 'RD Congo', region: 'Afrique Centrale' },
  '384': { iso3: 'CIV', nom: "Côte d'Ivoire", region: "Afrique de l'Ouest" },
  '262': { iso3: 'DJI', nom: 'Djibouti', region: "Afrique de l'Est" },
  '818': { iso3: 'EGY', nom: 'Égypte', region: "Afrique du Nord" },
  '226': { iso3: 'GNQ', nom: 'Guinée équatoriale', region: 'Afrique Centrale' },
  '232': { iso3: 'ERI', nom: 'Érythrée', region: "Afrique de l'Est" },
  '748': { iso3: 'SWZ', nom: 'Eswatini', region: 'Afrique Australe' },
  '231': { iso3: 'ETH', nom: 'Éthiopie', region: "Afrique de l'Est" },
  '266': { iso3: 'GAB', nom: 'Gabon', region: 'Afrique Centrale' },
  '270': { iso3: 'GMB', nom: 'Gambie', region: "Afrique de l'Ouest" },
  '288': { iso3: 'GHA', nom: 'Ghana', region: "Afrique de l'Ouest" },
  '324': { iso3: 'GIN', nom: 'Guinée', region: "Afrique de l'Ouest" },
  '624': { iso3: 'GNB', nom: 'Guinée-Bissau', region: "Afrique de l'Ouest" },
  '404': { iso3: 'KEN', nom: 'Kenya', region: "Afrique de l'Est" },
  '426': { iso3: 'LSO', nom: 'Lesotho', region: 'Afrique Australe' },
  '430': { iso3: 'LBR', nom: 'Liberia', region: "Afrique de l'Ouest" },
  '434': { iso3: 'LBY', nom: 'Libye', region: "Afrique du Nord" },
  '450': { iso3: 'MDG', nom: 'Madagascar', region: "Afrique de l'Est" },
  '454': { iso3: 'MWI', nom: 'Malawi', region: "Afrique de l'Est" },
  '466': { iso3: 'MLI', nom: 'Mali', region: "Afrique de l'Ouest" },
  '478': { iso3: 'MRT', nom: 'Mauritanie', region: "Afrique de l'Ouest" },
  '480': { iso3: 'MUS', nom: 'Maurice', region: "Afrique de l'Est" },
  '504': { iso3: 'MAR', nom: 'Maroc', region: "Afrique du Nord" },
  '508': { iso3: 'MOZ', nom: 'Mozambique', region: "Afrique de l'Est" },
  '516': { iso3: 'NAM', nom: 'Namibie', region: 'Afrique Australe' },
  '562': { iso3: 'NER', nom: 'Niger', region: "Afrique de l'Ouest" },
  '566': { iso3: 'NGA', nom: 'Nigeria', region: "Afrique de l'Ouest" },
  '646': { iso3: 'RWA', nom: 'Rwanda', region: "Afrique de l'Est" },
  '678': { iso3: 'STP', nom: 'Sao Tomé-et-Principe', region: 'Afrique Centrale' },
  '686': { iso3: 'SEN', nom: 'Sénégal', region: "Afrique de l'Ouest" },
  '690': { iso3: 'SYC', nom: 'Seychelles', region: "Afrique de l'Est" },
  '694': { iso3: 'SLE', nom: 'Sierra Leone', region: "Afrique de l'Ouest" },
  '706': { iso3: 'SOM', nom: 'Somalie', region: "Afrique de l'Est" },
  '710': { iso3: 'ZAF', nom: 'Afrique du Sud', region: 'Afrique Australe' },
  '728': { iso3: 'SSD', nom: 'Soudan du Sud', region: "Afrique de l'Est" },
  '729': { iso3: 'SDN', nom: 'Soudan', region: "Afrique du Nord" },
  '834': { iso3: 'TZA', nom: 'Tanzanie', region: "Afrique de l'Est" },
  '768': { iso3: 'TGO', nom: 'Togo', region: "Afrique de l'Ouest" },
  '788': { iso3: 'TUN', nom: 'Tunisie', region: "Afrique du Nord" },
  '800': { iso3: 'UGA', nom: 'Ouganda', region: "Afrique de l'Est" },
  '894': { iso3: 'ZMB', nom: 'Zambie', region: 'Afrique Australe' },
  '716': { iso3: 'ZWE', nom: 'Zimbabwe', region: 'Afrique Australe' },
  // Territoire non autonome selon l'ONU, statut disputé : affiché mais signalé.
  '732': { iso3: 'ESH', nom: 'Sahara occidental', region: "Afrique du Nord", dispute: true },
}

// Natural Earth isole le Somaliland sans code ISO : on le rattache à la Somalie,
// conformément au statut reconnu par l'ONU et l'Union africaine.
export const ALIASES = { Somaliland: '706' }

export const africaIdOf = (feature) =>
  AFRICA[feature.id] ? feature.id : ALIASES[feature.properties?.name] ?? null
