import { donutArcs } from './chartGeometry'
import type { DonutChartProps } from './DonutChart.types'
export type { DonutSegment } from './DonutChart.types'
import './donut-chart.css'

export function DonutChart({ segments, ariaLabel, value, caption }: DonutChartProps) {
  const arcs = donutArcs(segments.map((segment) => segment.value))
  return (
    <div className="donut-chart" role="img" aria-label={ariaLabel}>
      <svg viewBox="0 0 112 112" aria-hidden="true" focusable="false">
        <circle className="donut-chart__base" cx="56" cy="56" r="44" fill="none" strokeWidth="12" />
        {segments.map((segment, index) => (
          <circle
            key={segment.id}
            className="donut-chart__arc"
            data-tone={segment.tone}
            cx="56"
            cy="56"
            r="44"
            fill="none"
            strokeWidth="12"
            pathLength="100"
            strokeDasharray={`${arcs[index].length} ${100 - arcs[index].length}`}
            strokeDashoffset={-arcs[index].offset}
          />
        ))}
      </svg>
      <div className="donut-chart__center">
        <strong>{value}</strong>
        {caption ? <span>{caption}</span> : null}
      </div>
    </div>
  )
}
