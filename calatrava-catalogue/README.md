# ExploreCalatrava — Content Editor Guide

This is the travel and nomad guide for the Municipality of Calatrava, Romblon.  
All content is managed through plain JSON files — no coding needed for routine updates.

> **Important:** The site must be served over HTTP/HTTPS (e.g. GitHub Pages, Netlify).  
> Opening `index.html` directly as a file in a browser will not load the JSON data.

---

## File Structure

```
calatrava-catalogue/
├── index.html                  ← Page shell (rarely needs editing)
├── css/style.css               ← All visual styles
├── js/main.js                  ← All site logic
├── data/
│   ├── config.json             ← Logo, tagline, carousel, video embeds, Facebook token
│   ├── destinations.json       ← Beaches, waterfalls, caves
│   ├── businesses.json         ← Hotels, restaurants, services
│   ├── services.json           ← Government offices and hotlines
│   └── itineraries.json        ← Day-by-day trip plans
└── resources/
    ├── images/                 ← All image files go here
    └── link_fb_clip_*.txt      ← Raw Facebook embed codes (for reference)
```

---

## 1 — Update the Logo

1. Drop the new logo file into `resources/images/` (e.g. `logo_v2.jpg`)
2. Open `data/config.json` and change the `"logo"` value:
   ```json
   "logo": "resources/images/logo_v2.jpg"
   ```

---

## 2 — Update Hero Carousel Images

1. Copy new photos into `resources/images/` (JPG or WebP recommended, landscape orientation)
2. Open `data/config.json` and edit the `"carouselImages"` list:
   ```json
   "carouselImages": [
     "resources/images/photo_beach.jpg",
     "resources/images/photo_cave.jpg",
     "resources/images/photo_falls.jpg"
   ]
   ```
   - Images cycle automatically every 4.5 seconds
   - Add or remove filenames freely — order in the list is the display order

---

## 3 — Update the Tagline

Open `data/config.json` and change `"tagline"`:
```json
"tagline": "Experience Fun. Experience Calatrava."
```

---

## 4 — Update Destinations

Open `data/destinations.json`. Each destination is one object in the array:

```json
{
  "name": "Tinagong Dagat",
  "category": "beach",
  "emoji": "🏝️",
  "gradient": "linear-gradient(135deg,#11D3A6,#0A3D62)",
  "tag": "🏖️ Beach / Lagoon",
  "tagColor": "#0d9a7a",
  "tagBg": "rgba(17,211,166,0.12)",
  "desc": "Short description shown on the card.",
  "fee": "₱20",
  "location": "Brgy. Talisay, Calatrava",
  "access": "How to get there.",
  "coords": [12.9090, 121.9960]
}
```

| Field | What to put |
|---|---|
| `category` | `beach`, `falls`, or `cave` — must match a filter in `js/main.js` |
| `fee` | Entry fee string, or `null` if free |
| `coords` | `[latitude, longitude]` for a Google Maps link, or `null` |
| `gradient` | CSS gradient for the card image background |

**To add a destination:** copy an existing object, paste it at the end of the array (before the final `]`), update the fields, and add a comma after the previous entry.

**To remove a destination:** delete the entire `{ ... }` block and the comma before it.

---

## 5 — Update Businesses (Stay & Eat)

Open `data/businesses.json`. Same structure as destinations.

| `category` value | Tab filter shown |
|---|---|
| `stay` | Stay |
| `eat` | Eat |
| `connectivity` | Internet |
| `wellness` | Wellness |
| `essentials` | Essentials |

```json
{
  "name": "Business Name",
  "category": "eat",
  "emoji": "🍲",
  "gradient": "linear-gradient(135deg,#FF6B35,#C0392B)",
  "tag": "🍽️ Restaurant",
  "tagColor": "#b8431d",
  "tagBg": "rgba(255,107,53,0.1)",
  "desc": "Short description.",
  "location": "Poblacion, Calatrava",
  "notes": "WiFi · Open daily",
  "coords": null
}
```

