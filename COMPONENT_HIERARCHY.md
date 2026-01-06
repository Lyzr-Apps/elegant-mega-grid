# Component Hierarchy & Architecture

## Application Structure

```
app/page.tsx (HomePage)
│
├── Header
│   └── Title & Description
│
├── Main Content Grid (2-column layout)
│   │
│   ├── LEFT COLUMN (Upload & Progress)
│   │   │
│   │   ├── Upload Section
│   │   │   ├── UploadZone
│   │   │   │   └── File input handling
│   │   │   │       ├── Drag-drop detection
│   │   │   │       ├── File preview
│   │   │   │       └── Clear button
│   │   │   │
│   │   │   └── ProcessButton
│   │   │       ├── Loading state
│   │   │       └── Disabled state logic
│   │   │
│   │   ├── ProgressStepper
│   │   │   ├── Stage 1: Compliance
│   │   │   ├── Stage 2: KYC
│   │   │   ├── Stage 3: Routing
│   │   │   └── Connector lines
│   │   │
│   │   └── Error Message (conditional)
│   │
│   └── RIGHT COLUMN (Results)
│       │
│       └── ResultsPanel (conditional)
│           │
│           ├── Header
│           │   ├── File name
│           │   └── Export button
│           │
│           ├── Compliance Section
│           │   ├── Status Badge
│           │   ├── ComplianceGauge
│           │   │   └── SVG circular gauge
│           │   ├── Risk level display
│           │   └── Violations List
│           │       └── IssueCard (multiple)
│           │           ├── Icon
│           │           ├── Description
│           │           └── Severity badge
│           │
│           ├── KYC Section
│           │   ├── Status Badge
│           │   ├── Identity verification result
│           │   └── Red Flags List
│           │       └── IssueCard (multiple)
│           │
│           └── Routing Section
│               └── RoutingCard
│                   ├── Team assignment
│                   ├── Recommendation
│                   └── Justification
│
└── HistorySidebar
    ├── Search input
    ├── Document list
    │   └── Document item (clickable)
    │       ├── File name
    │       ├── Date processed
    │       ├── Status badges
    │       └── Click handler
    └── Backdrop overlay (when open)
```

## Component Dependency Graph

```
app/page.tsx
├── UploadZone
│   ├── FiUpload (react-icons)
│   ├── FiFile (react-icons)
│   └── FiX (react-icons)
│
├── ProcessButton
│   ├── FiPlay (react-icons)
│   └── FiLoader (react-icons)
│
├── ProgressStepper
│   └── FiCheck (react-icons)
│
├── ResultsPanel
│   ├── ComplianceGauge
│   │   └── SVG (built-in)
│   ├── StatusBadge (x3)
│   ├── IssueCard (multiple)
│   │   └── FiAlertTriangle (react-icons)
│   ├── RoutingCard
│   │   └── FiSend (react-icons)
│   └── FiDownload (react-icons)
│
└── HistorySidebar
    ├── FiChevronLeft (react-icons)
    ├── FiChevronRight (react-icons)
    ├── FiSearch (react-icons)
    └── StatusBadge (multiple)
```

## Data Flow

```
User Action
    │
    ├─→ Upload PDF
    │   └─→ handleFileSelect()
    │       └─→ setSelectedFile()
    │
    ├─→ Click Process
    │   └─→ handleProcess()
    │       ├─→ setIsProcessing(true)
    │       ├─→ simulateStageProgression()
    │       ├─→ readAsText(file)
    │       ├─→ processDocument(content)
    │       │   ├─→ POST /api/agent
    │       │   ├─→ Parse response
    │       │   └─→ Normalize result
    │       ├─→ setResults(result)
    │       ├─→ saveDocument() → localStorage
    │       ├─→ setHistory([new, ...old])
    │       └─→ setIsProcessing(false)
    │
    ├─→ Click Export
    │   └─→ handleExport()
    │       ├─→ Format report text
    │       ├─→ Create blob
    │       └─→ Download file
    │
    └─→ Open History Sidebar
        ├─→ setSidebarOpen(true)
        └─→ Click document
            └─→ handleSelectFromHistory()
                ├─→ Create File object
                ├─→ setSelectedFile()
                └─→ setSidebarOpen(false)
```

## State Management Map

```
HomePage State
│
├── selectedFile: File | null
│   └── Used by: UploadZone, ProcessButton, ResultsPanel
│
├── isProcessing: boolean
│   └── Used by: UploadZone, ProcessButton, ProgressStepper
│
├── processingStage: 'idle' | 'compliance' | 'kyc' | 'routing' | 'complete'
│   └── Used by: ProgressStepper
│
├── results: ProcessingResult | null
│   └── Used by: ResultsPanel
│
├── history: DocumentHistory[]
│   └── Used by: HistorySidebar
│
├── sidebarOpen: boolean
│   └── Used by: HistorySidebar
│
└── error: string | null
    └── Used by: Error message display
```

## Props Flow

