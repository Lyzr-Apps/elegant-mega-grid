# Quick Start Guide - Compliance & KYC Document Router

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
# Navigate to http://localhost:3333
```

## Using the Application

### 1. Upload a Document

Click or drag a PDF file into the upload zone:
- Supported format: PDF only
- Maximum file size: 10MB
- The file preview will show name and size

### 2. Process the Document

Click the "Process Document" button:
- Watch the progress stepper show stages: Compliance → KYC → Routing
- Each stage takes approximately 1.5 seconds
- Results appear in the right column when processing completes

### 3. View Results

The Results Panel displays:
- **Compliance Assessment**:
  - Circular gauge showing score (0-100)
  - Status badge (PASS/FAIL/REVIEW)
  - Risk level indicator
  - List of violations (if any)
  - Risk areas (if any)

- **KYC Verification**:
  - Status badge (PASS/FAIL/REVIEW)
  - Identity verification result
  - List of red flags (if any)
  - Additional details

- **Routing Decision**:
  - Recommended team assignment
  - Routing recommendation
  - Justification for routing

### 4. Export Report

Click the "Export" button to download a text report containing:
- Processing timestamp
- Document name
- All compliance results
- All KYC results
- Routing decision

### 5. Access History

Click the chevron button on the right side to open the History Sidebar:
- See all previously processed documents
- Search by document name or routing destination
- Click any document to reload it
- View status badges for each document

## Component Usage Examples

### Adding a New Component

```typescript
// src/components/MyComponent.tsx
import { CSSProperties } from 'react'

interface MyComponentProps {
  title: string
  value: string | number
}

export function MyComponent({ title, value }: MyComponentProps) {
  return (
    <div style={{ padding: '16px', background: '#ffffff' } as CSSProperties}>
      <h3>{title}</h3>
      <p>{value}</p>
    </div>
  )
}
```

### Using StatusBadge

```typescript
import { StatusBadge } from '@/components/StatusBadge'

// In your component
<StatusBadge status="PASS" label="Approved" />
<StatusBadge status="FAIL" label="Rejected" />
<StatusBadge status="REVIEW" label="Pending Review" />
```

### Using ComplianceGauge

```typescript
import { ComplianceGauge } from '@/components/ComplianceGauge'

// In your component
<ComplianceGauge score={85} label="Overall Compliance" />
```

### Calling the API

```typescript
import { processDocument } from '@/lib/api'

async function processMyDocument(pdfContent: string) {
  try {
    const result = await processDocument(pdfContent)
    console.log('Compliance score:', result.compliance.score)
    console.log('KYC status:', result.kyc.status)
    console.log('Routing team:', result.routing.recommendedTeam)
  } catch (error) {
    console.error('Processing failed:', error)
  }
}
```

### Managing History

```typescript
import { getHistory, saveDocument, searchDocuments, clearHistory } from '@/lib/storage'
import { ProcessingResult } from '@/types/document'

// Get all historical documents
const history = getHistory()

// Save new processed document
const result: ProcessingResult = { /* ... */ }
const savedDoc = saveDocument('filename.pdf', 'file content', result)

// Search history
const filtered = searchDocuments('compliance')

// Clear all history
clearHistory()
```

## Color Reference

Use these colors in custom components:

```typescript
// Primary colors
const colors = {
  dark: '#2c3e50',        // Dark blue-gray
  medium: '#34495e',      // Medium blue-gray
  light: '#ecf0f1',       // Very light gray
  background: '#f5f7fa',  // Page background
  accent: '#3498db',      // Blue (primary accent)

  // Status colors
  success: '#27ae60',     // Green (PASS)
  warning: '#f39c12',     // Amber (REVIEW)
  danger: '#e74c3c',      // Red (FAIL)

  // Neutral
  gray: '#7f8c8d',        // Medium gray (text)
  lightGray: '#95a5a6',   // Light gray
  border: '#bdc3c7',      // Border gray
}
```

## Styling Patterns

### Card Container

```typescript
<div style={{
  padding: '20px',
  background: '#ffffff',
  borderRadius: '8px',
  border: '1px solid #ecf0f1',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
} as CSSProperties}>
  {/* Content */}
