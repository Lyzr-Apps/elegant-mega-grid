import { CSSProperties } from 'react'
import { FiPlay, FiLoader } from 'react-icons/fi'

interface ProcessButtonProps {
  onClick: () => void
  isProcessing: boolean
  disabled?: boolean
}

export function ProcessButton({ onClick, isProcessing, disabled = false }: ProcessButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={isProcessing || disabled}
      style={{
        width: '100%',
        padding: '12px 24px',
        background: isProcessing || disabled ? '#95a5a6' : '#3498db',
        color: '#ffffff',
        border: 'none',
        borderRadius: '6px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: isProcessing || disabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        transition: 'background-color 0.3s ease',
        marginTop: '12px',
      } as CSSProperties}
      onMouseEnter={(e) => {
        if (!isProcessing && !disabled) {
          e.currentTarget.style.background = '#2980b9'
        }
      }}
      onMouseLeave={(e) => {
        if (!isProcessing && !disabled) {
          e.currentTarget.style.background = '#3498db'
        }
      }}
    >
      {isProcessing ? (
        <>
          <FiLoader size={18} style={{ animation: 'spin 1s linear infinite' }} />
          Processing...
        </>
      ) : (
        <>
          <FiPlay size={18} />
          Process Document
        </>
      )}
    </button>
  )
}
