/** One period of ripples, drawn twice side by side so the surface can slide for ever. */
const WAVE = 'M0 6Q12.5 0 25 6T50 6T75 6T100 6T125 6T150 6T175 6T200 6'

/** The rippling surface of wine: the line under the home's question and the edge of the page turn. Styled by `.wyn-pour` in brand.css. */
export function WineSurface() {
  return (
    <div className="wyn-pour__wave">
      {[0, 1].map((copy) => (
        <svg key={copy} viewBox="0 0 200 12" preserveAspectRatio="none">
          <path className="wyn-pour__wine" d={`${WAVE}V12H0Z`} />
          <path className="wyn-pour__surface" d={WAVE} />
        </svg>
      ))}
    </div>
  )
}
