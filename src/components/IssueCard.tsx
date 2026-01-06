import { CSSProperties } from 'react'
import { FiAlertTriangle } from 'react-icons/fi'

interface IssueCardProps {
  issue: string
  severity?: 'LOW' | 'MEDIUM' | 'HIGH'
}

export function IssueCard({ issue, severity = 'MEDIUM' }: IssueCardProps) {
  const getSeverityColor = () => {
    switch (severity) {
      case 'LOW':
        return '#f39c12'
      case 'MEDIUM':
        return '#e67e22'
      case 'HIGH':
        return '#e74c3c'
      default:
        return '#95a5a6'
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        gap: '12px',
        padding: '12px',
        background: '#f8f9fa',
        border: `1px solid ${getSeverityColor()}33`,
        borderLeft: `3px solid ${getSeverityColor()}`,
        borderRadius: '4px',
      } as CSSProperties}
    >
      <FiAlertTriangle
        size={18}
        color={getSeverityColor()}
        style={{ flexShrink: 0, marginTop: '2px' }}
      />
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontSize: '13px', color: '#2c3e50', lineHeight: '1.4' }}>
          {issue}
        </p>
        <span
          style={{
            display: 'inline-block',
            fontSize: '11px',
            color: getSeverityColor(),
            fontWeight: '600',
            marginTop: '4px',
          }}
        >
          {severity} SEVERITY
        </span>
      </div>
    </div>
  )
}
