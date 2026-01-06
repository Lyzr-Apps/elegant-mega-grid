import { CSSProperties } from 'react'
import { ProcessingResult } from '@/types/document'
import { ComplianceGauge } from './ComplianceGauge'
import { StatusBadge } from './StatusBadge'
import { IssueCard } from './IssueCard'
import { RoutingCard } from './RoutingCard'
import { FiDownload } from 'react-icons/fi'

interface ResultsPanelProps {
  result: ProcessingResult
  fileName: string
  onExport?: () => void
}

export function ResultsPanel({ result, fileName, onExport }: ResultsPanelProps) {
  const getRiskSeverity = (violation: string): 'LOW' | 'MEDIUM' | 'HIGH' => {
    const lowerViolation = violation.toLowerCase()
    if (
      lowerViolation.includes('critical') ||
      lowerViolation.includes('fraud') ||
      lowerViolation.includes('sanction')
    ) {
      return 'HIGH'
    }
    if (lowerViolation.includes('missing') || lowerViolation.includes('incomplete')) {
      return 'LOW'
    }
    return 'MEDIUM'
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
      } as CSSProperties}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px',
          background: '#ffffff',
          borderRadius: '8px',
          borderBottom: '1px solid #ecf0f1',
        } as CSSProperties}
      >
        <div>
          <h2 style={{ margin: '0 0 4px 0', fontSize: '16px', color: '#2c3e50', fontWeight: '600' }}>
            Processing Results
          </h2>
          <p style={{ margin: 0, fontSize: '12px', color: '#7f8c8d' }}>
            {fileName}
          </p>
        </div>
        {onExport && (
          <button
            onClick={onExport}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              background: '#ecf0f1',
              border: '1px solid #bdc3c7',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: '600',
              color: '#2c3e50',
              transition: 'background-color 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#d5dbdb'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#ecf0f1'
            }}
          >
            <FiDownload size={16} />
            Export
          </button>
        )}
      </div>

      {/* Compliance Section */}
      <div
        style={{
          padding: '20px',
          background: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #ecf0f1',
        } as CSSProperties}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: '600', color: '#2c3e50' }}>
              Compliance Assessment
            </h3>
          </div>
          <StatusBadge status={result.compliance.status} label={result.compliance.status} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '20px' }}>
          <ComplianceGauge score={result.compliance.score} label="Compliance Score" />
        </div>

        <div
          style={{
            padding: '12px',
            background: '#f8f9fa',
            borderRadius: '4px',
            marginBottom: '16px',
            fontSize: '12px',
            color: '#7f8c8d',
          } as CSSProperties}
        >
          Risk Level: <strong>{result.compliance.riskLevel}</strong>
        </div>

        {result.compliance.violations.length > 0 && (
          <div>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '12px', fontWeight: '600', color: '#2c3e50', textTransform: 'uppercase' }}>
              Violations Found ({result.compliance.violations.length})
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {result.compliance.violations.map((violation, idx) => (
                <IssueCard
                  key={idx}
                  issue={violation}
                  severity={getRiskSeverity(violation)}
                />
              ))}
            </div>
          </div>
        )}

        {result.compliance.riskAreas.length > 0 && (
          <div style={{ marginTop: '16px' }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '12px', fontWeight: '600', color: '#2c3e50', textTransform: 'uppercase' }}>
              Risk Areas ({result.compliance.riskAreas.length})
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {result.compliance.riskAreas.map((area, idx) => (
                <IssueCard key={idx} issue={area} severity="MEDIUM" />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* KYC Section */}
      <div
        style={{
          padding: '20px',
          background: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #ecf0f1',
        } as CSSProperties}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#2c3e50' }}>
            KYC Verification
          </h3>
          <StatusBadge status={result.kyc.status} label={result.kyc.status} />
        </div>

        <div
          style={{
            padding: '12px',
            background: '#f8f9fa',
            borderRadius: '4px',
            marginBottom: '12px',
            fontSize: '12px',
            color: '#7f8c8d',
          } as CSSProperties}
        >
          Identity Verification: <strong>{result.kyc.identityVerification}</strong>
        </div>

        {result.kyc.redFlags.length > 0 && (
          <div>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '12px', fontWeight: '600', color: '#2c3e50', textTransform: 'uppercase' }}>
              Red Flags ({result.kyc.redFlags.length})
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {result.kyc.redFlags.map((flag, idx) => (
                <IssueCard key={idx} issue={flag} severity="HIGH" />
              ))}
            </div>
          </div>
        )}

        {result.kyc.details && (
          <div style={{ marginTop: '12px', padding: '12px', background: '#f8f9fa', borderRadius: '4px' }}>
            <p style={{ margin: 0, fontSize: '12px', color: '#34495e', lineHeight: '1.5' }}>
              {result.kyc.details}
            </p>
          </div>
        )}
      </div>

      {/* Routing Section */}
      <div
        style={{
          padding: '20px',
          background: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #ecf0f1',
        } as CSSProperties}
      >
        <h3 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: '600', color: '#2c3e50' }}>
          Routing Decision
        </h3>
        <RoutingCard
          team={result.routing.recommendedTeam}
          recommendation={result.routing.recommendation}
          justification={result.routing.justification}
        />
      </div>
    </div>
  )
}
