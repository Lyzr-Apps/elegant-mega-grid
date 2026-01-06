# Compliance & KYC Document Router - Complete Application

## Project Overview

A production-ready Next.js application for automated compliance and KYC (Know Your Customer) verification of uploaded documents. The system processes PDF documents through a Document Processing Manager agent that orchestrates three sub-agents:
- Compliance Check Agent
- KYC Verification Agent
- Routing Agent

## Features

### Core Functionality
- **PDF Upload**: Drag-and-drop interface with file validation (PDF only, 10MB max)
- **Real-time Processing**: Visual progress stepper showing compliance → KYC → routing stages
- **Comprehensive Results**: Display compliance scores (0-100), KYC status, flagged issues, and routing decisions
- **Document History**: Searchable sidebar with previously processed documents
- **Export Reports**: Download processing results as text reports
- **Error Handling**: Graceful error messages and input validation

### UI Components
- Professional blue-gray color scheme (#2c3e50, #34495e, #ecf0f1)
- Color-coded status indicators: Green (pass), Amber (review), Red (fail)
- Circular compliance gauge visualization
- Risk level indicators and severity badges
- Responsive grid layout (2-column main content + collapsible sidebar)

## Architecture

### File Structure

```
/app/project/
├── app/
│   ├── page.tsx                 # Main dashboard page
│   ├── layout.tsx               # Root layout (updated metadata)
│   ├── globals.css              # Global styles & animations
│   ├── api/
│   │   ├── agent/route.ts       # Agent API proxy (pre-existing)
│   │   └── upload/route.ts      # File upload endpoint (pre-existing)
│   └── ...
├── src/
│   ├── components/
│   │   ├── UploadZone.tsx           # Drag-drop PDF upload with preview
│   │   ├── ProcessButton.tsx        # Triggers document processing
│   │   ├── ProgressStepper.tsx      # 3-stage progress indicator
│   │   ├── ResultsPanel.tsx         # Main results display
│   │   ├── HistorySidebar.tsx       # Collapsible document history
│   │   ├── ComplianceGauge.tsx      # Circular gauge visualization
│   │   ├── StatusBadge.tsx          # Reusable status badge component
│   │   ├── IssueCard.tsx            # Flagged issues display
│   │   ├── RoutingCard.tsx          # Routing recommendation card
│   │   └── ui/                      # shadcn/ui components
│   ├── lib/
│   │   ├── api.ts                   # Agent API integration
│   │   ├── storage.ts               # LocalStorage management & sample data
│   │   └── utils.ts                 # Utility functions
│   ├── types/
│   │   └── document.ts              # TypeScript interfaces
│   └── hooks/
│       └── ...
└── package.json
```

## Component Details

### UploadZone.tsx
Drag-and-drop PDF upload component with:
- File type validation (PDF only)
- File size validation (10MB limit)
- File preview showing name and size
- Clear/remove button when file selected

### ProcessButton.tsx
Button component that:
- Triggers document processing via API
- Shows loading state during processing
- Disabled when no file selected or already processing
- Displays spinner icon during processing

### ProgressStepper.tsx
Visual progress indicator showing:
- Compliance Check (stage 1)
- KYC Verification (stage 2)
- Document Routing (stage 3)
- Animated transitions between stages
- Checkmarks for completed stages

### ResultsPanel.tsx
Comprehensive results display with:
- File name and timestamp
- Compliance score gauge (0-100)
- Compliance status badge
- Risk level indicator
- List of violations and risk areas
- KYC verification status and red flags
- Routing recommendation and team assignment
- Export button for report download

### HistorySidebar.tsx
Collapsible right sidebar featuring:
- Search functionality for documents
- Sorted list of processed documents
- Status badges for each document
- Click to load and view previous results
- Responsive toggle button
- Backdrop overlay when open

### ComplianceGauge.tsx
SVG circular gauge showing:
- Compliance score (0-100)
- Color-coded score (green 80+, amber 60+, red <60)
- Animated stroke transitions
- Professional styling

### StatusBadge.tsx
Reusable badge component with:
- Status types: PASS (green), FAIL (red), REVIEW (amber)
- Customizable label text
- Consistent styling across the app

### IssueCard.tsx
Issue display card featuring:
- Icon and issue description
- Severity level indicator (LOW, MEDIUM, HIGH)
- Color-coded left border
- Alert icon

### RoutingCard.tsx
Routing recommendation display with:
- Team assignment
- Recommendation title
- Detailed justification
- Send icon

## Type Definitions (`src/types/document.ts`)

```typescript
interface DocumentHistory {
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

interface ComplianceResult {
  score: number
  status: 'PASS' | 'FAIL' | 'REVIEW'
  violations: string[]
  riskAreas: string[]
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
}

interface KYCResult {
  status: 'PASS' | 'FAIL' | 'REVIEW'
  identityVerification: string
  redFlags: string[]
  details?: string
}

interface RoutingResult {
  recommendation: string
  recommendedTeam: string
  justification: string
}

interface ProcessingResult {
  compliance: ComplianceResult
  kyc: KYCResult
  routing: RoutingResult
  timestamp: string
}
```

## API Integration

### Agent API (`src/lib/api.ts`)

**Function**: `processDocument(pdfContent: string): Promise<ProcessingResult>`

Makes POST request to `/api/agent` with:
- `agent_id`: Document Processing Manager (695cf138c2dad05ba69aeaaf)
- `message`: PDF content for processing

The Document Processing Manager orchestrates:
1. **Compliance Check Agent** (695cf131457887dd859fc60d)
2. **KYC Verification Agent** (695cf131c2dad05ba69aeaae)
3. **Routing Agent** (695cf1326363be71980efbe3)

Response parsing handles multiple formats:
- Direct JSON responses
- String-wrapped JSON
- Markdown code blocks
- Python literals (True/False/None)
- Trailing commas and unquoted keys

### Sample Response Structure

```json
{
  "compliance": {
    "score": 85,
    "status": "PASS",
    "violations": [],
    "riskAreas": ["Minor documentation missing"],
    "riskLevel": "LOW"
  },
  "kyc": {
    "status": "PASS",
    "identityVerification": "Verified",
    "redFlags": [],
    "details": "Document passed all KYC checks"
  },
  "routing": {
    "recommendation": "Approve",
    "recommendedTeam": "Final Approval",
    "justification": "Document meets all compliance and KYC requirements"
  },
  "timestamp": "2024-01-06T12:00:00Z"
}
```

## State Management

Main page (`app/page.tsx`) manages:
- `selectedFile`: Currently selected PDF file
- `isProcessing`: Processing in progress flag
- `processingStage`: Current processing stage (compliance → kyc → routing)
- `results`: Processed document results
- `history`: Array of historical documents (loaded from localStorage)
- `sidebarOpen`: Sidebar visibility toggle
- `error`: Error messages for display

## Local Storage

**Key**: `compliance_kyc_history`

Stores up to 50 documents with:
- Document metadata
- Processing results
- Original file content (text)
- Processing timestamp

**Sample Data**: Pre-populated with 4 example documents showing:
- Fully compliant document (92% score, PASS/PASS)
- Document requiring review (65% score, REVIEW/REVIEW)
- Non-compliant document (45% score, FAIL/FAIL)
- Approved document (88% score, PASS/PASS)

## Styling

### Color Palette
- Primary: #2c3e50 (dark blue-gray)
- Secondary: #34495e (medium blue-gray)
- Background: #f5f7fa (light gray)
- Accent: #3498db (blue)
- Success: #27ae60 (green)
- Warning: #f39c12 (amber)
- Danger: #e74c3c (red)
- Border: #ecf0f1 (very light gray)

### Key Styling Features
- 8px grid system for consistent spacing
- Smooth transitions on all interactive elements
- Professional shadows on cards
- Responsive layout with CSS Grid
- Custom scrollbar styling
- Keyboard focus indicators

## User Workflow

1. **Upload**: User drags PDF into upload zone or clicks to browse
2. **Validate**: System checks file type (PDF) and size (≤10MB)
3. **Process**: Click "Process Document" button
4. **Monitor**: Watch progress stepper show Compliance → KYC → Routing stages
5. **View Results**: See compliance gauge, KYC status, flagged issues, routing decision
6. **Optional Export**: Click "Export" to download text report
7. **History**: Access previously processed documents from right sidebar
8. **Search**: Filter history by document name or routing destination

## Development

### Environment Setup
```bash
npm install
npm run dev  # Starts on http://localhost:3333
```

### Required Environment Variables
```
LYZR_API_KEY=your_api_key_here
```

### Key Dependencies
- Next.js 15.1.6
- React 18.2.0
- TypeScript 5.2.2
- react-icons 5.3.0
- recharts 2.15.4 (for gauge visualization)
- Tailwind CSS 3.3.6

### Building
```bash
npm run build
npm start  # Runs on http://localhost:3333
```

## Error Handling

The application handles:
- **Missing file**: "Please select a PDF file first"
- **Invalid file type**: "Please upload a PDF file only"
- **File too large**: "File size must not exceed 10MB"
- **API failures**: Displays error message and maintains form state
- **Parsing errors**: Returns default result structure with error indication
- **Missing results**: Shows placeholder message

## Performance Optimizations

- Component-level state management (no Redux needed)
- Minimal re-renders with proper dependency tracking
- localStorage caching for history
- Lazy loading of components
- Optimized SVG gauge rendering
- CSS Grid for efficient layout

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (responsive design)

## Accessibility

- Keyboard navigation support
- Focus indicators on interactive elements
- ARIA-compliant semantic HTML
- Color contrast meeting WCAG AA standards
- Hover states for all buttons

## Future Enhancements

- PDF text extraction (currently accepts text content)
- Multiple file batch processing
- Export to CSV/PDF reports
- Advanced filtering in history
- Document comparison
- User authentication & multi-user support
- Webhook notifications
- Integration with compliance databases

## Troubleshooting

**Server won't start**: Check if port 3333 is in use
```bash
lsof -i :3333  # Find process
kill -9 <PID>  # Kill process
```

**API calls failing**: Verify LYZR_API_KEY is set in .env.local

**Components not rendering**: Clear Next.js cache
```bash
rm -rf .next
npm run dev
```

**History not persisting**: Check if localStorage is enabled in browser

## File Paths Reference

- Main page: `/app/project/app/page.tsx`
- Types: `/app/project/src/types/document.ts`
- API client: `/app/project/src/lib/api.ts`
- Storage: `/app/project/src/lib/storage.ts`
- Components: `/app/project/src/components/*.tsx`
- Styles: `/app/project/app/globals.css`
- API endpoint: `/app/project/app/api/agent/route.ts`

## License

Internal use only - Compliance & KYC Document Router System
