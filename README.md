# Kommunales Bausparen — Investitionsfeld-Chart

Standalone Next.js-App mit dem 3D-Kuchendiagramm für die kommunale
Investitionsplanung.

## Stack

- **Next.js 15** App Router
- **React 19**
- **TypeScript**
- **Tailwind v4**

## Lokal starten

```bash
npm install
npm run dev
```

Öffne [http://localhost:3000](http://localhost:3000).

## Auf GitHub pushen

```bash
git init
git add .
git commit -m "Initial commit: Investitionsfeld-Chart"

# Variante A — mit GitHub CLI:
gh repo create kommunales-bausparen-pie --public --source=. --push

# Variante B — klassisch:
git remote add origin git@github.com:<USER>/kommunales-bausparen-pie.git
git branch -M main
git push -u origin main
```

## Auf Vercel deployen

```bash
npx vercel
```

Oder Repo auf [vercel.com/new](https://vercel.com/new) importieren.

## Projektstruktur

```
src/
  app/
    globals.css         ← Tailwind v4 + Farb-Tokens
    layout.tsx
    page.tsx            ← Demo-Seite
  components/
    investitionsfeld-chart.tsx   ← die Komponente
  lib/
    utils/cn.ts         ← clsx + tailwind-merge Helper
```

## Komponente verwenden

```tsx
import { InvestitionsfeldChart } from '@/components/investitionsfeld-chart'

<InvestitionsfeldChart
  rahmen={15}
  onSelect={(seg) => console.log(seg.id)}
/>
```

### Props

| Prop          | Typ                          | Default                | Beschreibung                          |
| ------------- | ---------------------------- | ---------------------- | ------------------------------------- |
| `segments`    | `InvestitionsfeldSegment[]`  | 7 Default-Felder       | Investitionsfelder                    |
| `rahmen`      | `number`                     | `15`                   | Investitionsrahmen in Mio. €          |
| `belegt`      | `number`                     | Σ `segments.value`     | Bereits belegter Betrag               |
| `selectedId`  | `string \| null`             | uncontrolled           | Aktuelles Segment (controlled)        |
| `onSelect`    | `(seg) => void`              | —                      | Callback bei Klick                    |
| `step`        | `string`                     | `"SCHRITT 2"`          | Roter Eyebrow-Text                    |
| `title`       | `string`                     | `"Investitionsfeld …"` | Überschrift                           |
| `hint`        | `ReactNode`                  | Standard               | Hinweis rechts oben                   |
| `className`   | `string`                     | —                      | Zusätzliche Klassen                   |

### Datenmodell

```ts
type InvestitionsfeldSegment = {
  id: string
  title: string
  sub: string
  amount: string         // "3,95 M" oder "—"
  value: number          // Mio. €
  color: string          // Hauptfarbe
  colorDark: string      // Extrusionswand
  pattern?: 'stripes' | 'dots' | null
  lifted?: boolean
  height?: number        // 8–24
}
```
