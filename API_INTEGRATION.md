# API Integration Guide - Compliance & KYC Document Router

## Agent Architecture

The application uses a hierarchical agent structure where the Document Processing Manager orchestrates three specialized agents:

### Agent IDs

```typescript
// Document Processing Manager (Main Orchestrator)
const DOCUMENT_PROCESSING_MANAGER_ID = '695cf138c2dad05ba69aeaaf'

// Sub-agents (called by manager)
const COMPLIANCE_CHECK_AGENT_ID = '695cf131457887dd859fc60d'
const KYC_VERIFICATION_AGENT_ID = '695cf131c2dad05ba69aeaae'
const ROUTING_AGENT_ID = '695cf1326363be71980efbe3'
```

## API Endpoint

**Base URL**: `/api/agent`

**Method**: POST

**Headers**:
```
Content-Type: application/json
X-API-Key: [LYZR_API_KEY from environment]
```

## Request Format

```typescript
interface AgentRequest {
  agent_id: string                    // Use DOCUMENT_PROCESSING_MANAGER_ID
  message: string                     // PDF content as text
  user_id?: string                    // Optional user identifier
  session_id?: string                 // Optional session identifier
  assets?: string[]                   // Optional file asset IDs from /api/upload
}
```

### Example Request

```bash
curl -X POST http://localhost:3333/api/agent \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": "695cf138c2dad05ba69aeaaf",
    "message": "[PDF text content here]",
    "user_id": "user-12345",
    "session_id": "session-67890"
  }'
```

## Response Format

The API returns a parsed and validated response:

```typescript
interface ApiResponse {
  success: boolean
  response: ProcessingResult | string | Record<string, any>
  raw_response?: string                // Original unparsed response
  agent_id: string
  user_id: string
  session_id: string
  timestamp: string
  _parse_succeeded: boolean            // Indicates if JSON parsing was successful
  _has_valid_data: boolean             // Indicates if response contains valid data
}
```

### Successful Response Example

```json
{
  "success": true,
  "response": {
    "compliance": {
      "score": 85,
      "status": "PASS",
      "violations": [],
      "riskAreas": ["Minor documentation issue"],
      "riskLevel": "LOW"
    },
    "kyc": {
      "status": "PASS",
      "identityVerification": "Verified",
      "redFlags": [],
      "details": "All KYC checks passed successfully"
    },
    "routing": {
      "recommendation": "Approve",
      "recommendedTeam": "Final Approval",
      "justification": "Document meets all compliance and KYC requirements"
    },
    "timestamp": "2024-01-06T12:00:00Z"
  },
  "agent_id": "695cf138c2dad05ba69aeaaf",
  "user_id": "user-1704542400000",
  "session_id": "session-1704542400000",
  "timestamp": "2024-01-06T12:00:00Z",
  "_parse_succeeded": true,
  "_has_valid_data": true
}
```

### Error Response Example

```json
{
  "success": false,
  "error": "API returned status 401",
  "details": "Unauthorized - Invalid or missing API key",
  "timestamp": "2024-01-06T12:00:00Z"
}
```

## Response Parsing Strategy

The API endpoint implements a bulletproof multi-strategy JSON parsing system:

### Strategy 1: Preprocessing
- Remove literal `\n`, `\r`, `\t` escape sequences
- Remove markdown code blocks (```json, ```, etc.)
- Trim whitespace

### Strategy 2: Direct Parse
- Fast `JSON.parse()` on cleaned content
- Suitable for well-formed JSON

### Strategy 3: Advanced Parse
- Uses `parseLLMJson()` utility with automatic fixes for:
  - Trailing commas
  - Unquoted keys
  - Single quotes to double quotes
  - Python literals (True/False/None)
  - Comments (single-line and multi-line)
  - BOM characters

### Strategy 4: JSON Extraction
- Finds and parses JSON anywhere in the string
- Useful for mixed text responses

### Strategy 5: Last Resort
- Applies `parseLLMJson()` with all fixes enabled
- Handles severely malformed JSON

