'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/utils/cn'

/* -------------------------------------------------------------------------- */
/*  Datenmodell                                                                */
/* -------------------------------------------------------------------------- */

export type InvestitionsfeldSegment = {
  id: string
  title: string
  sub: string
  /** Anzeige-Text z.B. "3,95 M" oder "—" */
  amount: string
  /** Numerischer Wert in Mio. € (für Fortschrittsberechnung) */
  value: number
  /** Hauptfarbe (Top-Face) */
  color: string
  /** Dunklere Variante für die Extrusions-Wand */
  colorDark: string
  /** Optionales Texturmuster auf dem Segment */
  pattern?: 'stripes' | 'dots' | null
  /** Segment leicht herausheben (Standardzustand) */
  lifted?: boolean
  /** Höhe der 3D-Extrusion (SVG-Einheiten, Empfehlung 8–24) */
  height?: number
}

export type InvestitionsfeldChartProps = {
  /** Segmente — wenn nicht gesetzt, wird das Default-Set verwendet */
  segments?: InvestitionsfeldSegment[]
  /** Gesamter Investitionsrahmen in Mio. € */
  rahmen?: number
  /** Bereits belegter Anteil in Mio. € (überschreibt sum(segments.value)) */
  belegt?: number
  /** Aktuell ausgewähltes Segment (controlled) */
  selectedId?: string | null
  /** Callback bei Klick auf Segment / Pill */
  onSelect?: (segment: InvestitionsfeldSegment) => void
  /** Schritt-Label (default "SCHRITT 2") */
  step?: string
  /** Überschrift (default "Investitionsfeld auswählen") */
  title?: string
  /** Hinweistext rechts oben */
  hint?: React.ReactNode
  className?: string
}

/* -------------------------------------------------------------------------- */
/*  Default-Daten                                                              */
/* -------------------------------------------------------------------------- */

export const DEFAULT_INVESTITIONSFELDER: InvestitionsfeldSegment[] = [
  { id: 'feuer',   title: 'Feuerwehr',          sub: '& Sicherheit',   amount: '3,95 M', value: 3.95, color: '#e88a87', colorDark: '#c66f6c', height: 18 },
  { id: 'verkehr', title: 'Verkehrs\u00ADinfra', sub: 'struktur',      amount: '0,55 M', value: 0.55, color: '#b58592', colorDark: '#946a78', pattern: 'dots',    height: 10 },
  { id: 'wasser',  title: 'Wasser',             sub: '& Kanal',        amount: '2,01 M', value: 2.01, color: '#8095b4', colorDark: '#647997', height: 14 },
  { id: 'bildung', title: 'Bildung',            sub: '& Kita',         amount: '—',      value: 0,    color: '#88a89a', colorDark: '#6a8c7e', pattern: 'stripes', height: 8 },
  { id: 'umwelt',  title: 'Umwelt',             sub: '& Klima',        amount: '—',      value: 0,    color: '#95a37a', colorDark: '#788664', pattern: 'stripes', height: 8 },
  { id: 'verwalt', title: 'Öffentliche',        sub: 'Verwaltung',     amount: '—',      value: 0,    color: '#b6a786', colorDark: '#968867', height: 8 },
  { id: 'wohnen',  title: 'Wohnen',             sub: '& Dorf',         amount: '—',      value: 0,    color: '#5a2447', colorDark: '#3e1530', lifted: true, height: 24 },
]

/* -------------------------------------------------------------------------- */
/*  Geometrie-Helfer                                                           */
/* -------------------------------------------------------------------------- */

const R = 100
const RI = 30
const GAP = 0.018
const START = -Math.PI / 2

function annularPath(a0: number, a1: number, r0: number, r1: number) {
  const x0 = Math.cos(a0) * r1, y0 = Math.sin(a0) * r1
  const x1 = Math.cos(a1) * r1, y1 = Math.sin(a1) * r1
  const x2 = Math.cos(a1) * r0, y2 = Math.sin(a1) * r0
  const x3 = Math.cos(a0) * r0, y3 = Math.sin(a0) * r0
  const large = a1 - a0 > Math.PI ? 1 : 0
  return `M ${x0} ${y0} A ${r1} ${r1} 0 ${large} 1 ${x1} ${y1} L ${x2} ${y2} A ${r0} ${r0} 0 ${large} 0 ${x3} ${y3} Z`
}

