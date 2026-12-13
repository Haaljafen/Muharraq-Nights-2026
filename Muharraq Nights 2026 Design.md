# Muharraq Nights 2026 – Design Guide
ليالي المحرّق 2026 – دليل التصميم

These values were taken from the live site's CSS (muharraq-nights-map-2026.vercel.app).

---

## 1. Colors

| Token | Hex | RGB | Used for |
|---|---|---|---|
| `--blue` / `--ink` | `#324BB2` | 50, 75, 178 | Main brand color: all body text, header bar, primary button, input border |
| `--red` | `#E12226` | 225, 34, 38 | Section headings (e.g. "Muharraq Night Stations"), accents |
| `--cream` / `--sand` | `#F9F1E4` | 249, 241, 228 | Page background, text on blue, secondary buttons |
| `--paper` | `#FFFAF2` | 255, 250, 242 | Cards and input fields |
| `--line` | `#E6DAC4` | 230, 218, 196 | Card borders and dividers |

The site uses only two brand colors (blue and red) on warm cream tones. There's no black or grey text: all text is blue.

```css
:root {
  --red:   #E12226;
  --blue:  #324BB2;
  --ink:   #324BB2;
  --cream: #F9F1E4;
  --sand:  #F9F1E4;
  --paper: #FFFAF2;
  --line:  #E6DAC4;
}
```

---

## 2. Fonts

**Font family:** `"DIN Arabic", system-ui, sans-serif`

One typeface is used for both Arabic and English. It's loaded as a web font in these weights:

| Weight | Name |
|---|---|
| 400 | Regular |
| 500–600 | Medium |
| 700 | Bold |

Note: DIN Arabic is a commercial font, so you need a license to use it in your own project.

### Type scale

| Element | Size | Weight | Color |
|---|---|---|---|
| Page title (h1) | 32px | 700 | Blue |
| Header logo / title | 28px | 400 | Cream on blue |
| Section heading (h3) | 19px | 700 | Red |
| Body text | 16px | 400 | Blue |
| Location name (card title) | 16px | 600 | Blue |
| Buttons / filter chips | 14px | 700 | Blue |
| Card details (vendor lists) | 13.5px | 400 | Blue |
| Card labels ("Food:", "Stores:") | 13.5px | 700 | Blue |
| Small / meta text | 12–12.5px | 400–700 | Blue |

Line height and letter spacing are left at the browser defaults (`normal`).

---

## 3. Components

### Header bar
- Background: `#324BB2` (blue)
- Text: `#F9F1E4` (cream)
- Height: 58px
- Padding: `10px 16px`
- Content: bilingual logo (Arabic above English), dates, language switch (عربي / English)

### Primary button ("View Map")
- Background: `#324BB2`
- Text: `#F9F1E4`, 16px, weight 600
- Border: `1.5px solid #324BB2`
- Radius: `12px`
- Padding: `10px 12px`
- Full width

### Secondary button / filter chip
- Background: `#F9F1E4`
- Text: `#324BB2`, 14px, weight 700
- Radius: `9px`
- Padding: `6px 12px`
- No border

### Search input
- Background: `#FFFAF2`
- Border: `1.5px solid #324BB2`
- Radius: `12px`
- Padding: `11px 14px`
- Text: 16px, blue

### Location card
- Background: `#FFFAF2`
- Border: `1.5px solid #E6DAC4`
- Radius: `12px`
- Padding: `10px 12px`
- No shadow
- Layout: bold location name, then a line for each type, for example **Food:** vendor list

---

## 4. Style notes

- **Flat design:** no shadows anywhere. Cards are separated by thin warm borders.
- **Rounded corners:** 12px on cards, inputs and main buttons, 9px on small chips.
- **Borders:** 1.5px everywhere.
- **Bilingual:** Arabic (RTL) and English (LTR) versions, switched with `?lang=ar` / `?lang=en`.
- **Map:** custom map with numbered red markers for the public squares (1–17) and labelled landmarks.
- **Mood:** heritage and pearling theme, with warm cream "paper" tones and a strong blue and red pair like Bahraini traditional prints.