---

## 6 — Update Government Services

Open `data/services.json`. Use `"phone": null` if no direct phone line.

```json
{
  "name": "Office Name",
  "category": "admin",
  "emoji": "🏛️",
  "gradient": "linear-gradient(135deg,#F39C12,#B9770E)",
  "tag": "🏛️ Administrative",
  "tagColor": "#9b6b08",
  "tagBg": "rgba(243,156,18,0.1)",
  "desc": "What this office does.",
  "phone": null,
  "phoneAlt": null,
  "location": "Brgy. Poblacion, Calatrava",
  "social": "LGU Calatrava Facebook",
  "coords": [12.9241, 122.0111]
}
```

| `category` value | Filter |
|---|---|
| `emergency` | Emergency |
| `security` | Security |
| `admin` | Admin |
| `judicial` | Judicial |
| `registry` | Registry |

---

## 7 — Update Itineraries

Open `data/itineraries.json`. Each itinerary has a list of days:

```json
{
  "title": "3-Day Nomad Relaxation",
  "theme": "Connectivity · Secluded Beaches",
  "emoji": "🏖️",
  "focus": "One or two sentences describing the trip theme.",
  "days": [
    { "day": 1, "title": "Day title.", "text": "What happens this day." },
    { "day": 2, "title": "Day title.", "text": "What happens this day." },
    { "day": 3, "title": "Day title.", "text": "What happens this day." }
  ],
  "note": "💡 Any tip or warning for travelers."
}
```

- The first itinerary uses an orange-pink banner; the second uses a teal-navy banner.
- Add more days by adding more `{ "day": N, ... }` objects to the `"days"` array.

---

## 8 — Add or Change Video Embeds

Open `data/config.json` and edit the `"videos"` array.  
Each video appears as a full-width section below the itineraries.

```json
"videos": [
  {
    "tag": "🎬 Watch",
    "title": "Paangisraan 2026",
    "description": "Caption shown below the section heading.",
    "embedSrc": "https://www.facebook.com/plugins/video.php?..."
  }
]
```

**To get an embed URL from Facebook:**
1. Open the Facebook post or Reel
2. Click the three-dot menu → **Embed**
3. Copy only the `src="..."` URL from the `<iframe>` code
4. Paste it as the `"embedSrc"` value

Only the first video in the array is displayed. Add more objects to the array for future use.

---

## 9 — Facebook Live Updates Tab

The **📘 Updates** tab fetches recent photo posts directly from the `calatravatourismcouncil` Facebook page.

To enable it:

1. Go to [developers.facebook.com/tools/explorer](https://developers.facebook.com/tools/explorer)
2. Log in with a Facebook account that manages the page
3. Add the permission `pages_read_engagement`
4. Click **Generate Token** and copy it
5. Open `data/config.json` and paste it:
   ```json
   "fbToken": "paste-your-token-here"
   ```

> Tokens from the Explorer expire in ~1–2 hours. For a longer-lived token, use the  
> [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken/) → **Extend Token** (gives ~60 days).

---

## 10 — Adding New Category Filters

If you add a new `"category"` value to a JSON file, you must also add it to the `filterConfig` object in `js/main.js`. Search for `filterConfig` and add a new entry to the relevant tab's array:

```js
{ value: 'newcategory', label: '🏄 New Label' },
```

---

## Quick Reference — Emoji & Gradient Ideas

| Color | Gradient |
|---|---|
| Teal / Navy | `linear-gradient(135deg,#11D3A6,#0A3D62)` |
| Orange / Pink | `linear-gradient(135deg,#FF6B35,#FF6FAE)` |
| Blue / Dark Blue | `linear-gradient(135deg,#5DADE2,#154360)` |
| Gold / Orange | `linear-gradient(135deg,#F39C12,#FFD23F)` |
| Green / Dark Green | `linear-gradient(135deg,#27AE60,#1A5C38)` |
| Red / Dark Red | `linear-gradient(135deg,#E74C3C,#922B21)` |
