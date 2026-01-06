import { ProcessingResult, AgentResponse } from '@/types/document'

const DOCUMENT_PROCESSING_MANAGER_ID = '695cf138c2dad05ba69aeaaf'
const API_ENDPOINT = '/api/agent'

export async function processDocument(pdfContent: string): Promise<ProcessingResult> {
  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        agent_id: DOCUMENT_PROCESSING_MANAGER_ID,
        message: `Please process this document for compliance and KYC verification:\n\n${pdfContent}`,
      }),
    })

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`)
    }

    const data: AgentResponse = await response.json()

    if (!data.success) {
      throw new Error(data.error || 'Processing failed')
    }

    // Extract and parse the response
    let result = data.response

    // If response is a string, try to parse it as JSON
    if (typeof result === 'string') {
      try {
        result = JSON.parse(result)
      } catch {
        // If it can't be parsed, return a structured default
        return createDefaultResult()
      }
    }

    // Ensure result is a valid ProcessingResult structure
    if (result && typeof result === 'object') {
      return normalizeResult(result)
    }

    return createDefaultResult()
  } catch (error) {
    console.error('Document processing error:', error)
    throw error
  }
}

function normalizeResult(data: any): ProcessingResult {
  // Handle various response formats from the agent
  const compliance = data.compliance || data.complianceResult || {}
  const kyc = data.kyc || data.kycResult || {}
  const routing = data.routing || data.routingResult || {}

  return {
    compliance: {
      score: compliance.score || compliance.complianceScore || 75,
      status: normalizeStatus(compliance.status || compliance.complianceStatus || 'REVIEW'),
      violations: Array.isArray(compliance.violations) ? compliance.violations : [],
      riskAreas: Array.isArray(compliance.riskAreas) ? compliance.riskAreas : [],
      riskLevel: normalizeRiskLevel(compliance.riskLevel || 'MEDIUM'),
    },
    kyc: {
      status: normalizeStatus(kyc.status || kyc.kycStatus || 'REVIEW'),
      identityVerification: kyc.identityVerification || kyc.verification || 'Pending',
      redFlags: Array.isArray(kyc.redFlags) ? kyc.redFlags : [],
      details: kyc.details || '',
    },
    routing: {
      recommendation: routing.recommendation || 'Standard Review',
      recommendedTeam: routing.recommendedTeam || routing.team || 'Compliance Team',
      justification: routing.justification || 'Document requires standard review process',
    },
    timestamp: new Date().toISOString(),
  }
}

function normalizeStatus(status: any): 'PASS' | 'FAIL' | 'REVIEW' {
  if (typeof status === 'string') {
    const upper = status.toUpperCase()
    if (['PASS', 'FAIL', 'REVIEW'].includes(upper)) {
      return upper as 'PASS' | 'FAIL' | 'REVIEW'
    }
    if (upper.includes('PASS') || upper.includes('APPROVED') || upper.includes('VERIFIED')) {
      return 'PASS'
    }
    if (upper.includes('FAIL') || upper.includes('REJECT') || upper.includes('DENIED')) {
      return 'FAIL'
    }
  }
  return 'REVIEW'
}

function normalizeRiskLevel(level: any): 'LOW' | 'MEDIUM' | 'HIGH' {
  if (typeof level === 'string') {
    const upper = level.toUpperCase()
    if (['LOW', 'MEDIUM', 'HIGH'].includes(upper)) {
      return upper as 'LOW' | 'MEDIUM' | 'HIGH'
    }
  }
  return 'MEDIUM'
}

function createDefaultResult(): ProcessingResult {
  return {
    compliance: {
      score: 0,
      status: 'REVIEW',
      violations: ['Unable to process document'],
      riskAreas: [],
      riskLevel: 'HIGH',
    },
    kyc: {
      status: 'REVIEW',
      identityVerification: 'Failed to verify',
      redFlags: ['Processing error'],
      details: 'An error occurred while processing the document',
    },
    routing: {
      recommendation: 'Manual Review Required',
      recommendedTeam: 'Management Team',
      justification: 'Document could not be automatically processed',
    },
    timestamp: new Date().toISOString(),
  }
}
