/**
 * Berechnungslogik Kommunaler Bausparvertrag vs. Bankendarlehen.
 *
 * Modell vereinfacht nach Hirschberg-Pitch (Swiss Life Select):
 *
 * Bausparvariante:
 *   1. Abschlussgebühr (% der Bausparsumme) sofort
 *   2. Zwischenfinanzierung (tilgungsausgesetzt, nur Zinsen)
 *      bis zur Zuteilungsreife
 *   3. Bauspardarlehen mit Annuitätentilgung über die Restlaufzeit
 *
 * Bankendarlehen:
 *   Klassische Annuitätentilgung über die Gesamtlaufzeit
 *
 * Hinweis: Das ist ein Demonstrations-Modell für Verkaufsgespräche.
 * Die exakte Bausparkassen-Berechnung weicht im Detail ab.
 */

export type RechnerParameter = {
  /** Zins Bauspardarlehen in % p.a. (Hirschberg-Default 2,0) */
  bauspardarlehensZins: number
  /** Zwischenfinanzierungs-Zins in % p.a. (Hirschberg 3,3 kurz / 4,3 mittel) */
  zwischenfinanzierungsZins: number
  /** Vergleichszins Bankendarlehen in % p.a. (Hirschberg 3,72-3,89) */
  bankendarlehensZins: number
  /** Abschlussgebühr in % der Bausparsumme (Hirschberg 0,5 für Kommunal) */
  abschlussgebuehrProzent: number
  /** Guthabenverzinsung Ansparphase in % p.a. (Hirschberg 0,01) */
  guthabenZins: number
  /**
   * Anteil der Gesamtlaufzeit, der auf die Zwischenfinanzierung
   * entfällt (Rest = Bauspardarlehensphase). Hirschberg-Beispiele:
   * 119 Mon. Zwischen / 240 Mon. gesamt ≈ 50 %.
   */
  zwischenAnteilProzent: number
}

export const DEFAULT_PARAMETER: RechnerParameter = {
  bauspardarlehensZins: 2.0,
  zwischenfinanzierungsZins: 3.3,
  bankendarlehensZins: 3.72,
  abschlussgebuehrProzent: 0.5,
  guthabenZins: 0.01,
  zwischenAnteilProzent: 50,
}

export type RechnerInputs = {
  /** Bausparsumme = Höhe des Bausparrahmens in EUR */
  bausparsumme: number
  /** Tatsächlich abzurufender Finanzierungsbedarf in EUR (≤ bausparsumme) */
  finanzierungsbedarf: number
  /** Gesamte Laufzeit in Jahren (z. B. 20) */
  laufzeitJahre: number
  /** Monate ab heute bis zum Kapitalbedarf (für Zeitachse) */
  monateBisBedarf: number
}

export type Variante = {
  /** Aufwand für Abschluss/Setup in EUR */
  abschlussgebuehr: number
  /** Summe Zinsen in der Bauspar-/Darlehensphase */
  sollzinsenDarlehen: number
  /** Summe Zinsen in der Zwischenfinanzierung */
  sollzinsenZwischen: number
  /** Gesamtaufwand = Tilgung + alle Zinsen + Gebühren */
  gesamtaufwand: number
  /** Gesamtkosten = Gesamtaufwand minus Tilgung */
  gesamtkosten: number
  /** Mittlere monatliche Belastung in der Hauptphase */
  monatsrate: number
  /** Reale Gesamtlaufzeit in Monaten */
  laufzeitMonate: number
}

export type Vergleich = {
  bauspar: Variante
  bank: Variante
  /** Differenz Bank-Kosten minus Bauspar-Kosten (positiv = Bauspar günstiger) */
  vorteilEur: number
  /** Differenz in % der Bank-Kosten */
  vorteilProzent: number
  /** Zeitachse für die Schaubild-Darstellung (Monate ab heute) */
  zeitachse: {
    abschlussMonat: number
    zuteilungsreifeMonat: number
    bedarfMonat: number
    endeMonat: number
  }
}

/**
 * Annuität pro Monat für ein klassisches Annuitätendarlehen.
 */
