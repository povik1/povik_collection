import { memo, useId } from 'react'

export const series = (n: number) => Array.from({ length: n }, (_, i) => i)

function Rosette({
  radius = 40,
  loops = 36,
  petals = 12,
}: {
  radius?: number
  loops?: number
  petals?: number
}) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={radius * 0.012}>
      {series(loops).map((i) => (
        <ellipse
          key={i}
          rx={radius * 0.64}
          ry={radius * 0.245}
          cx={radius * 0.34}
          transform={'rotate(' + (360 * i) / loops + ')'}
        />
      ))}
      {series(petals).map((i) => (
        <path
          key={i}
          transform={'rotate(' + (360 * i) / petals + ') scale(' + radius / 40 + ')'}
          strokeWidth=".65"
          d="M0 0Q-15 -22 0 -42Q15 -22 0 0ZM0 -32 Q-8 -22 0 -12 Q8 -22 0 -32Z"
        />
      ))}
      {[0.32, 0.37, 0.6, 0.64, 0.81].map((x) => (
        <circle key={x} r={radius * x} />
      ))}
      <circle r={radius * 0.19} fill="currentColor" />
    </g>
  )
}

export const Mark = memo(function Mark() {
  return (
    <svg className="mark" viewBox="-45 -45 90 90" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.1">
        {series(18).map((i) => (
          <ellipse key={i} cx="14" rx="27" ry="12" transform={'rotate(' + 20 * i + ')'} />
        ))}
      </g>
      <circle r="21" fill="currentColor" />
      <circle r="17.5" stroke="#f9f6ef" strokeWidth="1.4" fill="none" />
      <path fill="#fffbea" d="M0 -14 Q2 -2 12 0 Q2 2 0 14 Q-2 2 -12 0 Q-2 -2 0 -14" />
    </svg>
  )
})

export const Engraving = memo(function Engraving() {
  return (
    <svg viewBox="0 0 720 450" className="engraving" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth=".65">
        {series(64).map((i) => (
          <path
            key={i}
            d={
              'M-30 ' +
              (262 + i * 2.7) +
              ' C 172 ' +
              (198 - i * 1.25) +
              ' 230 ' +
              (442 - i * 3.8) +
              ' 430 ' +
              (304 - i * 0.44) +
              ' S 660 ' +
              (197 + i * 2.7) +
              ' 771 ' +
              (86 + i * 2.7)
            }
          />
        ))}
        {series(53).map((i) => (
          <path
            key={i}
            d={
              'M-50 ' +
              (207 + i * 3.7) +
              ' C120 ' +
              (460 + i * 0.3) +
              ' 348 ' +
              (64 - i * 1.2) +
              ' 554 ' +
              (288 - i * 1.3) +
              ' Q660 ' +
              (409 - i * 2) +
              ' 750 ' +
              (291 - i * 3)
            }
          />
        ))}
      </g>
      <g transform="translate(708,20) rotate(10)" opacity=".62">
        <Rosette radius={169} loops={72} petals={24} />
        <circle r="155" stroke="currentColor" fill="none" strokeWidth="1" strokeDasharray="1 3" />
        <circle r="173" stroke="currentColor" fill="none" strokeWidth=".75" />
      </g>
    </svg>
  )
})

function Hatch({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(34)">
        <path d="M0 0V4" stroke="currentColor" strokeWidth="1.1" />
      </pattern>
    </defs>
  )
}

function Book({ id }: { id: string }) {
  return (
    <g stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" transform="translate(4 -1)">
      <path d="M19 86 42 22 87 30 78 98 28 103Q17 102 19 86" fill="#356957" strokeWidth="1.6" />
      <path d="M20 86 41 26 85 31 76 95 30 100Q17 100 20 86" fill="#fffae9" strokeWidth="1.4" />
      {series(4).map((i) => (
        <path key={i} d={'M29 ' + (90 + i * 2.3) + ' l46 -4.8'} strokeWidth=".7" />
      ))}
      <path
        d="M33 17 86 19 75 88 23 93Q19 93 20 98Q16 95 17 89L24 24Q25 17 33 17Z"
        fill="#497762"
        strokeWidth="1.7"
      />
      <path
        d="M33 17 86 19 75 88 23 93Q19 93 20 98Q16 95 17 89L24 24Q25 17 33 17Z"
        fill={'url(#' + id + ')'}
      />
      <path
        d="M33 18 25 92M35 18 27 92M25 27l6 -1M24 30l7 -1M19 79l7 -1M19 82l7 -1"
        stroke="#fffae4"
        strokeWidth="1.2"
      />
      <path
        d="M39 23 80 24 70 83 31 86Z M41 25 77 26 68 81 33 83Z"
        fill="none"
        stroke="#fff3cf"
        strokeWidth=".9"
      />
      <g transform="matrix(1 0 -.14 1 55 53)" color="#fff0c7">
        <Rosette radius={16} loops={22} />
        <path d="M-7 -22H7 M-7 22H7" stroke="currentColor" />
      </g>
      <path d="M62 90 61 106 66 102 70 105 71 89Z" strokeWidth="1" fill="#245b48" />
    </g>
  )
}

