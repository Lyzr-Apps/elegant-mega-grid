import { CSSProperties } from 'react'

interface StatusBadgeProps {
  status: 'PASS' | 'FAIL' | 'REVIEW'
  label?: string
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const getColors = () => {
    switch (status) {
      case 'PASS':
        return {
          bg: '#d4edda',
          text: '#155724',
          border: '#c3e6cb',
        }
      case 'FAIL':
        return {
          bg: '#f8d7da',
          text: '#721c24',
          border: '#f5c6cb',
        }
      case 'REVIEW':
        return {
          bg: '#fff3cd',
          text: '#856404',
          border: '#ffeaa7',
        }
    }
  }

  const colors = getColors()
  const displayText = label || status

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 12px',
        backgroundColor: colors.bg,
        color: colors.text,
        border: `1px solid ${colors.border}`,
        borderRadius: '4px',
        fontSize: '12px',
        fontWeight: '600',
        whiteSpace: 'nowrap',
      } as CSSProperties}
    >
      {displayText}
    </span>
  )
}
