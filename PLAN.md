# Plan : Interactive Coverage Map pour Ondorse

## Référence design : https://www.spektr.com/coverage-map

On reproduit la même app mais administrée via le CMS Webflow (pas de backend custom).

## Architecture

```
┌─────────────────────┐                    ┌──────────────────────┐
│   Webflow CMS       │                    │  Vite + React App    │
│   (vendors data)    │                    │  (coverage map)      │
│   + Countries ref   │                    │                      │
└─────────┬───────────┘                    └──────────┬───────────┘
          │                                           │
          │  Webflow API (auth)                Hébergé sur Vercel
          ▼                                           │
┌─────────────────────┐                    ┌──────────▼───────────┐
│  Vercel Serverless   │  GET /api/vendors  │   Webflow Page       │
│  Proxy (api/vendors) │ ◄──────────────── │   (iframe embed)     │
│  + cache 5min CDN    │                    └──────────────────────┘
└─────────────────────┘
```

## Progression

| Étape | Status | Notes |
|-------|--------|-------|
| 1. Collection CMS Webflow | DONE | Collection "Coverage Map Vendors" + "Countries" créées |
| 2. Peupler le CMS | DONE | Vendors importés via CSV (séparateur ; pour multi-ref) |
| 3. App Vite + React | DONE | UI fonctionnelle |
| 3b. Connexion CMS live | DONE | Proxy Vercel `/api/vendors` → résolution multi-ref countries |
| 3c. Design polish | DONE | Font Figtree, couleurs Spektr-like, transitions smooth |
| 3d. UX complète | DONE | Clic vendor/pays, toggle, deselect, onboarding tooltip |
| 3e. Carte Mercator plate | DONE | geoMercator, center [20,50], scale 400 (copie exacte Spektr) |
| 3f. Responsive mobile | DONE | Sidebar overlay/toggle, VendorDetail bottom sheet, breakpoint 768px |
| 4. Repo GitHub privé | DONE | `mukapi/ondorse-interactive-map` (private, SSH) |
| 5. Déployer sur Vercel | DONE | https://ondorse-interactive-map.vercel.app (auto-deploy on push) |
| 6. Embed dans Webflow | DONE | iframe sur `/work-in-progress/map`, hauteur `calc(100vh - 120px)` |

## Repo & Hosting

- **Repo GitHub** : `mukapi/ondorse-interactive-map` (privé)
- **Dossier local** : `/Users/arthurvu/Documents/GitHub/ondorse-interactive-map/`
- **Vercel** : auto-deploy connecté au repo GitHub
- **URL Vercel** : https://ondorse-interactive-map.vercel.app

## Webflow — Infos clés

- **Site ID** : `6627679db0a523194054f8a7`
- **Collection Vendors ID** : `69862ce694b00c8016b0d27c`
- **Collection Countries ID** : `698649307ba15ce8eeff97be`
- **Domaines** : www.ondorse.co, ondorse.co
- **Champs CMS Vendors** :
  - `name` (PlainText, required) — nom du vendor
  - `description` (PlainText) — description courte
  - `category` (Option) — retourne un option ID, mappé dans `useVendorData.js`
  - `logo` (Image) — logo du vendor
  - `is-worldwide` (Switch) — true = couvre tous les pays
  - `countries-ref` (MultiReference → Countries) — liens vers items Countries
  - `countries` (PlainText, legacy) — codes ISO alpha-2 séparés par virgules (fallback)
- **Champs CMS Countries** :
  - `name` — nom du pays
  - `code` — code ISO alpha-2 (uppercase: FR, DE, GB...)
- **Import CSV** : les multi-references utilisent le séparateur `;` (pas `,`)
- **Category IDs** (mapping dans useVendorData.js) :
  - `be467df3e02fb084ce27946fb6a99ff9` = "KYB & Business Data"
  - `d4357345cdd0deefb5de294ff253d430` = "Identification & Verification"
  - `f7d4c5fc9edd7636cd50f79402da3cc2` = "AML Screening"
  - `8ababee0df21abd20ff0adae62059140` = "Risk Assessment"
  - `5992783fbdf0e2746d3cb75dbec70014` = "Document Verification"
  - `cd8b972957357b2d0c20ce8cb6984cb5` = "Fraud Prevention"
  - `9ca3ea9f4b7d127aba9dcb7664cdc555` = "Data Analytics & Compliance"

## État actuel de l'app

### UX (copie fidèle de Spektr)
- **Sidebar vendor** : sélectionner un vendor → carte colorie ses pays en bleu + panneau détail
- **Clic pays sur la carte** : le pays se surligne + sidebar filtre les vendors du pays
- **Re-clic pays** : toggle off (désélection)
- **Clic zone vide** : désélectionne tout (rect transparent comme Spektr)
- **PAS de search bar** — supprimée, sélection via clic carte uniquement
- **PAS de tooltip pays** — juste effet hover couleur (comme Spektr)
- **Zoom** : boutons +/- (x2/÷2), min 0.4, max 4, drag/scroll, pinch-to-zoom trackpad/mobile
- **Onboarding tooltip** : "Select a country..." avec bouton "Thanks" (comme Spektr)
- **Projection** : geoMercator, center [20,50], scale 400, fond #EEEEEE
- **Zoom initial** : 0.6, center [-30, 35]