function Globe({ id }: { id: string }) {
  return (
    <g stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d="M52 83C51 92 49 97 37 98L35 102Q55 106 75 102L73 98Q61 96 60 83Z" fill="#f7f1de" />
      <path d="M52 83C51 92 49 97 37 98L35 102Q55 106 75 102L73 98Q61 96 60 83Z" fill={'url(#' + id + ')'} />
      <path d="M38 99Q56 102 73 99M50 88H62M49 92H63" strokeWidth="1.7" />
      <g transform="rotate(22 56 49)">
        <path d="M56 10a39 39 0 0 0 0 78v-3a36 36 0 0 1 0-72Z" fill="#d7dcc5" />
        <path d="M56 6V92" strokeWidth="2.2" />
        <circle cx="56" cy="7" r="2" fill="currentColor" />
        <circle cx="56" cy="49" r="32" fill="#faf5e6" strokeWidth="1.7" />
        <g fill="#40725d" strokeWidth=".65">
          <path d="M47 52 44 58 41 59 39 66 40 72 36 71 31 62 29 56 31 51 29 48 29 41 34 39 41 40 43 44 49 44 45 48 51 48Z" />
          <path d="M32 34 38 30 43 31 40 25 47 20 52 19 52 22 49 26 55 26 58 23 62 25 62 21 68 21 71 25 75 25 74 29 79 29 82 34 77 32 73 35 77 38 72 41 73 45 68 49 70 54 67 57 65 52 62 50 59 45 57 47 56 55 53 53 52 49 48 46 46 41 45 39 42 39 39 35 38 38 32 38Z" />
          <path d="M69 64 79 59 81 63 75 70 71 73 69 68 66 68 66 65Z M64 58L67 61 73 60 72 58Z M48 60L46 65 44 66 44 63Z" />
        </g>
        <g strokeWidth=".65">
          <ellipse cx="56" cy="49" rx="15" ry="32" />
          <ellipse cx="56" cy="49" rx="26" ry="32" />
          <path d="M56 17V81M24 49H88M28 33Q55 40 84 33M36 24Q55 29 76 24M28 65Q55 58 84 65M36 74Q55 69 76 74" />
        </g>
        <path
          fill={'url(#' + id + ')'}
          strokeWidth=".4"
          d="M61 17A32 32 0 1 0 82 67Q27 89 33 41Q37 25 61 17"
        />
      </g>
    </g>
  )
}

function Glass({ id }: { id: string }) {
  return (
    <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <g transform="translate(45 45) rotate(-44)">
        <rect x="-5" y="30" width="10" height="12" rx="2" strokeWidth="1.7" fill="#e5ddbf" />
        <path
          d="M-5 42Q-7 45 -4 49L-6 68Q-7 75 0 76Q7 75 6 68L4 49Q7 45 5 42Z"
          fill="#376952"
          strokeWidth="1.4"
        />
        <path
          d="M-2 47 -3 68Q-3 72 0 72M2 48 3 68M-5 45H5M-5 48H5M-5 66H5M-5 69H5"
          stroke="#efedd7"
          strokeWidth="1"
        />
        <rect x="-7" y="39" width="14" height="5" rx="2" strokeWidth="1.6" fill="#fbf4dd" />
        <circle r="33" fill="#efead6" strokeWidth="1.8" />
        <circle r="30.8" fill={'url(#' + id + ')'} />
        <circle r="28" strokeWidth="1.7" fill="#faf6e9" />
        <circle r="26" />
        <path d="M-18 13Q-25 0 -18 -13M-15 -17l3 -2" strokeWidth="1.6" />
        <path d="M-6 25Q19 21 24 -9A26 26 0 0 1 -6 25" fill={'url(#' + id + ')'} />
      </g>
      <g transform="translate(46 45)">
        <Rosette radius={18} loops={24} petals={10} />
      </g>
    </g>
  )
}

export const Drawing = memo(function Drawing({ type }: { type: 'albums' | 'map' | 'search' }) {
  const id = useId().replace(/[^a-z0-9]/gi, '') + 'h'
  const Icon = { albums: Book, map: Globe, search: Glass }[type]
  return (
    <svg aria-hidden="true" className="drawing" viewBox="0 0 112 112">
      <Hatch id={id} />
      <Icon id={id} />
    </svg>
  )
})

export function Cover({ world }: { world: boolean }) {
  return (
    <span aria-hidden="true" className={'cover' + (world ? ' brown' : '')}>
      <svg viewBox="0 0 176 222" fill="none" stroke="currentColor">
        <path d="M21 14H163V208H21Z M24 17H160V205H24Z" />
        <path
          d="M28 37Q47 37 47 21H137Q137 37 156 37V184Q137 184 137 201H47Q47 184 28 184Z"
          strokeWidth=".6"
        />
        <g transform="translate(92 111)">
          <Rosette radius={55} loops={world ? 36 : 52} petals={world ? 12 : 16} />
          <circle r="28" className="leather" />
          {world ? (
            <g>
              <circle r="21" />
              <ellipse rx="12" ry="21" />
              <path d="M-21 0H21M0 -21V21M-18 11Q0 6 18 11M-18 -11Q0 -6 18 -11" />
            </g>
          ) : (
            series(12).map((i) => (
              <path
                key={i}
                transform={'rotate(' + 30 * i + ') translate(0 -19)'}
                fill="currentColor"
                stroke="none"
                d="M0 -3.5 1 -1 3.5 -1 1.5 .6 2.3 3 0 1.5 -2.3 3 -1.5 .6 -3.5 -1 -1 -1Z"
              />
            ))
          )}
        </g>
        <path d="M76 43H108M82 47H102M76 179H108M82 175H102" />
      </svg>
    </span>
  )
}
