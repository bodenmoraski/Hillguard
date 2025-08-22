# HillGuard MVP - System Design & Implementation Plan

## Overview
HillGuard is a lightweight, vendor-neutral AI procurement safety gate for congressional offices. It evaluates vendor AI tools against federal compliance frameworks (OMB M-24-10, NIST AI RMF 1.0, NIST GenAI Profile) and produces risk scorecards with actionable mitigations.

## System Architecture

### Core Components
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind + shadcn/ui
- **Backend**: Next.js API routes
- **Database**: Prisma + SQLite for local persistence
- **PDF Generation**: Puppeteer for scorecard rendering
- **External APIs**: Congress.gov v3, GovInfo API (with graceful fallbacks)

### Data Flow
1. **Intake**: User submits vendor brief via form (text + optional attachments)
2. **Policy Mapping**: Brief analyzed against 3 compliance frameworks (~30 total checks)
3. **Context Enrichment**: Fetch relevant bills/hearings from Congress.gov + GovInfo
4. **Scoring**: Generate 0-100 risk score with Pass/Flag recommendation
5. **Output**: 1-page HTML scorecard + downloadable PDF with mitigations

## Implementation Milestones

### Phase 1: Foundation ✅ COMPLETED
- [x] Project scaffolding & dependencies
- [x] Database schema (Submission, Scorecard, SourceLink models)
- [x] Policy framework definitions (YAML files)
- [x] Basic scoring engine logic

### Phase 2: Core Features ✅ COMPLETED
- [x] Intake form UI with validation
- [x] API integrations (Congress.gov + GovInfo with stubs)
- [x] Scorecard visualization component
- [x] PDF generation pipeline (structure ready)

### Phase 3: Integration & Testing ✅ COMPLETED
- [x] End-to-end workflow testing (demo validated)
- [x] Unit tests for scoring logic
- [x] Error handling & edge cases
- [x] Documentation completion

## Risk Mitigation
- **API Dependencies**: Implement stub data for demo without API keys
- **Scope Creep**: Focus on MVP features only, defer auth/RBAC
- **Quality**: ESLint + Prettier + TypeScript for code quality
- **Testing**: Vitest for unit tests, manual E2E verification

## Success Criteria
- Functional intake form → scorecard → PDF workflow
- Policy scorer handles edge cases (missing data, unclear controls)
- Professional UI with accessibility standards
- Complete documentation for setup/deployment

## Post-MVP Roadmap
- Authentication & role-based approvals
- Multi-tenant admin dashboard
- Enhanced policy frameworks
- Automated security probes
- Analytics & continuous improvement
