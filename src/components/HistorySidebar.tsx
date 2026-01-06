'use client'

import { useState, CSSProperties } from 'react'
import { FiChevronLeft, FiChevronRight, FiSearch } from 'react-icons/fi'
import { DocumentHistory } from '@/types/document'
import { StatusBadge } from './StatusBadge'

interface HistorySidebarProps {
  documents: DocumentHistory[]
  onSelectDocument: (doc: DocumentHistory) => void
  isOpen: boolean
  onToggle: () => void
}

export function HistorySidebar({
  documents,
  onSelectDocument,
  isOpen,
  onToggle,
}: HistorySidebarProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredDocs = documents.filter((doc) =>
    doc.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.routingDestination.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        style={{
          position: 'fixed',
          right: isOpen ? '320px' : '0',
          top: '80px',
          zIndex: 40,
          padding: '8px 12px',
          background: '#3498db',
          color: '#ffffff',
          border: 'none',
          borderRadius: '4px 0 0 4px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          transition: 'all 0.3s ease',
        } as CSSProperties}
        title={isOpen ? 'Close sidebar' : 'Open sidebar'}
      >
        {isOpen ? <FiChevronRight size={18} /> : <FiChevronLeft size={18} />}
      </button>

      {/* Sidebar */}
      <div
        style={{
          position: 'fixed',
          right: 0,
          top: 0,
          height: '100vh',
          width: '320px',
          background: '#ffffff',
          borderLeft: '1px solid #ecf0f1',
          zIndex: 30,
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          display: 'flex',
          flexDirection: 'column',
          paddingTop: '60px',
        } as CSSProperties}
      >
        {/* Header */}
        <div style={{ padding: '16px', borderBottom: '1px solid #ecf0f1' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '600', color: '#2c3e50' }}>
            Document History
          </h3>
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <FiSearch
              size={16}
              color="#95a5a6"
              style={{
                position: 'absolute',
                left: '8px',
              }}
            />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 8px 8px 32px',
                border: '1px solid #ecf0f1',
                borderRadius: '4px',
                fontSize: '12px',
                color: '#2c3e50',
              }}
            />
          </div>
        </div>

        {/* Documents List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '8px',
          } as CSSProperties}
        >
          {filteredDocs.length === 0 ? (
            <div
              style={{
                padding: '24px 16px',
                textAlign: 'center',
                color: '#7f8c8d',
                fontSize: '12px',
              }}
            >
              {searchQuery ? 'No documents match your search' : 'No documents yet'}
            </div>
          ) : (
            filteredDocs.map((doc) => (
              <button
                key={doc.id}
                onClick={() => onSelectDocument(doc)}
                style={{
                  width: '100%',
                  padding: '12px',
                  margin: '4px 0',
                  background: '#f8f9fa',
                  border: '1px solid #ecf0f1',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#ecf0f1'
                  e.currentTarget.style.borderColor = '#3498db'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#f8f9fa'
                  e.currentTarget.style.borderColor = '#ecf0f1'
                }}
              >
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#2c3e50',
                    marginBottom: '6px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {doc.fileName}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#7f8c8d',
                    marginBottom: '8px',
                  }}
                >
                  {doc.dateProcessed.toLocaleDateString()} {doc.dateProcessed.toLocaleTimeString()}
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: '6px',
                    flexWrap: 'wrap',
                  }}
                >
                  <StatusBadge status={doc.complianceStatus} label="Compliance" />
                  <StatusBadge status={doc.kycStatus} label="KYC" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.3)',
            zIndex: 20,
          }}
          onClick={onToggle}
        />
      )}
    </>
  )
}
