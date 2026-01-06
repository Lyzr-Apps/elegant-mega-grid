import { CSSProperties } from 'react'
import { FiCheck } from 'react-icons/fi'

interface ProgressStepperProps {
  currentStep: 'idle' | 'compliance' | 'kyc' | 'routing' | 'complete'
}

export function ProgressStepper({ currentStep }: ProgressStepperProps) {
  const steps = [
    { id: 'compliance', label: 'Compliance Check', icon: 'C' },
    { id: 'kyc', label: 'KYC Verification', icon: 'K' },
    { id: 'routing', label: 'Document Routing', icon: 'R' },
  ]

  const getStepStatus = (stepId: string) => {
    const stepOrder = ['compliance', 'kyc', 'routing']
    const currentIndex = stepOrder.indexOf(currentStep)
    const stepIndex = stepOrder.indexOf(stepId)

    if (currentStep === 'complete') return 'completed'
    if (stepIndex < currentIndex) return 'completed'
    if (stepIndex === currentIndex && currentStep !== 'idle') return 'active'
    return 'pending'
  }

  const getStepColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#27ae60'
      case 'active':
        return '#3498db'
      default:
        return '#bdc3c7'
    }
  }

  return (
    <div style={{ padding: '24px', background: '#ffffff', borderRadius: '8px' }}>
      <h3 style={{ margin: '0 0 24px 0', fontSize: '14px', color: '#2c3e50', fontWeight: '600' }}>
        Processing Progress
      </h3>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {steps.map((step, index) => {
          const status = getStepStatus(step.id)
          const color = getStepColor(status)
          const isLast = index === steps.length - 1

          return (
            <div key={step.id} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              {/* Step circle */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: color,
                  color: '#ffffff',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  flexShrink: 0,
                  transition: 'background-color 0.3s ease',
                } as CSSProperties}
              >
                {status === 'completed' ? <FiCheck size={20} /> : step.icon}
              </div>

              {/* Step label */}
              <div
                style={{
                  marginLeft: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ fontSize: '12px', color: '#7f8c8d' }}>
                  {status === 'active' ? 'Processing...' : status === 'completed' ? 'Completed' : 'Pending'}
                </div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#2c3e50' }}>
                  {step.label}
                </div>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div
                  style={{
                    flex: 1,
                    height: '2px',
                    background: ['completed', 'active'].includes(status) ? '#27ae60' : '#bdc3c7',
                    margin: '0 16px',
                    transition: 'background-color 0.3s ease',
                  } as CSSProperties}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
