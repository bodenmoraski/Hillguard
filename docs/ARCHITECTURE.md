# HillGuard Architecture

## System Overview

HillGuard is a lightweight, vendor-neutral AI procurement safety gate built as a Next.js 14 application with TypeScript. The system evaluates AI tools against federal compliance frameworks and generates risk scorecards with actionable mitigations.

## Architecture Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   User Interface│    │   API Layer     │    │  External APIs  │
│                 │    │                 │    │                 │
│  ┌─────────────┐│    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│  │ Upload Form ││    │ │/api/scorecard│ │    │ │Congress.gov │ │
│  └─────────────┘│    │ └─────────────┘ │    │ │    API      │ │
│  ┌─────────────┐│    │ ┌─────────────┐ │    │ └─────────────┘ │
│  │ Scorecard   ││    │ │/api/congress │ │    │ ┌─────────────┐ │
│  │ Display     ││    │ │   /search    │ │    │ │ GovInfo API │ │
│  └─────────────┘│    │ └─────────────┘ │    │ └─────────────┘ │
│  ┌─────────────┐│    │ ┌─────────────┐ │    └─────────────────┘
│  │ PDF Export  ││    │ │/api/govinfo  │ │    
│  └─────────────┘│    │ │   /search    │ │    ┌─────────────────┐
└─────────────────┘    │ └─────────────┘ │    │ Business Logic  │
                       └─────────────────┘    │                 │
┌─────────────────┐                           │ ┌─────────────┐ │
│   Data Layer    │                           │ │Policy Scorer│ │
│                 │                           │ └─────────────┘ │
│ ┌─────────────┐ │                           │ ┌─────────────┐ │
│ │SQLite +     │ │                           │ │Congress     │ │
│ │Prisma ORM   │ │                           │ │Service      │ │
│ └─────────────┘ │                           │ └─────────────┘ │
│ ┌─────────────┐ │                           │ ┌─────────────┐ │
│ │YAML Policy  │ │                           │ │GovInfo      │ │
│ │Frameworks   │ │                           │ │Service      │ │
│ └─────────────┘ │                           │ └─────────────┘ │
│ ┌─────────────┐ │                           │ ┌─────────────┐ │
│ │Stub Data    │ │                           │ │PDF Generator│ │
│ │(Fallback)   │ │                           │ └─────────────┘ │
│ └─────────────┘ │                           └─────────────────┘
└─────────────────┘
```

## Data Flow

### 1. Submission Process
```
User Form Input → Validation (Zod) → API Route (/api/scorecard) → Policy Scoring Engine
```

### 2. Context Gathering
```
Tool Description → Congressional Service → Congress.gov API → Bill/Committee Data
                                        ↓
Committee Names → GovInfo Service → GovInfo API → Document Citations
```

### 3. Risk Assessment
```
Submission Data + Congressional Context → Policy Scorer → Risk Score (0-100)
                                                        ↓
                Policy Frameworks (OMB, NIST) → Compliance Mapping
                                                        ↓
                Critical Missing Controls → Mitigations List
```

### 4. Output Generation
```
Scoring Results → Scorecard Component → HTML Display + PDF Export
```

## Core Components

### Frontend Layer
- **Next.js 14 App Router**: Modern React framework with server-side rendering
- **TypeScript**: Type safety and developer experience
- **Tailwind CSS**: Utility-first styling framework
- **React Components**: Modular UI components for forms and scorecards

### API Layer
- **Next.js API Routes**: Server-side endpoints for business logic
- **Zod Validation**: Runtime type checking and input validation
- **Error Handling**: Graceful error responses and fallback mechanisms

### Business Logic
- **Policy Scorer**: Core engine for evaluating submissions against frameworks
- **Congress Service**: Wrapper for Congress.gov API with fallback to stub data
- **GovInfo Service**: Wrapper for GovInfo API with fallback to stub data
- **PDF Generator**: Puppeteer-based PDF generation for scorecards

### Data Layer
- **Prisma ORM**: Database abstraction and type-safe queries
- **SQLite Database**: Lightweight local persistence for submissions and scorecards
- **YAML Policy Files**: Human-readable compliance framework definitions
- **Stub Data**: JSON fallback data for demo/testing without API keys

## Policy Framework Structure

### OMB M-24-10 (Weight: 40%)
- Governance Requirements
- AI Inventory Management  
- Human Oversight Requirements
- Testing and Evaluation
- Data Management and Privacy

### NIST AI RMF 1.0 (Weight: 30%)
- GOVERN: Organizational AI Risk Management
- MAP: AI Risk Context and Characterization
- MEASURE: AI Risk Analysis and Synthesis
- MANAGE: AI Risk Response and Monitoring

### NIST GenAI Profile (Weight: 30%)
- Content Generation Safety
- Transparency and Explainability
- Security and Robustness
- Data Governance for GenAI
- Monitoring and Evaluation

## Security Considerations

### Input Validation
- Zod schemas for all API endpoints
- Email validation for contact information
- URL validation for red team evidence links
- Content-length limits for text fields

### Data Privacy
- Minimal PII collection (email only)
- No persistent storage of sensitive vendor information
- Local processing of submissions
- Optional API key usage with graceful fallbacks

### External API Safety
- Rate limiting and timeout handling
- Fallback to stub data when APIs unavailable
- No sensitive data transmitted to external services
- HTTPS-only communication

## Deployment Architecture

### Development
```
Local Development → SQLite DB → Stub Data → Local API Testing
```

### Production (Recommended)
```
Vercel/Netlify → PostgreSQL → External APIs → CDN for PDF Files
```

## Performance Considerations

### Frontend
- Component lazy loading
- Image optimization
- Bundle splitting for reduced initial load

### Backend  
- API response caching where appropriate
- Batch processing for multiple framework evaluations
- Efficient database queries with Prisma

### PDF Generation
- Puppeteer optimizations for faster rendering
- Concurrent processing where possible
- File size optimization for downloads

## Extensibility Points

### Adding New Policy Frameworks
1. Create new YAML file in `/src/lib/policies/`
2. Update policy scorer to include new framework
3. Add framework evaluation logic
4. Update scorecard display components

### API Integrations
1. Create new service class in `/src/lib/`
2. Add corresponding API route in `/src/app/api/`
3. Update scorecard generation to include new data sources
4. Add fallback stub data for development

### Custom Scoring Logic
1. Extend policy scorer with new evaluation methods
2. Add new check types to YAML framework definitions
3. Update scorecard components to display new metrics
4. Add corresponding unit tests

## Error Handling Strategy

### API Errors
- Graceful degradation to stub data
- User-friendly error messages
- Detailed logging for debugging
- Retry logic for transient failures

### Validation Errors
- Field-level error display
- Clear validation messages
- Progressive enhancement
- Client-side and server-side validation

### System Errors
- Error boundaries in React components
- Fallback UI for broken states
- Automated error reporting
- Health check endpoints