## Response Normalization

The client (`src/lib/api.ts`) normalizes responses to ensure consistency:

```typescript
function normalizeResult(data: any): ProcessingResult {
  // Handles multiple response formats:
  // - data.compliance || data.complianceResult
  // - data.kyc || data.kycResult
  // - data.routing || data.routingResult

  // Normalizes status values:
  // - 'PASS', 'APPROVED', 'VERIFIED' → 'PASS'
  // - 'FAIL', 'REJECT', 'DENIED' → 'FAIL'
  // - Everything else → 'REVIEW'

  // Normalizes risk levels:
  // - 'LOW', 'MEDIUM', 'HIGH' → validated
  // - Default to 'MEDIUM' if invalid
}
```

## Processing Flow

1. **Client Request** (app/page.tsx)
   ```
   User clicks "Process Document"
   ↓
   FileReader reads PDF as text
   ↓
   Calls processDocument(pdfContent)
   ```

2. **API Call** (src/lib/api.ts)
   ```
   POST /api/agent with manager ID
   ↓
   Message: "[PDF content text]"
   ↓
   API parses response through 5 strategies
   ↓
   Returns ProcessingResult
   ```

3. **Agent Processing** (Lyzr backend)
   ```
   Document Processing Manager receives request
   ↓
   Calls Compliance Check Agent
   ↓
   Calls KYC Verification Agent
   ↓
   Calls Routing Agent
   ↓
   Aggregates results
   ↓
   Returns comprehensive report
   ```

4. **Result Display** (app/page.tsx)
   ```
   Results saved to state
   ↓
   Document saved to history (localStorage)
   ↓
   ResultsPanel component displays findings
   ↓
   User can export or view history
   ```

## Error Handling

### Common Error Scenarios

| Scenario | Error Message | Solution |
|----------|---------------|----------|
| Missing API Key | LYZR_API_KEY not configured | Set LYZR_API_KEY in .env.local |
| Invalid Agent ID | Invalid agent ID format | Verify agent IDs are correct |
| Network Error | Failed to fetch | Check network connection |
| Invalid JSON | All parsing strategies failed | Check agent response format |
| File Size | File size must not exceed 10MB | Use smaller PDF file |
| Invalid File Type | Please upload a PDF file only | Select a PDF file |

### Retry Logic

The client does NOT automatically retry failed requests. For production:

```typescript
// Add retry logic to processDocument():
async function processDocumentWithRetry(
  pdfContent: string,
  maxRetries = 3
): Promise<ProcessingResult> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await processDocument(pdfContent)
    } catch (error) {
      if (attempt === maxRetries) throw error
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt))
    }
  }
}
```

## Agent Responsibilities

### Document Processing Manager (695cf138c2dad05ba69aeaaf)
**Responsibilities**:
- Receives PDF content
- Orchestrates sub-agent calls
- Aggregates partial results
- Returns comprehensive ProcessingResult

**Input**: PDF text content
**Output**: Complete processing report with compliance, KYC, and routing decisions

### Compliance Check Agent (695cf131457887dd859fc60d)
**Responsibilities**:
- Analyzes compliance requirements
- Identifies violations
- Calculates compliance score (0-100)
- Determines risk level
- Lists risk areas

**Input**: Document content, compliance requirements
**Output**: ComplianceResult object

### KYC Verification Agent (695cf131c2dad05ba69aeaae)
**Responsibilities**:
- Verifies identity information
- Checks against watchlists
- Identifies red flags
- Determines KYC status (PASS/FAIL/REVIEW)

**Input**: Document content, identity information
**Output**: KYCResult object

### Routing Agent (695cf1326363be71980efbe3)
**Responsibilities**:
- Determines appropriate team for document
- Recommends action (approve, review, escalate)
- Provides justification

**Input**: Compliance and KYC results
**Output**: RoutingResult object

## Data Validation

