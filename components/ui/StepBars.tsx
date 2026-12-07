/** Where the reader is in a story told one screen at a time. */
export function StepBars({ count, at }: { count: number; at: number }) {
  return (
    <div className="flex gap-1.5" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={`h-[3px] flex-1 rounded-full transition-colors ${index <= at ? 'bg-foreground' : 'bg-foreground/25'}`} />
      ))}
    </div>
  )
}