### Responsive (breakpoint 768px)
- **Desktop (>= 768px)** : Carte plein écran. Sidebar = overlay flottant top-left (260px, border-radius 8px, border #E7E7E9, pas de shadow). VendorDetail = panneau droit.
- **Mobile (< 768px)** : Bouton "Vendors (N)" flottant top-left. Tap → sidebar s'ouvre en overlay pleine largeur avec backdrop. VendorDetail = bottom sheet (max 60vh, border-radius top 16px). Fermeture via backdrop ou sélection.

### Composants
- `App.jsx` — Layout overlay (position relative) + state + useIsMobile hook
- `MapChart.jsx` — Carte SVG geoMercator (react-simple-maps + ZoomableGroup). Fond #EEEEEE, pays #FCFCFC, bordures #D7D7DB, sélection #3F87F5. `filterZoomEvent={() => true}` pour pinch-zoom.
- `Sidebar.jsx` — Overlay flottant, responsive (toggle mobile / panneau desktop). Plus de search bar.
- `VendorDetail.jsx` — Panneau détail (desktop: overlay droit, mobile: bottom sheet). Bouton close.
- `ZoomControls.jsx` — Boutons +/- absolute bottom-right
- `OnboardingTooltip.jsx` — Message centré flottant avec dismiss

### Data
- `vendorsData.js` — vendors hardcodés (fallback si API down)
- `countries.js` — Généré via `i18n-iso-countries` : countryNames, numericToAlpha2, getAllCountryCodes()
- `hooks/useVendorData.js` — Fetch `/api/vendors` → parse multi-ref countries → fallback statique
- `api/vendors.js` — Proxy Vercel : fetch Vendors + Countries collections, résout multi-ref IDs → codes ISO

### Stack
- Vite 7 + React 19
- react-simple-maps v3
- i18n-iso-countries
- Font Figtree (Google Fonts)

## Embed Webflow (DONE)

- **Page** : `www.ondorse.co/work-in-progress/map`
- **Nav ondorse.co** : banner 48px (statique) + navbar 72px (sticky) = 120px total
- **Iframe embed** :
  ```html
  <iframe src="https://ondorse-interactive-map.vercel.app" style="width:100%; height:calc(100vh - 120px); border:none;" title="Coverage Map"></iframe>
  ```

## Backlog

### PRIORITÉ 1 — Logos vendors
- Uploader les logos dans le CMS Webflow (champ `logo` Image)
- Le code les affiche déjà (img avec fallback initiale)

### PRIORITÉ 3 — Nice to have
- Cache des données CMS (localStorage ou SWR)
- Animations smooth supplémentaires

## Notes techniques
- Le champ `category` du CMS retourne un option ID → mappé dans `CATEGORY_MAP` de `useVendorData.js`
- Les vendors `worldwide: true` → `getAllCountryCodes()` pour couvrir tous les pays
- Le TopoJSON utilise des codes numériques ISO 3166-1 → mappés via `numericToAlpha2` dans `countries.js`
- **Codes pays UPPERCASE** dans la collection Countries (AT, AZ, FR...) — doit matcher `numericToAlpha2`
- Le proxy `api/vendors.js` résout les multi-ref `countries-ref` → codes ISO via la collection Countries
- `useVendorData.js` préfère `_countryCodes` (du proxy) avec fallback sur le champ texte legacy `countries`
- Cache CDN : `s-maxage=300` (5 min), `stale-while-revalidate=60` (1 min browser)
- Build : `vite build` produit ~334 kB (108 kB gzipped) — react-tooltip supprimé
- **Pinch-zoom trackpad** : `filterZoomEvent={() => true}` sur ZoomableGroup + `preventDefault()` sur wheel events
- **Scrollbar masquée** : `scrollbar-width: none` + `::-webkit-scrollbar { display: none }`
- `.npmrc` avec `legacy-peer-deps=true` requis pour le build Vercel (React 19 + react-simple-maps)
- Protection iframe : redirect vers ondorse.co si accès direct hors iframe
- Git push via SSH (`git@github.com:mukapi/...`)
- Auto-deploy : git push → GitHub → Vercel (~30-60s)

## Config Spektr (référence, extraite via Chrome DevTools MCP)
- Projection : `geoMercator`, projectionConfig `{ center: [20, 50], scale: 400 }`
- State initial : `{ coordinates: [-30, 35], zoom: 0.6 }`
- ZoomableGroup : `minZoom: 0.4`, zoom x2/÷2
- viewBox : `0 0 800 600`
- SVG : pas de width/height attrs, `preserveAspectRatio="xMidYMid slice"`, classes `h-full w-full`
- Background : `#EEEEEE`
- Sidebar : overlay `absolute left-4 top-4 z-30`, `md:w-72` (288px desktop), `w-[calc(100vw-32px)]` (mobile)
- Mobile : sidebar collapsée (search only), expand on focus-within
- Rect transparent `scale(10)` pour clic-deselect sur zone vide
- `filterZoomEvent: () => allowScrollZoom` (default `true`) — autorise wheel/pinch zoom
- Couleurs : pays `#FCFCFC`, stroke `#D7D7DB`, hover `#EBE8E8`, sélection `#3F87F5`, hover sélection `#3676D9`
- Sidebar : border-radius `8px`, border `#E7E7E9`, pas de shadow, scrollbar masquée `[&::-webkit-scrollbar]:w-0`
