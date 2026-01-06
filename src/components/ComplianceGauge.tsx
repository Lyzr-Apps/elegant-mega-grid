import { CSSProperties } from 'react'

interface ComplianceGaugeProps {
  score: number
  label?: string
}

export function ComplianceGauge({ score, label = 'Compliance Score' }: ComplianceGaugeProps) {
  // Ensure score is between 0 and 100
  const normalizedScore = Math.min(Math.max(score, 0), 100)

  // Determine color based on score
  const getColor = (value: number) => {
    if (value >= 80) return '#27ae60' // Green
    if (value >= 60) return '#f39c12' // Amber
    return '#e74c3c' // Red
  }

  const color = getColor(normalizedScore)
  const circumference = 2 * Math.PI * 45 // radius of 45

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px',
      } as CSSProperties}
    >
      <h3 style={{ margin: 0, fontSize: '14px', color: '#2c3e50', fontWeight: '600' }}>
        {label}
      </h3>

      <div style={{ position: 'relative', width: '140px', height: '140px' }}>
        <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx="70"
            cy="70"
            r="45"
            fill="none"
            stroke="#ecf0f1"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <circle
            cx="70"
            cy="70"
            r="45"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (normalizedScore / 100) * circumference}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>

        {/* Center text */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          } as CSSProperties}
        >
          <div
            style={{
              fontSize: '28px',
              fontWeight: 'bold',
              color: color,
            } as CSSProperties}
          >
            {normalizedScore}
          </div>
          <div style={{ fontSize: '12px', color: '#7f8c8d' }}>/ 100</div>
        </div>
      </div>
    </div>
  )
}
