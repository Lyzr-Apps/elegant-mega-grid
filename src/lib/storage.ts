import { DocumentHistory, ProcessingResult } from '@/types/document'

const STORAGE_KEY = 'compliance_kyc_history'

// Sample data for initial history
const SAMPLE_DOCUMENTS: DocumentHistory[] = [
  {
    id: '1',
    fileName: 'KYC_Form_John_Doe.pdf',
    dateProcessed: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    complianceScore: 92,
    complianceStatus: 'PASS',
    kycStatus: 'PASS',
    riskLevel: 'LOW',
    routingDestination: 'Standard Processing',
  },
  {
    id: '2',
    fileName: 'Compliance_Check_ABC_Corp.pdf',
    dateProcessed: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    complianceScore: 65,
    complianceStatus: 'REVIEW',
    kycStatus: 'REVIEW',
    riskLevel: 'MEDIUM',
    routingDestination: 'Manual Review Queue',
  },
  {
    id: '3',
    fileName: 'Identity_Verification_Jane_Smith.pdf',
    dateProcessed: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    complianceScore: 45,
    complianceStatus: 'FAIL',
    kycStatus: 'FAIL',
    riskLevel: 'HIGH',
    routingDestination: 'Escalation Team',
  },
  {
    id: '4',
    fileName: 'Enhanced_Due_Diligence_Report.pdf',
    dateProcessed: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    complianceScore: 88,
    complianceStatus: 'PASS',
    kycStatus: 'PASS',
    riskLevel: 'LOW',
    routingDestination: 'Final Approval',
  },
]

export function getHistory(): DocumentHistory[] {
  if (typeof window === 'undefined') {
    return SAMPLE_DOCUMENTS
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      return parsed.map((doc: any) => ({
        ...doc,
        dateProcessed: new Date(doc.dateProcessed),
      }))
    }
  } catch (error) {
    console.error('Error reading history:', error)
  }

  return SAMPLE_DOCUMENTS
}

export function saveDocument(
  fileName: string,
  fileContent: string,
  result: ProcessingResult
): DocumentHistory {
  const document: DocumentHistory = {
    id: Date.now().toString(),
    fileName,
    dateProcessed: new Date(),
    complianceScore: result.compliance.score,
    complianceStatus: result.compliance.status,
    kycStatus: result.kyc.status,
    riskLevel: result.compliance.riskLevel,
    routingDestination: result.routing.recommendedTeam,
    fileContent,
  }

  if (typeof window !== 'undefined') {
    try {
      const history = getHistory()
      history.unshift(document)
      // Keep only last 50 documents
      const limited = history.slice(0, 50)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(limited))
    } catch (error) {
      console.error('Error saving document:', error)
    }
  }

  return document
}

export function searchDocuments(query: string): DocumentHistory[] {
  const history = getHistory()
  const lowerQuery = query.toLowerCase()

  return history.filter(
    (doc) =>
      doc.fileName.toLowerCase().includes(lowerQuery) ||
      doc.routingDestination.toLowerCase().includes(lowerQuery)
  )
}

export function clearHistory(): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.error('Error clearing history:', error)
    }
  }
}
