import { CSSProperties } from 'react'
import { FiSend } from 'react-icons/fi'

interface RoutingCardProps {
  team: string
  recommendation: string
  justification: string
}

export function RoutingCard({ team, recommendation, justification }: RoutingCardProps) {
  return (
    <div
      style={{
        padding: '16px',
        background: '#ecf0f1',
        border: '1px solid #bdc3c7',
        borderRadius: '6px',
      } as CSSProperties}
    >
      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
        <FiSend size={20} color="#3498db" style={{ flexShrink: 0 }} />
        <div>
          <h4 style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: '600', color: '#2c3e50' }}>
            {recommendation}
          </h4>
          <p style={{ margin: 0, fontSize: '12px', color: '#7f8c8d' }}>
            Routed to: <strong>{team}</strong>
          </p>
        </div>
      </div>

      <div
        style={{
          padding: '12px',
          background: '#ffffff',
          borderRadius: '4px',
          fontSize: '12px',
          color: '#34495e',
          lineHeight: '1.5',
        } as CSSProperties}
      >
        <strong>Justification:</strong>
        <p style={{ margin: '8px 0 0 0' }}>{justification}</p>
      </div>
    </div>
  )
}
