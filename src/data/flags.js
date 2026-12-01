// Drapeaux des pays d'Afrique : image (flag-icons, licence MIT), couleurs et leur sens.
//
// Le sens des couleurs suit la constitution ou l'explication officielle quand elle
// existe, sinon l'interprétation la plus répandue. Certaines varient selon les sources.
// Les couleurs servent aussi au fil cousu autour du pays sélectionné sur la carte.

const FILES = import.meta.glob(
  '/node_modules/flag-icons/flags/4x3/{dz,ao,bj,bw,bf,bi,cv,cm,cf,td,km,cg,cd,ci,dj,eg,gq,er,sz,et,ga,gm,gh,gn,gw,ke,ls,lr,ly,mg,mw,ml,mr,mu,ma,mz,na,ne,ng,rw,st,sn,sc,sl,so,za,ss,sd,tz,tg,tn,ug,zm,zw}.svg',
  { eager: true, query: '?url', import: 'default' },
)

const c = (hex, nom, sens) => ({ hex, nom, sens })

export const FLAGS = {
  DZA: { iso2: 'dz', adopte: 1962, couleurs: [
    c('#006233', 'Vert', "L'islam et la prospérité de la terre."),
    c('#ffffff', 'Blanc', 'La paix et la pureté.'),
    c('#d21034', 'Rouge', "Le sang des martyrs de la guerre d'indépendance ; le croissant et l'étoile rappellent l'islam."),
  ] },
  AGO: { iso2: 'ao', adopte: 1975, couleurs: [
    c('#cc092f', 'Rouge', 'Le sang versé pendant la lutte de libération.'),
    c('#000000', 'Noir', 'Le continent africain.'),
    c('#ffcb00', 'Jaune', "Les richesses du pays. La machette évoque les paysans, la roue dentée les ouvriers, l'étoile le progrès."),
  ] },
  BEN: { iso2: 'bj', adopte: 1959, note: 'Abandonné de 1975 à 1990, puis rétabli.', couleurs: [
    c('#008751', 'Vert', "L'espoir et le renouveau."),
    c('#fcd116', 'Jaune', 'La richesse du pays.'),
    c('#e8112d', 'Rouge', 'Le courage des ancêtres.'),
  ] },
  BWA: { iso2: 'bw', adopte: 1966, couleurs: [
    c('#75aadb', 'Bleu', "L'eau et la pluie, si précieuses qu'elles ont donné son nom à la monnaie, le pula."),
    c('#000000', 'Noir', "Avec le blanc, l'harmonie entre les peuples, à l'image des rayures du zèbre, animal national."),
    c('#ffffff', 'Blanc', 'La coexistence des communautés.'),
  ] },
  BFA: { iso2: 'bf', adopte: 1984, couleurs: [
    c('#ef2b2d', 'Rouge', 'La révolution et la lutte du peuple.'),
    c('#009e49', 'Vert', "L'abondance et l'agriculture."),
    c('#fcd116', 'Jaune', "L'étoile, guide de la révolution, adoptée sous Thomas Sankara."),
  ] },
  BDI: { iso2: 'bi', adopte: 1967, couleurs: [
    c('#ce1126', 'Rouge', "La lutte pour l'indépendance."),
    c('#ffffff', 'Blanc', 'La paix.'),
    c('#1eb53a', 'Vert', "L'espoir. Les trois étoiles portent la devise : Unité, Travail, Progrès."),
  ] },
  CPV: { iso2: 'cv', adopte: 1992, couleurs: [
    c('#003893', 'Bleu', "L'océan et le ciel qui entourent l'archipel."),
    c('#ffffff', 'Blanc', 'La paix ; avec le rouge, la route de la construction du pays.'),
    c('#cf2027', 'Rouge', "L'effort du peuple."),
    c('#f7d116', 'Jaune', 'Les dix étoiles : les dix îles principales.'),
  ] },
  CMR: { iso2: 'cm', adopte: 1975, couleurs: [
    c('#007a5e', 'Vert', 'La forêt du Sud.'),
    c('#ce1126', 'Rouge', "L'unité ; l'étoile jaune au centre, celle de la nation."),
    c('#fcd116', 'Jaune', 'Le soleil et la savane du Nord.'),
  ] },
  CAF: { iso2: 'cf', adopte: 1958, couleurs: [
    c('#003082', 'Bleu', 'Avec le blanc, couleurs reprises du drapeau français.'),
    c('#ffffff', 'Blanc', "La paix ; Barthélemy Boganda voulait unir l'Europe et l'Afrique."),
    c('#289728', 'Vert', 'Avec le jaune, couleurs panafricaines.'),
    c('#ffce00', 'Jaune', "L'étoile : l'indépendance qui guide le pays."),
    c('#d21034', 'Rouge', 'La bande verticale : le sang commun à tous les peuples, qui relie les couleurs.'),
  ] },
  TCD: { iso2: 'td', adopte: 1959, couleurs: [
    c('#002664', 'Bleu', "Le ciel, l'eau et l'espoir, surtout dans le Sud."),
    c('#fecb00', 'Jaune', 'Le soleil et le désert du Nord.'),
    c('#c60c30', 'Rouge', "Le progrès, l'unité et le sacrifice pour la patrie."),
  ] },
  COM: { iso2: 'km', adopte: 2001, couleurs: [
    c('#ffc61e', 'Jaune', 'Mohéli.'),
    c('#ffffff', 'Blanc', 'Mayotte, revendiquée par l’Union des Comores.'),
    c('#ce1126', 'Rouge', 'Anjouan.'),
    c('#3a75c4', 'Bleu', 'Grande Comore.'),
    c('#3d8e33', 'Vert', "Le triangle et le croissant : l'islam ; les quatre étoiles, les quatre îles."),
  ] },
  COG: { iso2: 'cg', adopte: 1959, note: 'Abandonné de 1970 à 1991, puis rétabli.', couleurs: [
    c('#009543', 'Vert', "La forêt, l'agriculture et l'espoir."),
    c('#fbde4a', 'Jaune', 'La loyauté et les richesses du pays.'),
    c('#dc241f', 'Rouge', "Le sang versé pour l'indépendance."),
  ] },
  COD: { iso2: 'cd', adopte: 2006, couleurs: [
    c('#007fff', 'Bleu ciel', 'La paix.'),
    c('#ce1021', 'Rouge', 'Le sang des martyrs.'),
    c('#f7d618', 'Jaune', "Les richesses du pays ; l'étoile, un avenir radieux."),
  ] },
  CIV: { iso2: 'ci', adopte: 1959, couleurs: [
    c('#f77f00', 'Orange', 'La savane du Nord et la fertilité du sol.'),
    c('#ffffff', 'Blanc', 'La paix.'),
    c('#009e60', 'Vert', "L'espoir et la forêt du Sud."),
  ] },
  DJI: { iso2: 'dj', adopte: 1977, couleurs: [
    c('#6ab2e7', 'Bleu ciel', 'Le ciel et la mer ; il évoque aussi les Issas.'),
    c('#12ad2b', 'Vert', 'La terre et la prospérité ; il évoque aussi les Afars.'),
    c('#ffffff', 'Blanc', 'La paix.'),
    c('#d7141a', 'Rouge', "L'étoile : l'unité et le sang versé pour l'indépendance."),
  ] },
  EGY: { iso2: 'eg', adopte: 1984, couleurs: [
    c('#ce1126', 'Rouge', 'La période de lutte avant la révolution de 1952.'),
    c('#ffffff', 'Blanc', 'La révolution de 1952, sans effusion de sang.'),
    c('#000000', 'Noir', "La fin de l'oppression coloniale et monarchique."),
    c('#c09300', 'Or', 'L’aigle de Saladin, emblème national.'),
  ] },
  GNQ: { iso2: 'gq', adopte: 1968, couleurs: [
    c('#3e9a00', 'Vert', 'Les ressources naturelles et la forêt.'),
    c('#ffffff', 'Blanc', 'La paix.'),
    c('#e32118', 'Rouge', "La lutte pour l'indépendance."),
    c('#0073ce', 'Bleu', "Le triangle : la mer qui relie le continent et les îles. L'emblème montre un fromager et six étoiles."),
  ] },
  ERI: { iso2: 'er', adopte: 1995, couleurs: [
    c('#12ad2b', 'Vert', "L'agriculture et l'élevage."),
    c('#4189dd', 'Bleu', 'La mer Rouge.'),
    c('#ea0437', 'Rouge', 'Le sang versé pendant les trente ans de guerre pour la liberté.'),
    c('#ffc726', 'Jaune', "La branche d'olivier : la paix et les richesses minérales."),
  ] },
  SWZ: { iso2: 'sz', adopte: 1968, couleurs: [
    c('#3e5eb9', 'Bleu', 'La paix et la stabilité.'),
    c('#ffd900', 'Jaune', 'Les ressources du pays.'),
    c('#b10c0c', 'Rouge', 'Les batailles du passé.'),
    c('#ffffff', 'Noir et blanc', "Le bouclier nguni et ses lances : la protection du pays et l'harmonie entre les peuples."),
  ] },
  ETH: { iso2: 'et', adopte: 1996, note: 'Le tricolore date de 1897 ; il a inspiré les couleurs panafricaines.', couleurs: [
    c('#078930', 'Vert', "La terre fertile et l'espoir."),
    c('#fcdd09', 'Jaune', 'La paix et la liberté religieuse.'),
    c('#da121a', 'Rouge', 'Le sacrifice et la force.'),
    c('#0f47af', 'Bleu', "Le disque et l'étoile : la paix et l'égalité des peuples."),
  ] },
  GAB: { iso2: 'ga', adopte: 1960, couleurs: [
    c('#009e60', 'Vert', 'La forêt équatoriale.'),
    c('#fcd116', 'Jaune', "L'équateur et le soleil qui le traverse."),
    c('#3a75c4', 'Bleu', "L'océan Atlantique."),
  ] },
  GMB: { iso2: 'gm', adopte: 1965, couleurs: [
    c('#ce1126', 'Rouge', 'Le soleil et la savane.'),
    c('#0c1c8c', 'Bleu', 'Le fleuve Gambie, qui traverse tout le pays.'),
    c('#3a7728', 'Vert', "La forêt et l'agriculture."),
    c('#ffffff', 'Blanc', "Les liserés : l'unité et la paix."),
  ] },
  GHA: { iso2: 'gh', adopte: 1957, couleurs: [
    c('#ce1126', 'Rouge', "Le sang de ceux qui ont lutté pour l'indépendance."),
    c('#fcd116', 'Or', "Les richesses minérales de l'ancienne Côte-de-l'Or."),
    c('#006b3f', 'Vert', 'La forêt et la richesse de la terre.'),
    c('#000000', 'Noir', "L'étoile noire : l'émancipation de l'Afrique."),
  ] },
  GIN: { iso2: 'gn', adopte: 1958, couleurs: [
    c('#ce1126', 'Rouge', 'Le sang des martyrs et le travail.'),
    c('#fcd116', 'Jaune', "Le soleil, l'or et la justice."),
    c('#009460', 'Vert', 'La végétation et la solidarité. Ensemble : la devise Travail, Justice, Solidarité.'),
  ] },
  GNB: { iso2: 'gw', adopte: 1973, couleurs: [
    c('#ce1126', 'Rouge', 'Le sang des combattants de la libération.'),
    c('#fcd116', 'Jaune', 'Le soleil et les richesses.'),
    c('#009e49', 'Vert', "L'espoir et la végétation."),
    c('#000000', 'Noir', "L'étoile : l'unité de l'Afrique."),
  ] },
  KEN: { iso2: 'ke', adopte: 1963, couleurs: [
    c('#000000', 'Noir', 'Le peuple kényan.'),
    c('#bb0000', 'Rouge', "Le sang versé pour l'indépendance."),
    c('#006600', 'Vert', 'La terre et les richesses naturelles.'),
    c('#ffffff', 'Blanc', 'Les liserés : la paix. Le bouclier et les lances massaï défendent la liberté.'),
  ] },
  LSO: { iso2: 'ls', adopte: 2006, couleurs: [
    c('#00209f', 'Bleu', 'La pluie et le ciel.'),
    c('#ffffff', 'Blanc', 'La paix.'),
    c('#009543', 'Vert', 'La prospérité.'),
    c('#000000', 'Noir', 'Le mokorotlo, chapeau traditionnel basotho.'),
  ] },
  LBR: { iso2: 'lr', adopte: 1847, couleurs: [
    c('#bf0a30', 'Rouge', 'Le courage ; les onze bandes, les signataires de la déclaration d’indépendance.'),
    c('#ffffff', 'Blanc', 'La pureté et la vertu.'),
    c('#002868', 'Bleu', "Le carré : l'Afrique ; l'étoile, la première république indépendante du continent."),
  ] },
  LBY: { iso2: 'ly', adopte: 2011, note: "Drapeau de l'indépendance de 1951, rétabli en 2011.", couleurs: [
    c('#e70013', 'Rouge', 'Le Fezzan et le sang versé pour la liberté.'),
    c('#000000', 'Noir', 'La Cyrénaïque ; le croissant et l’étoile rappellent l’islam.'),
    c('#239e46', 'Vert', 'La Tripolitaine et la prospérité.'),
  ] },
  MDG: { iso2: 'mg', adopte: 1958, couleurs: [
    c('#ffffff', 'Blanc', 'La pureté.'),
    c('#fc3d32', 'Rouge', "La souveraineté, couleur de l'ancien royaume merina."),
    c('#007e3a', 'Vert', "L'espoir, la végétation et les peuples des côtes."),
  ] },
  MWI: { iso2: 'mw', adopte: 1964, note: 'Remplacé de 2010 à 2012, puis rétabli.', couleurs: [
    c('#000000', 'Noir', 'Le peuple africain.'),
    c('#ce1126', 'Rouge', 'Le sang des martyrs ; le soleil levant, l’aube de la liberté en Afrique.'),
    c('#339e35', 'Vert', 'La nature, toujours verte.'),
  ] },
  MLI: { iso2: 'ml', adopte: 1961, couleurs: [
    c('#14b53a', 'Vert', "La terre et l'espoir."),
    c('#fcd116', 'Jaune', "L'or et les richesses du pays."),
    c('#ce1126', 'Rouge', "Le sang versé pour l'indépendance."),
  ] },
  MRT: { iso2: 'mr', adopte: 2017, couleurs: [
    c('#00a95c', 'Vert', "L'islam et l'espoir."),
    c('#ffd700', 'Jaune', 'Le Sahara ; le croissant et l’étoile rappellent l’islam.'),
    c('#d01c1f', 'Rouge', "Les bandes ajoutées en 2017 : le sang des martyrs de l'indépendance."),
  ] },
  MUS: { iso2: 'mu', adopte: 1968, couleurs: [
    c('#ea2839', 'Rouge', 'La lutte pour la liberté.'),
    c('#1a206d', 'Bleu', "L'océan Indien."),
    c('#ffd500', 'Jaune', "La lumière de l'indépendance."),
    c('#00a551', 'Vert', "L'agriculture et la végétation."),
  ] },
  MAR: { iso2: 'ma', adopte: 1915, couleurs: [
    c('#c1272d', 'Rouge', 'La dynastie alaouite, le courage et la force.'),
    c('#006233', 'Vert', "L'étoile à cinq branches, le sceau de Salomon ; on y voit souvent les cinq piliers de l'islam."),
  ] },
  MOZ: { iso2: 'mz', adopte: 1983, couleurs: [
    c('#009739', 'Vert', 'Les richesses du sol.'),
    c('#000000', 'Noir', 'Le continent africain.'),
    c('#fbe100', 'Jaune', 'Les richesses minières.'),
    c('#ffffff', 'Blanc', 'La paix.'),
    c('#d21034', 'Rouge', "La lutte pour l'indépendance. L'emblème : la houe pour l'agriculture, le livre pour l'éducation, le fusil pour la défense."),
  ] },
  NAM: { iso2: 'na', adopte: 1990, couleurs: [
    c('#003580', 'Bleu', "Le ciel, l'océan Atlantique et la pluie."),
    c('#d21034', 'Rouge', 'Le peuple et son héroïsme.'),
    c('#009543', 'Vert', 'La végétation et l’agriculture.'),
    c('#ffffff', 'Blanc', "La paix et l'unité."),
    c('#ffce00', 'Or', "Le soleil : la vie et l'énergie."),
  ] },
  NER: { iso2: 'ne', adopte: 1959, couleurs: [
    c('#e05206', 'Orange', 'Le Sahara, au nord ; le disque, le soleil.'),
    c('#ffffff', 'Blanc', 'La pureté et la savane.'),
    c('#0db02b', 'Vert', 'Les terres fertiles du Sud, le long du fleuve Niger.'),
  ] },
  NGA: { iso2: 'ng', adopte: 1960, couleurs: [
    c('#008751', 'Vert', "L'agriculture et les forêts. Le drapeau a été dessiné par un étudiant, Michael Taiwo Akinkunmi."),
    c('#ffffff', 'Blanc', "La paix et l'unité."),
  ] },
  RWA: { iso2: 'rw', adopte: 2001, couleurs: [
    c('#00a1de', 'Bleu ciel', 'Le bonheur et la paix.'),
    c('#fad201', 'Jaune', 'Le développement économique ; le soleil, la lumière qui éclaire le peuple.'),
    c('#20603d', 'Vert', 'L’espoir de prospérité.'),
  ] },
  STP: { iso2: 'st', adopte: 1975, couleurs: [
    c('#12ad2b', 'Vert', 'La végétation.'),
    c('#ffce00', 'Jaune', 'Le soleil et le cacao.'),
    c('#d21034', 'Rouge', "La lutte pour l'indépendance."),
    c('#000000', 'Noir', 'Les deux étoiles : les deux îles.'),
  ] },
  SEN: { iso2: 'sn', adopte: 1960, couleurs: [
    c('#00853f', 'Vert', "L'espoir ; l'étoile, l'unité et l'ouverture au monde."),
    c('#fdef42', 'Jaune', 'La richesse et le travail.'),
    c('#e31b23', 'Rouge', 'Le sang et la lutte du peuple.'),
  ] },
  SYC: { iso2: 'sc', adopte: 1996, couleurs: [
    c('#003f87', 'Bleu', 'Le ciel et la mer.'),
    c('#fcd856', 'Jaune', 'Le soleil, source de vie.'),
    c('#d62828', 'Rouge', 'Le peuple et sa détermination.'),
    c('#ffffff', 'Blanc', "La justice sociale et l'harmonie."),
    c('#007a3d', 'Vert', "La terre et l'environnement. Les rayons évoquent un pays tourné vers l'avenir."),
  ] },
  SLE: { iso2: 'sl', adopte: 1961, couleurs: [
    c('#1eb53a', 'Vert', "L'agriculture, les montagnes et les ressources naturelles."),
    c('#ffffff', 'Blanc', "L'unité et la justice."),
    c('#0072c6', 'Bleu', 'Le port naturel de Freetown et l’espoir de paix.'),
  ] },
  SOM: { iso2: 'so', adopte: 1954, couleurs: [
    c('#4189dd', 'Bleu ciel', "Le ciel et l'océan ; c'était aussi un hommage aux Nations unies."),
    c('#ffffff', 'Blanc', "L'étoile à cinq branches : les cinq régions où vivent les Somalis."),
  ] },
  ZAF: { iso2: 'za', adopte: 1994, note: "Le drapeau n'a pas de signification officielle : le Y est souvent lu comme des peuples divers qui avancent ensemble.", couleurs: [
    c('#de3831', 'Rouge', ''),
    c('#ffffff', 'Blanc', ''),
    c('#002395', 'Bleu', ''),
    c('#007a4d', 'Vert', ''),
    c('#ffb612', 'Jaune', ''),
    c('#000000', 'Noir', ''),
  ] },
  SSD: { iso2: 'ss', adopte: 2011, couleurs: [
    c('#000000', 'Noir', 'Le peuple sud-soudanais.'),
    c('#da121a', 'Rouge', 'Le sang versé pour la liberté.'),
    c('#078930', 'Vert', 'La terre et ses richesses.'),
    c('#0f47af', 'Bleu', 'Les eaux du Nil.'),
    c('#ffffff', 'Blanc', 'La paix.'),
    c('#fcdd09', 'Jaune', "L'étoile : l'unité des États du pays."),
  ] },
  SDN: { iso2: 'sd', adopte: 1970, couleurs: [
    c('#d21034', 'Rouge', 'Le sang des martyrs.'),
    c('#ffffff', 'Blanc', "La paix et l'optimisme."),
    c('#000000', 'Noir', 'Le Soudan, « pays des Noirs » en arabe.'),
    c('#007229', 'Vert', "Le triangle : l'islam et la prospérité."),
  ] },
  TZA: { iso2: 'tz', adopte: 1964, couleurs: [
    c('#1eb53a', 'Vert', 'La végétation.'),
    c('#fcd116', 'Jaune', 'Les liserés : les richesses minérales.'),
    c('#000000', 'Noir', 'Le peuple.'),
    c('#00a3dd', 'Bleu', "L'océan Indien, les grands lacs et Zanzibar."),
  ] },
  TGO: { iso2: 'tg', adopte: 1960, couleurs: [
    c('#006a4e', 'Vert', "L'agriculture et l'espoir ; les cinq bandes, les cinq régions."),
    c('#ffce00', 'Jaune', 'Les richesses minières et la foi dans le travail.'),
    c('#d21034', 'Rouge', "Le sang versé pour l'indépendance."),
    c('#ffffff', 'Blanc', "L'étoile : la pureté et la vie."),
  ] },
  TUN: { iso2: 'tn', adopte: 1831, note: 'Confirmé par la Constitution en 1959.', couleurs: [
    c('#e70013', 'Rouge', 'Le sang des martyrs.'),
    c('#ffffff', 'Blanc', "La paix ; le croissant et l'étoile rappellent l'islam."),
  ] },
  UGA: { iso2: 'ug', adopte: 1962, couleurs: [
    c('#000000', 'Noir', 'Le peuple africain.'),
    c('#fcdc04', 'Jaune', 'Le soleil.'),
    c('#d90000', 'Rouge', 'La fraternité. Au centre, la grue royale, emblème national.'),
  ] },
  ZMB: { iso2: 'zm', adopte: 1964, couleurs: [
    c('#198a00', 'Vert', 'Les ressources naturelles.'),
    c('#de2010', 'Rouge', 'La lutte pour la liberté.'),
    c('#000000', 'Noir', 'Le peuple zambien.'),
    c('#ef7d00', 'Orange', "Le cuivre et les richesses minières ; l'aigle, la capacité à s'élever au-dessus des difficultés."),
  ] },
  ZWE: { iso2: 'zw', adopte: 1980, couleurs: [
    c('#319208', 'Vert', "L'agriculture."),
    c('#ffd200', 'Jaune', 'Les richesses minières ; l’oiseau du Grand Zimbabwe, l’histoire du pays.'),
    c('#de2010', 'Rouge', "Le sang versé pour l'indépendance."),
    c('#000000', 'Noir', 'La majorité noire du pays.'),
    c('#ffffff', 'Blanc', 'Le triangle : la paix.'),
  ] },
}

// → { src, adopte, note, couleurs } ; null pour un territoire sans drapeau reconnu par tous.
export function flagOf(iso3) {
  const f = FLAGS[iso3]
  if (!f) return null
  return { ...f, src: FILES[`/node_modules/flag-icons/flags/4x3/${f.iso2}.svg`] }
}