```
HomePage
│
├─→ UploadZone (props)
│   ├── onFileSelect: (file, content) => void
│   └── isProcessing?: boolean
│
├─→ ProcessButton (props)
│   ├── onClick: () => void
│   ├── isProcessing: boolean
│   └── disabled?: boolean
│
├─→ ProgressStepper (props)
│   └── currentStep: ProcessingStage
│
├─→ ResultsPanel (props)
│   ├── result: ProcessingResult
│   ├── fileName: string
│   └── onExport?: () => void
│       │
│       └─→ ComplianceGauge (props)
│           ├── score: number
│           └── label?: string
│       │
│       └─→ StatusBadge (props)
│           ├── status: 'PASS' | 'FAIL' | 'REVIEW'
│           └── label?: string
│       │
│       └─→ IssueCard (props)
│           ├── issue: string
│           └── severity?: 'LOW' | 'MEDIUM' | 'HIGH'
│       │
│       └─→ RoutingCard (props)
│           ├── team: string
│           ├── recommendation: string
│           └── justification: string
│
└─→ HistorySidebar (props)
    ├── documents: DocumentHistory[]
    ├── onSelectDocument: (doc) => void
    ├── isOpen: boolean
    └── onToggle: () => void
        │
        └─→ StatusBadge (props) [in list items]
```

## CSS Class Hierarchy

```
Body (background: #f5f7fa)
│
├─ Header
│  └─ (background: #2c3e50, color: #ffffff)
│
├─ Main Container
│  └─ Grid: 2 columns (1fr 1fr)
│     │
│     ├─ Left Column
│     │  ├─ Upload Zone Card
│     │  │  └─ (background: #ffffff, border-dashed)
│     │  ├─ Process Button
│     │  │  └─ (background: #3498db, hover: #2980b9)
│     │  └─ Progress Stepper
│     │     └─ (background: #ffffff)
│     │
│     └─ Right Column
│        └─ Results Panel
│           ├─ Header Section
│           │  └─ (padding: 16px)
│           ├─ Compliance Section
│           │  ├─ (background: #ffffff)
│           │  └─ Issue Cards
│           │     └─ (background: #f8f9fa, border-left-color: varies)
│           ├─ KYC Section
│           │  └─ (background: #ffffff)
│           └─ Routing Section
│              └─ Routing Card
│                 └─ (background: #ecf0f1)
│
└─ History Sidebar
   ├─ (position: fixed, right: 0, width: 320px)
   ├─ Toggle Button
   │  └─ (position: fixed, right: X)
   ├─ Header
   │  └─ Search Input
   └─ Documents List
      └─ Document Items
         └─ (background: #f8f9fa, hover: #ecf0f1)
```

## Component Size (Lines of Code)

```
app/page.tsx                    287 lines   (Main app, state management)
src/components/ResultsPanel.tsx 180 lines   (Largest component)
src/components/HistorySidebar.tsx 150 lines  (Sidebar with search)
src/lib/api.ts                  131 lines   (API integration)
src/lib/storage.ts              121 lines   (LocalStorage management)
src/components/ProgressStepper.tsx 90 lines  (Progress indicator)
src/components/UploadZone.tsx    80 lines   (File upload)
src/components/RoutingCard.tsx   45 lines   (Routing display)
src/components/IssueCard.tsx     45 lines   (Issue display)
src/components/ComplianceGauge.tsx 85 lines  (SVG gauge)
src/components/ProcessButton.tsx  40 lines  (Button component)
src/components/StatusBadge.tsx    35 lines  (Badge component)
src/types/document.ts            46 lines   (Type definitions)
```

## Import Dependencies

```
React Imports:
├── useState
├── useEffect
├── useRef
└── CSSProperties

react-icons:
├── FiUpload (Upload icon)
├── FiFile (File icon)
├── FiX (Close icon)
├── FiPlay (Play icon)
├── FiLoader (Spinner icon)
├── FiCheck (Checkmark icon)
├── FiAlertTriangle (Alert icon)
├── FiSend (Send icon)
├── FiDownload (Download icon)
├── FiChevronLeft (Chevron left)
├── FiChevronRight (Chevron right)
└── FiSearch (Search icon)

Internal:
├── @/components/*.tsx (Custom components)
├── @/lib/api.ts (API functions)
├── @/lib/storage.ts (Storage functions)
└── @/types/document.ts (Type definitions)
```

## Component Reusability Matrix

| Component | Used In | Times | Props |
|-----------|---------|-------|-------|
| StatusBadge | ResultsPanel, HistorySidebar | 5+ | status, label |
| IssueCard | ResultsPanel | 2+ | issue, severity |
| ComplianceGauge | ResultsPanel | 1 | score, label |
| RoutingCard | ResultsPanel | 1 | team, recommendation, justification |

## Performance Optimizations

1. **Component Splitting**: Large components broken into smaller pieces
2. **Minimal Re-renders**: State only updates when necessary
3. **LocalStorage Caching**: History persists without API calls
4. **Lazy Evaluation**: Results only rendered when available
5. **No External UI Library**: Custom styling avoids dependency overhead

## Styling Strategy

### Inline Styles
- Used for component-specific styling
- CSSProperties type for TypeScript safety
- Easier to understand component-level styles

### Global CSS (globals.css)
- Base HTML/body styling
- Animations (@keyframes spin)
- Scrollbar styling
- Focus states
- Transitions

### No Tailwind in Components
- Components use inline styles for clarity
- Tailwind available for future expansion
- Consistent styling approach across app

## Testing Points

### Component Level
1. UploadZone - File upload, validation, clear
2. ProcessButton - Enabled/disabled, loading state
3. ProgressStepper - Stage transitions
4. StatusBadge - All three statuses
5. ComplianceGauge - Score ranges (0, 50, 100)
6. IssueCard - Severity levels
7. HistorySidebar - Search, click items, toggle

### Integration Level
1. Upload → Process → Results flow
2. Results → Export report
3. Results → History save
4. History → Reload document
5. Error handling at each step

### Edge Cases
1. Empty file
2. Large file (>10MB)
3. Invalid file type
4. API failure
5. Missing results fields
6. Empty history
7. Search with no matches