</div>
```

### Button

```typescript
<button style={{
  padding: '12px 24px',
  background: '#3498db',
  color: '#ffffff',
  border: 'none',
  borderRadius: '6px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'background-color 0.3s ease',
}}
onMouseEnter={(e) => e.currentTarget.style.background = '#2980b9'}
onMouseLeave={(e) => e.currentTarget.style.background = '#3498db'}
>
  Click me
</button>
```

### Status Badge

```typescript
<span style={{
  display: 'inline-flex',
  alignItems: 'center',
  padding: '6px 12px',
  backgroundColor: '#d4edda',  // Green background
  color: '#155724',             // Dark green text
  border: '1px solid #c3e6cb',  // Light green border
  borderRadius: '4px',
  fontSize: '12px',
  fontWeight: '600',
}}>
  PASS
</span>
```

## Environment Variables

Create `.env.local` in the project root:

```
LYZR_API_KEY=your_actual_api_key_here
```

## Troubleshooting

### Document not processing?
- Ensure the file is a valid PDF
- Check that LYZR_API_KEY is set in .env.local
- Check browser console for error messages

### History not showing?
- Clear browser localStorage and reload
- Check developer tools → Application → LocalStorage

### Sidebar won't open?
- Click the chevron button (< or >) on the right side
- Check if sidebar toggle button is visible

### Styling issues?
- Ensure global CSS is loaded (check app/globals.css)
- Verify Tailwind CSS is properly configured
- Check browser DevTools for inline style conflicts

## File Processing Limits

- **File Type**: PDF only
- **File Size**: 10MB maximum
- **Processing Time**: ~5 seconds (3 stages × 1.5 seconds each)
- **History Limit**: Last 50 documents

## API Response Format

The agent returns results in this structure:

```json
{
  "success": true,
  "response": {
    "compliance": {
      "score": 85,
      "status": "PASS",
      "violations": [],
      "riskAreas": ["Area 1"],
      "riskLevel": "LOW"
    },
    "kyc": {
      "status": "PASS",
      "identityVerification": "Verified",
      "redFlags": [],
      "details": "All checks passed"
    },
    "routing": {
      "recommendation": "Approve",
      "recommendedTeam": "Finance",
      "justification": "Meets all requirements"
    },
    "timestamp": "2024-01-06T12:00:00Z"
  }
}
```

## Sample Data

The application comes with 4 pre-loaded sample documents:

1. **KYC_Form_John_Doe.pdf** - 92% compliant, all PASS
2. **Compliance_Check_ABC_Corp.pdf** - 65% compliant, needs REVIEW
3. **Identity_Verification_Jane_Smith.pdf** - 45% compliant, FAIL
4. **Enhanced_Due_Diligence_Report.pdf** - 88% compliant, all PASS

These are visible in the History Sidebar on first load.

## Performance Tips

- Use Chrome DevTools Performance tab to profile slow rendering
- Keep component re-renders minimal with proper dependency tracking
- Use React.memo() for expensive components if needed
- Lazy-load large result panels below the fold

## Testing

To test the application:

1. Upload a PDF and process it
2. View results in the right panel
3. Export the report
4. Open the History sidebar and search
5. Click on a history item to reload it
6. Verify colors and layout match design spec

## Debug Mode

To enable debug logging:

```typescript
// In src/lib/api.ts, uncomment console.logs
// Results will show in browser DevTools Console
```

Check the following:
- API request payload
- Agent response before parsing
- Parsed result structure
- Storage operations

## Support

For issues with:
- **Agent API**: Check LYZR_API_KEY and agent IDs
- **Components**: Review component props and state management
- **Styling**: Use browser DevTools to inspect computed styles
- **Storage**: Check localStorage in DevTools > Application tab