function wallPath(a0: number, a1: number, r1: number, h: number) {
  const x0 = Math.cos(a0) * r1, y0 = Math.sin(a0) * r1
  const x1 = Math.cos(a1) * r1, y1 = Math.sin(a1) * r1
  const large = a1 - a0 > Math.PI ? 1 : 0
  return `M ${x0} ${y0} A ${r1} ${r1} 0 ${large} 1 ${x1} ${y1} L ${x1} ${y1 + h} A ${r1} ${r1} 0 ${large} 0 ${x0} ${y0 + h} Z`
}

/* -------------------------------------------------------------------------- */
/*  Komponente                                                                 */
/* -------------------------------------------------------------------------- */

export function InvestitionsfeldChart({
  segments = DEFAULT_INVESTITIONSFELDER,
  rahmen = 15,
  belegt,
  selectedId,
  onSelect,
  step = 'SCHRITT 2',
  title = 'Investitionsfeld auswählen',
  hint = (
    <>
      Tortenstück anklicken,
      <br />
      um <strong className="text-[#1A1A2E] font-semibold">Maßnahmen zu finanzieren</strong>
    </>
  ),
  className,
}: InvestitionsfeldChartProps) {
  const uid = useId().replace(/:/g, '')
  const stageRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [internalSelected, setInternalSelected] = useState<string | null>(null)
  const active = selectedId ?? internalSelected

  // Größe beobachten für Pill-Positionierung
  useEffect(() => {
    if (!stageRef.current) return
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect
      setSize({ w: r.width, h: r.height })
    })
    ro.observe(stageRef.current)
    return () => ro.disconnect()
  }, [])

  const N = segments.length
  const ANGLE_STEP = (Math.PI * 2) / N
  const totalBelegt = belegt ?? segments.reduce((s, x) => s + (x.value || 0), 0)
  const progress = Math.min(100, (totalBelegt / rahmen) * 100)

  // Lifted-Status pro Segment (Default + aktuelle Auswahl)
  function isLifted(s: InvestitionsfeldSegment) {
    return s.lifted || active === s.id
  }

  function handleSelect(s: InvestitionsfeldSegment) {
    if (selectedId === undefined) {
      setInternalSelected((prev) => (prev === s.id ? null : s.id))
    }
    onSelect?.(s)
  }

  // Pill-Positionen berechnen (im flach gelegten Layer, NICHT im 3D-Tilt)
  const pieR = (Math.min(size.w, size.h) * 0.7) / 2
  const cx = size.w / 2
  const cy = size.h / 2
  const tiltY = Math.cos((46 * Math.PI) / 180) // entspricht rotateX(46deg)

  return (
    <section
      className={cn(
        'rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-sm',
        'relative overflow-hidden',
        className,
      )}
    >
      {/* Header */}
      <header className="flex items-end justify-between gap-6 border-b border-[#E5E7EB] pb-6">
        <div>
          <div className="text-[13px] font-bold tracking-[0.22em] text-[#E4002B]">
            {step}
          </div>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1A2E]">
            {title}
          </h2>
        </div>
        <p className="hidden sm:block max-w-[260px] text-right text-sm leading-snug text-gray-500">
          {hint}
        </p>
      </header>

      {/* Stage */}
      <div
        ref={stageRef}
        className="relative mx-auto mt-8 w-full"
        style={{ aspectRatio: '1 / 0.92', perspective: '2200px', perspectiveOrigin: '50% 30%' }}
      >
        {/* Boden-Schatten */}
        <div
          className="absolute left-1/2 top-[62%] -translate-x-1/2 -translate-y-1/2"
          style={{
            width: '62%',
            height: '14%',
            background: 'radial-gradient(ellipse at center, rgba(20,15,10,.28), rgba(20,15,10,0) 65%)',
            filter: 'blur(18px)',
          }}
        />

        {/* 3D-Szene */}
        <div
          className="absolute inset-0"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateX(46deg) rotateZ(-6deg)',
          }}
        >
          {/* Gestrichelter Zielrahmen */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: '78%',
              aspectRatio: '1 / 1',
              border: '1px dashed rgba(0,0,0,.18)',
              transform: 'translate(-50%,-50%) translateZ(2px)',
            }}
          />

          {/* Pie + Hub */}
          <div
            className="absolute left-1/2 top-1/2"
            style={{
              width: '70%',
              aspectRatio: '1 / 1',
              transform: 'translate(-50%,-50%)',
              transformStyle: 'preserve-3d',
            }}
          >
            <svg
              viewBox="-110 -110 220 220"
              className="block w-full h-full"
              style={{ overflow: 'visible', filter: 'drop-shadow(0 30px 26px rgba(0,0,0,.18))' }}
              aria-hidden
            >
              <defs>
                <pattern id={`stripes-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <rect width="6" height="6" fill="rgba(255,255,255,0)" />
                  <rect width="2" height="6" fill="rgba(255,255,255,.18)" />
                </pattern>
                <pattern id={`dots-${uid}`} width="5" height="5" patternUnits="userSpaceOnUse">
                  <circle cx="2.5" cy="2.5" r="0.7" fill="rgba(255,255,255,.22)" />
                </pattern>
                <radialGradient id={`topgloss-${uid}`} cx="50%" cy="22%" r="80%">
                  <stop offset="0%" stopColor="rgba(255,255,255,.55)" />
                  <stop offset="55%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
              </defs>

              {/* Wände (Extrusion) */}
              <g>
                {segments.map((s, i) => {
                  const a0 = START + i * ANGLE_STEP + GAP / 2
                  const a1 = START + (i + 1) * ANGLE_STEP - GAP / 2
                  const aMid = (a0 + a1) / 2
                  const dx = isLifted(s) ? Math.cos(aMid) * 4 : 0
                  const dy = isLifted(s) ? Math.sin(aMid) * 4 : 0
                  return (
                    <g key={s.id} transform={`translate(${dx} ${dy})`}>
                      <path d={wallPath(a0, a1, R, s.height ?? 12)} fill={s.colorDark} opacity={0.95} />
                    </g>
                  )
                })}
              </g>

              {/* Top-Faces */}
              <g>
                {segments.map((s, i) => {
                  const a0 = START + i * ANGLE_STEP + GAP / 2
                  const a1 = START + (i + 1) * ANGLE_STEP - GAP / 2
                  const aMid = (a0 + a1) / 2
                  const dx = isLifted(s) ? Math.cos(aMid) * 4 : 0
                  const dy = isLifted(s) ? Math.sin(aMid) * 4 : 0
                  const isActive = active === s.id
                  return (
                    <g
                      key={s.id}
                      transform={`translate(${dx} ${dy})`}
                      className="cursor-pointer transition-transform duration-500"
                      onClick={() => handleSelect(s)}
                      style={{ filter: isActive ? 'brightness(1.06)' : undefined }}
                    >
                      <path
                        d={annularPath(a0, a1, RI, R)}
                        fill={s.color}
                        stroke="rgba(255,255,255,.85)"
                        strokeWidth={0.8}
                      />
                    </g>
                  )
                })}
              </g>

              {/* Pattern-Overlays */}
              <g pointerEvents="none">
                {segments.map((s, i) => {
                  if (!s.pattern) return null
                  const a0 = START + i * ANGLE_STEP + GAP / 2
                  const a1 = START + (i + 1) * ANGLE_STEP - GAP / 2
                  const aMid = (a0 + a1) / 2
                  const dx = isLifted(s) ? Math.cos(aMid) * 4 : 0
                  const dy = isLifted(s) ? Math.sin(aMid) * 4 : 0
                  return (
                    <path
                      key={s.id}
                      d={annularPath(a0, a1, RI, R)}
                      fill={`url(#${s.pattern}-${uid})`}
                      transform={`translate(${dx} ${dy})`}
                    />
                  )
                })}
              </g>

              {/* Glanz-Highlights */}
              <g pointerEvents="none">
                {segments.map((s, i) => {
                  const a0 = START + i * ANGLE_STEP + GAP / 2
                  const a1 = START + (i + 1) * ANGLE_STEP - GAP / 2
                  const aMid = (a0 + a1) / 2
                  const dx = isLifted(s) ? Math.cos(aMid) * 4 : 0
                  const dy = isLifted(s) ? Math.sin(aMid) * 4 : 0
                  return (
                    <path
                      key={s.id}
                      d={annularPath(a0, a1, RI, R)}
                      fill={`url(#topgloss-${uid})`}
                      transform={`translate(${dx} ${dy})`}
                    />
                  )
                })}
              </g>
            </svg>

            {/* Center-Hub */}
            <div
              className="absolute left-1/2 top-1/2 flex flex-col items-center justify-center rounded-full text-center"
              style={{
                width: '30%',
                aspectRatio: '1 / 1',
                transform: 'translate(-50%,-50%) translateZ(28px)',
                background: 'radial-gradient(circle at 38% 30%, #ffffff 0%, #f5efe3 70%, #ebe2cf 100%)',
                boxShadow:
                  '0 22px 40px rgba(0,0,0,.18), inset 0 -6px 18px rgba(0,0,0,.06), inset 0 2px 4px rgba(255,255,255,.9)',
                padding: '4%',
              }}
            >
              <div className="text-[11px] font-bold tracking-[0.32em] text-[#E4002B]">RAHMEN</div>
              <div className="mt-1 text-4xl sm:text-5xl font-extrabold tracking-tight leading-none text-[#1A1A2E]">
                {rahmen}
              </div>
              <div className="mt-0.5 text-xs text-gray-500">Mio. €</div>
              <div className="mt-3 h-1 w-[70%] overflow-hidden rounded-full bg-[#e7dfce]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, #E4002B, #ec5d70)',
                  }}
                />
              </div>
              <div className="mt-2 text-[11px] font-semibold text-gray-500">
                <b className="text-[#1A1A2E]">
                  {totalBelegt.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </b>{' '}
                / {rahmen.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} belegt
              </div>
            </div>
          </div>
        </div>

        {/* Labels (außerhalb der 3D-Szene → bleiben flach) */}
        {size.w > 0 && (
          <div className="pointer-events-none absolute inset-0 z-10">
            {segments.map((s, i) => {
              const a0 = START + i * ANGLE_STEP + GAP / 2
              const a1 = START + (i + 1) * ANGLE_STEP - GAP / 2
              const aMid = (a0 + a1) / 2

              const labelDistance = pieR + 70
              const px = cx + Math.cos(aMid) * labelDistance
              const py = cy + Math.sin(aMid) * labelDistance * tiltY * 0.95 - 18

              const ax = cx + Math.cos(aMid) * pieR
              const ay = cy + Math.sin(aMid) * pieR * tiltY - 18

              const dxl = px - ax
              const dyl = py - ay
              const len = Math.hypot(dxl, dyl)
              const ang = (Math.atan2(dyl, dxl) * 180) / Math.PI
              const isEmpty = s.value === 0

              return (
                <div key={s.id}>
                  <div
                    className="absolute"
                    style={{
                      left: ax,
                      top: ay,
                      width: Math.max(0, len - 6),
                      height: 1,
                      borderTop: '1px dashed rgba(0,0,0,.35)',
                      transformOrigin: '0 50%',
                      transform: `rotate(${ang}deg)`,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleSelect(s)}
                    className={cn(
                      'pointer-events-auto absolute flex items-center gap-2.5 whitespace-nowrap rounded-full',
                      'border border-black/10 bg-white px-4 py-2.5 text-[13px] font-semibold leading-tight',
                      'shadow-[0_8px_18px_rgba(0,0,0,.08)] transition-transform duration-200',
                      'hover:-translate-y-[2px] hover:shadow-[0_14px_24px_rgba(0,0,0,.12)]',
                      active === s.id && 'ring-2 ring-[#E4002B]/40',
                    )}
                    style={{ left: px, top: py, transform: 'translate(-50%,-50%)' }}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: s.color, boxShadow: 'inset 0 -2px 0 rgba(0,0,0,.15)' }}
                    />
                    <span className="text-left text-[#1A1A2E]">
                      <b>{s.title}</b>
                      <br />
                      <span className="font-medium text-gray-500 text-xs">{s.sub}</span>
                    </span>
                    <span
                      className={cn(
                        'ml-1.5 rounded-md px-1.5 py-0.5 font-mono text-[11px]',
                        isEmpty
                          ? 'border border-dashed border-[#E5E7EB] text-gray-500'
                          : 'bg-[#F8F8F8] text-[#1A1A2E]',
                      )}
                    >
                      {s.amount}
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default InvestitionsfeldChart
