# Africa Interactive · l'Afrique en 3D

Une carte 3D interactive des 54 pays d'Afrique. On part d'un ciel étoilé, la planète apparaît, les continents se dessinent un à un, puis on plonge sur l'Afrique pour l'explorer pays par pays : fleuves, relief, langues, peuples, histoire et données.

**Site en ligne : [africa-interactive.netlify.app](https://africa-interactive.netlify.app/)**

<!-- Ajouter ici une capture ou un GIF : docs/apercu.gif -->

## Ce qu'on peut faire

- **Une seule scène continue** : étoiles, nébuleuse, atmosphère, apparition des continents, puis vol de caméra jusqu'à l'Afrique. Seule l'Afrique est cliquable.
- **Drapeaux** : chaque fiche montre le drapeau du pays, la signification de chacune de ses couleurs et son année d'adoption. Sur la carte, le pays sélectionné est entouré d'un fil cousu aux couleurs de son drapeau.
- **54 fiches pays** : politique, histoire, peuples, langues, religions, traditions, arts, faune, flore, fleuves, reliefs, climat, ressources, et 8 indicateurs de la Banque mondiale (avec l'année de chaque chiffre).
- **Calques de données** : population, PIB par habitant, forêt, déforestation depuis 2000, espérance de vie. Chaque pays s'élève en proportion de sa valeur.
- **Couches géographiques**, combinables :
  - **Fleuves & lacs** : 288 tronçons et 23 lacs, avec des reflets qui descendent le courant ;
  - **Relief** : le vrai terrain du continent, exagéré ×30, avec un dégradé du bleu nuit (plaines) au blanc (sommets) ;
  - **Langues** : 2 214 langues placées sur la carte, regroupées en 8 familles, filtrables.
- **Mobile** : la fiche devient un panneau qui glisse depuis le bas, et les commandes se réduisent à leurs icônes.

## Direction artistique

L'identité visuelle vient de l'**adire**, le tissu yoruba teint à l'indigo dont les motifs sont « réservés » en clair :

- l'indigo profond de la cuve sert de fond ;
- le blanc cassé du coton non teint est la couleur des titres et du bouton principal ;
- les coutures en pointillés forment les bordures et séparateurs ;
- les cercles *oniko* (teinture nouée) servent de motif de fond et de rosace d'intro ;
- au survol, la couleur monte dans les boutons comme dans la cuve.

Typographies : Gloock (titres), Bricolage Grotesque (texte), DM Mono (libellés).

## Stack

| Rôle | Outil |
|---|---|
| Interface | React 19, Vite 8 |
| 3D | Three.js (shaders GLSL maison), three-conic-polygon-geometry |
| Géographie | d3-geo, topojson-client, world-atlas (Natural Earth) |
| Animations | GSAP |
| Hébergement | Netlify |

La scène Three.js est écrite en JavaScript « pur » (une classe `Experience`), sans React Three Fiber, pour garder la main sur la boucle de rendu et les shaders.

## Pipelines de données

Le site ne dépend d'aucune API en production : tout est préparé en amont par deux scripts Node, et les fichiers produits sont versionnés.

### 1. Indicateurs · `npm run data:fetch`

[`scripts/fetch-indicators.mjs`](scripts/fetch-indicators.mjs) :

1. interroge l'API de la Banque mondiale (un appel par indicateur pour les 54 pays) ;
2. garde la valeur la plus récente de chaque pays, avec son année ;
3. calcule l'évolution de la forêt depuis 2000 ;
4. signale les valeurs manquantes.

Le résultat est écrit dans `src/data/generated/indicators.json`.

### 2. Géographie · `npm run data:geo`

[`scripts/build-geo.mjs`](scripts/build-geo.mjs) :

1. **Grille** : il pose une grille de 0,1° (900 × 735 cellules) sur l'Afrique, puis la rastérise par balayage de lignes pour savoir à quel pays appartient chaque cellule.
2. **Relief** : il télécharge les tuiles d'altitude Terrarium (zoom 5), décode leurs pixels et interpole l'altitude au centre de chaque cellule (sur 8 bits, par paliers d'environ 24 m). Le résultat est un fichier binaire compact, `public/data/terrain.bin` (1,3 Mo brut, ~150 Ko compressé), chargé seulement quand on active une couche.
3. **Fleuves et lacs** : il découpe à l'Afrique les fleuves (Natural Earth 10m) et les lacs (50m), puis les simplifie avec l'algorithme de Douglas-Peucker.
4. **Langues** : il filtre les langues de Glottolog situées en Afrique et les regroupe en 8 familles. Il compte aussi le nombre de langues par pays.

Le placement à l'écran se fait dans les shaders : chaque point de fleuve ou de langue connaît sa longitude et sa latitude, et le GPU lit dans des textures la hauteur du pays et du relief sous lui. Les couches suivent ainsi les pays quand ils s'élèvent.

## Sources et licences

| Donnée | Source | Licence |
|---|---|---|
| Frontières, fleuves, lacs | [Natural Earth](https://www.naturalearthdata.com/) | Domaine public |
| Relief | [Terrarium](https://registry.opendata.aws/terrain-tiles/) (Mapzen / AWS Open Data, dérivé de SRTM et ETOPO1) | Voir la page des sources |
| Langues | [Glottolog](https://glottolog.org/) | CC BY 4.0 |
| Drapeaux | [flag-icons](https://github.com/lipis/flag-icons) | MIT |
| Indicateurs | [Banque mondiale](https://data.worldbank.org/) | CC BY 4.0 |
| Fiches pays | Rédaction propre, relue en 2026 | — |

Les frontières suivent Natural Earth. Le Sahara occidental y apparaît comme territoire au statut disputé, et le Somaliland est rattaché à la Somalie. Ce choix n'est pas une prise de position.

## Lancer le projet

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # version de production dans dist/
npm run data:fetch   # met à jour les indicateurs (réseau requis)
npm run data:geo     # reconstruit relief, fleuves et langues (réseau requis)
```

Node 20.19 ou plus récent est nécessaire.

## Structure

```
scripts/                 pipelines de données (Node)
public/data/terrain.bin  grille pays + altitude, générée
src/
  scene/                 Three.js : Experience, couches (overlays), ciel, géométrie
  components/            interface React : intro, panneaux, calques, infobulle
  data/                  pays, fiches, calques, données générées
```

## Performances

- La scène 3D (Three.js, ~165 Ko compressé) est chargée à part : l'intro s'affiche pendant son téléchargement.
- Three.js et les outils géographiques sont dans des fichiers séparés, que le navigateur garde en cache d'une version à l'autre.
- Le relief, les fleuves et les frontières détaillées ne sont chargés qu'au moment où on en a besoin.

## Suite prévue

- Peuples et zones de conflit (données UCDP) sur la carte
- Musiques par pays
- Mode « voyage » guidé, par exemple le long du Nil

---

Réalisé par Victoria Ngoussi Koumba · DevS Solutions
