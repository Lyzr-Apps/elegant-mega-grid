export interface DocumentHistory {
  id: string
  fileName: string
  dateProcessed: Date
  complianceScore: number
  complianceStatus: 'PASS' | 'FAIL' | 'REVIEW'
  kycStatus: 'PASS' | 'FAIL' | 'REVIEW'
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
  routingDestination: string
  fileContent?: string
}

export interface ComplianceResult {
  score: number
  status: 'PASS' | 'FAIL' | 'REVIEW'
  violations: string[]
  riskAreas: string[]
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
}

export interface KYCResult {
  status: 'PASS' | 'FAIL' | 'REVIEW'
  identityVerification: string
  redFlags: string[]
  details?: string
}

export interface RoutingResult {
  recommendation: string
  recommendedTeam: string
  justification: string
}

export interface ProcessingResult {
  compliance: ComplianceResult
  kyc: KYCResult
  routing: RoutingResult
  timestamp: string
}

export interface AgentResponse {
  success: boolean
  response: ProcessingResult | string | Record<string, any>
  raw_response?: string
  error?: string
}