### Input Validation (Client)
```typescript
// File validation
if (file.type !== 'application/pdf') {
  throw new Error('Only PDF files are accepted')
}

if (file.size > 10 * 1024 * 1024) {
  throw new Error('File size must not exceed 10MB')
}
```

### Output Validation (Client)
```typescript
// Response validation
if (!data.success) {
  throw new Error(data.error || 'Processing failed')
}

// Structure validation
const compliance = data.response?.compliance || {}
if (!compliance.score) {
  console.warn('Missing compliance score')
}
```

## Performance Considerations

### Request Size
- PDF as plain text: ~100KB-1MB (typical)
- Max recommended: 10MB file → ~50-100MB text

### Response Time
- Stage 1 (Compliance): ~1-2 seconds
- Stage 2 (KYC): ~1-2 seconds
- Stage 3 (Routing): ~1-2 seconds
- **Total**: ~3-6 seconds

### Optimization Tips
1. Process documents asynchronously (already implemented)
2. Show progress indicators (ProgressStepper)
3. Cache results in localStorage
4. Limit concurrent requests to 1 per user
5. Implement request timeout (current: no timeout set)

## Adding Request Timeout

```typescript
// In src/lib/api.ts
const controller = new AbortController()
const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 seconds

try {
  const response = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: controller.signal,
  })
  // ... handle response
} finally {
  clearTimeout(timeoutId)
}
```

## Monitoring & Logging

### Log Important Events

```typescript
// In src/lib/api.ts
console.log('[API] Request to agent:', DOCUMENT_PROCESSING_MANAGER_ID)
console.log('[API] PDF content length:', pdfContent.length)
console.log('[API] Response received:', data.success)
console.log('[API] Parsing succeeded:', data._parse_succeeded)
console.log('[API] Result:', result)
```

### Monitor in Production

```typescript
// Example: Send to analytics service
if (!data._parse_succeeded) {
  analytics.track('api_parsing_failed', {
    agent_id: DOCUMENT_PROCESSING_MANAGER_ID,
    raw_response: data.raw_response?.substring(0, 100),
  })
}
```

## API Documentation References

- **Lyzr Platform**: https://lyzr.ai/
- **API Docs**: https://studio.lyzr.ai/docs/
- **Agent Creation**: https://studio.lyzr.ai/agents

## Troubleshooting

### Agent Not Responding
1. Verify agent IDs in the application
2. Check agent status in Lyzr Studio
3. Verify LYZR_API_KEY is correct
4. Check network connection

### Parsing Failures
1. Check raw_response in browser console
2. Verify response format matches expected structure
3. Check for special characters in document content
4. Enable debug logging in api.ts

### Inconsistent Results
1. Verify agent configuration hasn't changed
2. Check if agents share consistent definitions
3. Monitor agent version updates
4. Compare with previous successful runs

## Rate Limiting

The Lyzr API may have rate limits. Implement backoff:

```typescript
const MAX_RETRIES = 3
const INITIAL_BACKOFF = 1000 // 1 second

async function fetchWithBackoff(url, options, retries = 0) {
  try {
    return await fetch(url, options)
  } catch (error) {
    if (retries < MAX_RETRIES && error.status === 429) {
      const delay = INITIAL_BACKOFF * Math.pow(2, retries)
      await new Promise(resolve => setTimeout(resolve, delay))
      return fetchWithBackoff(url, options, retries + 1)
    }
    throw error
  }
}
```

## Security Considerations

- **API Key**: Stored server-side only in environment variable
- **Request Validation**: All inputs validated before API call
- **Response Validation**: All responses parsed with error handling
- **No Credentials**: No hardcoded secrets in code
- **HTTPS Only**: Use HTTPS in production
- **User Privacy**: Document content not logged in client

## Future Enhancements

1. **Batch Processing**: Queue multiple documents
2. **Webhook Notifications**: Async result callbacks
3. **Custom Agents**: Allow client to specify custom agents
4. **Real-time Streaming**: Stream results as they're generated
5. **Caching**: Cache similar documents to reduce API calls
