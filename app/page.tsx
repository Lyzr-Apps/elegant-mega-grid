/**
 * MAIN PAGE - Build your UI here!
 *
 * FILE STRUCTURE (DO NOT CHANGE):
 * - app/page.tsx       ← YOU ARE HERE - main page
 * - app/layout.tsx     ← root layout (pre-configured)
 * - app/error.tsx      ← error boundary (pre-configured)
 * - app/not-found.tsx  ← 404 page (pre-configured)
 * - app/loading.tsx    ← loading state (pre-configured)
 * - app/api/           ← API routes
 * - src/components/ui/ ← shadcn/ui components
 * - src/lib/utils.ts   ← cn() helper
 *
 * ⚠️ NEVER create src/app/ - files go in app/ directly!
 * ⚠️ NEVER create error.tsx, not-found.tsx - use the ones here!
 * ⚠️ NEVER import from 'next/document' - App Router doesn't use it!
 */

'use client'

import { useState, useEffect, useRef } from 'react'
import { CSSProperties } from 'react'
import { UploadZone } from '@/components/UploadZone'
import { ProcessButton } from '@/components/ProcessButton'
import { ProgressStepper } from '@/components/ProgressStepper'
import { ResultsPanel } from '@/components/ResultsPanel'
import { HistorySidebar } from '@/components/HistorySidebar'
import { processDocument } from '@/lib/api'
import { getHistory, saveDocument, searchDocuments } from '@/lib/storage'
import { DocumentHistory, ProcessingResult } from '@/types/document'

type ProcessingStage = 'idle' | 'compliance' | 'kyc' | 'routing' | 'complete'

export default function HomePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStage, setProcessingStage] = useState<ProcessingStage>('idle')
  const [results, setResults] = useState<ProcessingResult | null>(null)
  const [history, setHistory] = useState<DocumentHistory[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const stageTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Load history on mount
  useEffect(() => {
    const savedHistory = getHistory()
    setHistory(savedHistory)
  }, [])

  // Simulate stage progression
  const simulateStageProgression = () => {
    const stages: ProcessingStage[] = ['compliance', 'kyc', 'routing', 'complete']
    let currentStageIndex = 0

    const progressToNextStage = () => {
      if (currentStageIndex < stages.length) {
        setProcessingStage(stages[currentStageIndex])
        currentStageIndex++

        if (currentStageIndex < stages.length) {
          stageTimerRef.current = setTimeout(progressToNextStage, 1500)
        }
      }
    }

    progressToNextStage()
  }

  const handleFileSelect = (file: File, content: string) => {
    setSelectedFile(file)
    setError(null)
    setResults(null)
  }

  const handleProcess = async () => {
    if (!selectedFile) {
      setError('Please select a PDF file first')
      return
    }

    setIsProcessing(true)
    setError(null)
    setResults(null)
    setProcessingStage('compliance')

    try {
      // Start stage simulation
      simulateStageProgression()

      // Read file content
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const content = e.target?.result as string

          // Call the API
          const result = await processDocument(content)
          setResults(result)

          // Save to history
          const docHistory = saveDocument(selectedFile.name, content, result)
          setHistory([docHistory, ...history])

          setProcessingStage('complete')

          // Clear stage timer
          if (stageTimerRef.current) {
            clearTimeout(stageTimerRef.current)
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Processing failed')
          setProcessingStage('idle')
        } finally {
          setIsProcessing(false)
        }
      }

      reader.readAsText(selectedFile)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setIsProcessing(false)
      setProcessingStage('idle')
      if (stageTimerRef.current) {
        clearTimeout(stageTimerRef.current)
      }
    }
  }

  const handleExport = () => {
    if (!results) return

    const reportContent = `
COMPLIANCE & KYC PROCESSING REPORT
Generated: ${new Date().toLocaleString()}
Document: ${selectedFile?.name || 'Unknown'}

COMPLIANCE ASSESSMENT
Status: ${results.compliance.status}
Score: ${results.compliance.score}/100
Risk Level: ${results.compliance.riskLevel}

Violations:
${results.compliance.violations.map((v) => `- ${v}`).join('\n')}

Risk Areas:
${results.compliance.riskAreas.map((r) => `- ${r}`).join('\n')}

KYC VERIFICATION
Status: ${results.kyc.status}
Identity Verification: ${results.kyc.identityVerification}

Red Flags:
${results.kyc.redFlags.map((f) => `- ${f}`).join('\n')}

ROUTING DECISION
Recommendation: ${results.routing.recommendation}
Team: ${results.routing.recommendedTeam}
Justification: ${results.routing.justification}
    `.trim()

    const blob = new Blob([reportContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report_${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleSelectFromHistory = (doc: DocumentHistory) => {
    if (doc.fileContent) {
      const file = new File([doc.fileContent], doc.fileName, { type: 'application/pdf' })
      setSelectedFile(file)
    }
    setSidebarOpen(false)
  }

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: '#f5f7fa',
      } as CSSProperties}
    >
      {/* Main Content */}
      <div style={{ flex: 1, paddingRight: sidebarOpen ? '320px' : '0', transition: 'padding-right 0.3s ease' }}>
        {/* Header */}
        <header
          style={{
            background: '#2c3e50',
            color: '#ffffff',
            padding: '20px 24px',
            borderBottom: '1px solid #34495e',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          } as CSSProperties}
        >
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <h1 style={{ margin: '0 0 4px 0', fontSize: '24px', fontWeight: '700' }}>
              Compliance & KYC Document Router
            </h1>
            <p style={{ margin: 0, fontSize: '13px', opacity: 0.8 }}>
              Upload documents for automated compliance and KYC verification
            </p>
          </div>
        </header>

        {/* Main Content Area */}
        <main style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Left Column: Upload & Progress */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' } as CSSProperties}>
              <div style={{ background: '#ffffff', borderRadius: '8px', padding: '20px' }}>
                <h2 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600', color: '#2c3e50' }}>
                  Upload Document
                </h2>
                <UploadZone
                  onFileSelect={handleFileSelect}
                  isProcessing={isProcessing}
                />
                <ProcessButton
                  onClick={handleProcess}
                  isProcessing={isProcessing}
                  disabled={!selectedFile}
                />
              </div>

              <ProgressStepper currentStep={processingStage} />

              {error && (
                <div
                  style={{
                    padding: '12px 16px',
                    background: '#f8d7da',
                    border: '1px solid #f5c6cb',
                    borderRadius: '4px',
                    color: '#721c24',
                    fontSize: '13px',
                  }}
                >
                  {error}
                </div>
              )}
            </div>

            {/* Right Column: Results */}
            <div>
              {results && selectedFile ? (
                <ResultsPanel
                  result={results}
                  fileName={selectedFile.name}
                  onExport={handleExport}
                />
              ) : (
                <div
                  style={{
                    padding: '40px 24px',
                    background: '#ffffff',
                    borderRadius: '8px',
                    textAlign: 'center',
                    color: '#7f8c8d',
                  }}
                >
                  <p style={{ margin: 0, fontSize: '14px' }}>
                    {isProcessing
                      ? 'Processing document...'
                      : 'Upload and process a document to view results'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* History Sidebar */}
      <HistorySidebar
        documents={history}
        onSelectDocument={handleSelectFromHistory}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
    </div>
  )
}
