# HillGuard - AI Procurement Safety Gate

A lightweight, vendor-neutral AI procurement safety gate for congressional offices. HillGuard evaluates AI tools against federal compliance frameworks (OMB M-24-10, NIST AI RMF 1.0, NIST Generative AI Profile) and generates comprehensive risk scorecards with actionable mitigations.

## Features

- **Comprehensive Assessment**: Evaluates against 30+ compliance checks across federal frameworks
- **Congressional Context**: Integrates relevant bills, hearings, and committee references
- **Risk Scoring**: Generates 0-100 risk scores with Pass/Flag recommendations
- **Actionable Mitigations**: Provides specific, implementable risk mitigation steps
- **PDF Export**: Downloadable scorecard reports for documentation
- **API Fallbacks**: Works with or without external API keys using stub data

## Quick Start

### Prerequisites

- Node.js 16+ (recommended: 18+)
- npm or yarn

### Installation

1. **Clone and setup the project:**
   ```bash
   git clone <repository-url>
   cd hillguard
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp env.example .env.local
   ```
   
   Edit `.env.local` with your API keys (optional for demo):
   ```
   CONGRESS_API_KEY=your_api_data_gov_key
   GOVINFO_API_KEY=your_api_data_gov_key
   DATABASE_URL="file:./dev.db"
   ```

3. **Initialize the database:**
   ```bash
   npx prisma db push
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser to `http://localhost:3000`**

## Usage

### Basic Workflow

1. **Submit AI Tool Information**:
   - Tool name and description
   - Intended use case
   - Data sensitivity level
   - Contact information
   - Optional: Model provider, red team evidence

2. **Review Risk Scorecard**:
   - Overall risk score (0-100)
   - Pass/Flag recommendation
   - Compliance mapping across frameworks
   - Congressional context and citations
   - Required mitigations

3. **Download PDF Report**:
   - Complete scorecard in PDF format
   - Shareable with stakeholders
   - Documentation for procurement records

### Example Assessment

A typical assessment might look like:

- **Tool**: "ChatGPT Enterprise for constituent communication"
- **Risk Score**: 72/100 (Pass)
- **Key Findings**: 
  - Missing red team evidence (-15 points)
  - Needs privacy impact assessment (-8 points)
  - Good human oversight plan (+10 points)
- **Mitigations**: 
  - Require vendor security testing documentation
  - Complete privacy impact assessment
  - Establish monitoring framework

## API Keys Setup

### Congress.gov API
1. Visit [api.data.gov](https://api.data.gov/signup/)
2. Register for a free API key
3. Add to `.env.local` as `CONGRESS_API_KEY`

### GovInfo API
1. Same api.data.gov key works for GovInfo
2. Add to `.env.local` as `GOVINFO_API_KEY`

**Note**: The application works without API keys using realistic stub data for demonstration purposes.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run test` - Run unit tests
- `npm run lint` - Run ESLint
- `npm run prisma:studio` - Open Prisma database studio

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   │   ├── scorecard/     # Main scoring endpoint
│   │   ├── congress/      # Congress.gov integration
│   │   └── govinfo/       # GovInfo integration
│   ├── layout.tsx         # App layout
│   └── page.tsx           # Homepage
├── components/            # React components
│   ├── UploadForm.tsx     # Submission form
│   ├── Scorecard.tsx      # Results display
│   └── ScorecardPdf.tsx   # PDF generation
├── lib/                   # Business logic
│   ├── policies/          # Framework YAML files
│   ├── policyScorer.ts    # Core scoring engine
│   ├── congress.ts        # Congress.gov service
│   ├── govinfo.ts         # GovInfo service
│   └── pdf.ts             # PDF utilities
└── styles/                # Global styles
```

## Policy Frameworks

### OMB M-24-10 (40% weight)
- Governance requirements
- Human oversight mandates
- Testing and evaluation standards
- Data management requirements

### NIST AI RMF 1.0 (30% weight)
- GOVERN: Risk management strategy
- MAP: Context and risk characterization
- MEASURE: Risk analysis methods
- MANAGE: Risk response and monitoring

### NIST Generative AI Profile (30% weight)
- Content safety measures
- Security and robustness
- Transparency requirements
- Data governance for GenAI

## Testing

Run the test suite:
```bash
npm run test
```

Key test coverage:
- Policy scoring logic
- Edge cases (missing data, high sensitivity)
- Framework compliance thresholds
- API error handling

## Deployment

### Vercel (Recommended)
1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on git push

### Manual Deployment
1. Build the application: `npm run build`
2. Set up PostgreSQL database for production
3. Configure environment variables
4. Start with: `npm run start`

## Contributing

1. Follow the code quality standards in `.cursorrules`
2. Write tests for new functionality
3. Update documentation for API changes
4. Ensure TypeScript strict mode compliance

## Pilot Implementation Plan

HillGuard is designed for rapid pilot deployment in congressional offices:

**Phase 1 (Weeks 1-2)**: Deploy MVP with stub data for internal testing
**Phase 2 (Weeks 3-4)**: Configure API keys and validate with real congressional data
**Phase 3 (Weeks 5-6)**: Gather feedback and iterate on scoring logic
**Phase 4 (Weeks 7-8)**: Expand to additional offices and refine policy frameworks

The tool provides immediate value even without API keys, allowing offices to begin evaluating AI tools against federal standards immediately.

## Support

- Documentation: See `/docs` folder for detailed architecture and implementation guides
- Issues: Use GitHub issues for bug reports and feature requests
- Security: Report security issues privately to the maintainers

## License

[Specify appropriate license for government/public use]

---

**Disclaimer**: HillGuard is a process tool and template. Final procurement decisions should involve appropriate IT security, legal, and policy review in accordance with your office's specific requirements and federal guidelines.