export function annuitaetMonatlich(
  kapital: number,
  zinsProzent: number,
  jahre: number,
): number {
  const i = zinsProzent / 100 / 12
  const n = jahre * 12
  if (n === 0) return 0
  if (i === 0) return kapital / n
  return (kapital * i) / (1 - Math.pow(1 + i, -n))
}

/**
 * Hauptfunktion: berechnet beide Varianten und liefert den Vergleich.
 */
export function berechneVergleich(
  inputs: RechnerInputs,
  parameter: RechnerParameter = DEFAULT_PARAMETER,
): Vergleich {
  const { bausparsumme, finanzierungsbedarf, laufzeitJahre } = inputs

  const zwischenJahre = (laufzeitJahre * parameter.zwischenAnteilProzent) / 100
  const darlehensJahre = laufzeitJahre - zwischenJahre

  // --- Bauspar-Variante ----------------------------------------------------
  const abschlussgebuehr = bausparsumme * (parameter.abschlussgebuehrProzent / 100)

  // Zwischenfinanzierung: tilgungsausgesetzt → nur Zinsen auf den vollen Bedarf
  const zwischenZinsenJahr =
    finanzierungsbedarf * (parameter.zwischenfinanzierungsZins / 100)
  const zwischenZinsenGesamt = zwischenZinsenJahr * zwischenJahre

  // Bauspardarlehen: Annuitätentilgung über die Restlaufzeit
  const bausparMonatsrate = annuitaetMonatlich(
    finanzierungsbedarf,
    parameter.bauspardarlehensZins,
    darlehensJahre,
  )
  const bausparTilgungGesamt = bausparMonatsrate * 12 * darlehensJahre
  const bausparZinsenDarlehen = bausparTilgungGesamt - finanzierungsbedarf

  const bausparGesamtaufwand =
    abschlussgebuehr +
    zwischenZinsenGesamt +
    bausparTilgungGesamt
  const bausparGesamtkosten = bausparGesamtaufwand - finanzierungsbedarf

  const bauspar: Variante = {
    abschlussgebuehr,
    sollzinsenDarlehen: bausparZinsenDarlehen,
    sollzinsenZwischen: zwischenZinsenGesamt,
    gesamtaufwand: bausparGesamtaufwand,
    gesamtkosten: bausparGesamtkosten,
    monatsrate: bausparMonatsrate,
    laufzeitMonate: laufzeitJahre * 12,
  }

  // --- Bankendarlehen ------------------------------------------------------
  const bankMonatsrate = annuitaetMonatlich(
    finanzierungsbedarf,
    parameter.bankendarlehensZins,
    laufzeitJahre,
  )
  const bankGesamtaufwand = bankMonatsrate * 12 * laufzeitJahre
  const bankZinsen = bankGesamtaufwand - finanzierungsbedarf

  const bank: Variante = {
    abschlussgebuehr: 0,
    sollzinsenDarlehen: bankZinsen,
    sollzinsenZwischen: 0,
    gesamtaufwand: bankGesamtaufwand,
    gesamtkosten: bankZinsen,
    monatsrate: bankMonatsrate,
    laufzeitMonate: laufzeitJahre * 12,
  }

  // --- Vergleich -----------------------------------------------------------
  const vorteilEur = bank.gesamtkosten - bauspar.gesamtkosten
  const vorteilProzent =
    bank.gesamtkosten > 0 ? (vorteilEur / bank.gesamtkosten) * 100 : 0

  return {
    bauspar,
    bank,
    vorteilEur,
    vorteilProzent,
    zeitachse: {
      abschlussMonat: 0,
      zuteilungsreifeMonat: zwischenJahre * 12,
      bedarfMonat: inputs.monateBisBedarf,
      endeMonat: laufzeitJahre * 12,
    },
  }
}

export function formatEUR(value: number, fraction = 0): string {
  return value.toLocaleString('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: fraction,
    maximumFractionDigits: fraction,
  })
}

export function formatNumber(value: number, fraction = 2): string {
  return value.toLocaleString('de-DE', {
    minimumFractionDigits: fraction,
    maximumFractionDigits: fraction,
  })
}
