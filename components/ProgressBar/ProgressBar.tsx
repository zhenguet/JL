import './ProgressBar.css'

interface ProgressBarProps {
  current: number
  total: number
  className?: string
}

export default function ProgressBar({ current, total, className = '' }: ProgressBarProps) {
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 0
  const safeCurrent = Number.isFinite(current) ? current : 0
  const progress = safeTotal === 0
    ? 0
    : Math.min(100, Math.max(0, (safeCurrent / safeTotal) * 100))

  return (
    <div className={className}>
      <div
        className="progress-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        aria-valuetext={`${safeCurrent} / ${safeTotal}`}
      >
        <div
          className="progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="progress-text">
        {current} / {total}
      </p>
    </div>
  )
}
