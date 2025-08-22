# HillGuard Deployment Guide

## Quick Start (Modern Node.js Required)

### Prerequisites

**IMPORTANT**: This application requires Node.js 16+ (recommended: Node.js 18 or 20)

- Download from: https://nodejs.org/
- Or use a version manager like `nvm`:
  ```bash
  # Install nvm (if not already installed)
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
  
  # Install and use Node.js 18
  nvm install 18
  nvm use 18
  ```

### Installation Steps

1. **Clone or download the project files**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp env.example .env.local
   ```
   
   Edit `.env.local` and add your API keys (optional for demo):
   ```
   CONGRESS_API_KEY=your_api_data_gov_key
   GOVINFO_API_KEY=your_api_data_gov_key
   DATABASE_URL="file:./dev.db"
   ```

4. **Initialize the database:**
   ```bash
   npx prisma db push
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```

6. **Open your browser to `http://localhost:3000`**

## API Keys Setup (Optional)

### Getting API Keys from api.data.gov

1. Visit https://api.data.gov/signup/
2. Register for a free API key
3. Use the same key for both `CONGRESS_API_KEY` and `GOVINFO_API_KEY`

**Note**: The application works perfectly without API keys using realistic stub data.

## Demo Without API Keys

If you want to test the application immediately without setting up API keys:

1. **Run the simple demo script:**
   ```bash
   node demo-scorer.js
   ```
   
   This demonstrates the core scoring logic and validates that:
   - Poor submissions get flagged with low scores
   - Well-documented submissions pass with high scores
   - Appropriate mitigations are generated

2. **Run the full application:**
   ```bash
   npm run dev
   ```
   
   The app will use stub data for congressional context, allowing you to test the complete workflow.

## Testing the Scoring Logic

### Sample Test Cases

**Test Case 1: High-Risk Tool (Should Flag)**
```
Tool Name: Basic Content Generator
Description: AI tool for generating text
Intended Use: Automated content creation
Data Sensitivity: High
Contact: test@house.gov
```
Expected Result: Score ~25-40, Flag level, 4+ mitigations

**Test Case 2: Well-Documented Tool (Should Pass)**
```
Tool Name: Secure AI Assistant
Description: AI tool with comprehensive safety measures, human oversight, privacy protection, and extensive security testing
Intended Use: Generate content with mandatory human review and safety protocols
Data Sensitivity: Low
Contact: test@senate.gov
Red Team Evidence: https://example.com/security-assessment.pdf
```
Expected Result: Score 75-85, Pass level, 0-1 mitigations

## Production Deployment

### Recommended Platforms

**Vercel (Easiest)**
1. Push code to GitHub
2. Connect to Vercel
3. Set environment variables in dashboard
4. Deploy automatically

**Railway/Render**
1. Connect repository
2. Set Node.js 18+ as runtime
3. Configure environment variables
4. Deploy

**Traditional Server**
1. Install Node.js 18+ on server
2. Clone repository
3. Run `npm ci` (production install)
4. Run `npm run build`
5. Start with `npm start`

### Environment Variables for Production

```bash
# Required
DATABASE_URL="postgresql://user:pass@host:5432/hillguard"
NEXT_PUBLIC_APP_NAME="HillGuard"

# Optional (for congressional context)
CONGRESS_API_KEY="your_api_key"
GOVINFO_API_KEY="your_api_key"

# Production settings
NODE_ENV="production"
```

### Database Setup for Production

For production, use PostgreSQL instead of SQLite:

1. Update `DATABASE_URL` in your environment
2. Change `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"  // Changed from "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
3. Run migration: `npx prisma db push`

## Troubleshooting

### Common Issues

**"Cannot find module" errors**
- Ensure Node.js 16+ is installed
- Delete `node_modules` and run `npm install` again

**Database connection errors**
- Check `DATABASE_URL` in `.env.local`
- Run `npx prisma db push` to initialize

**Build errors with older Node.js**
- This app requires modern Node.js features
- Install Node.js 18+ from nodejs.org

**API timeout errors**
- Check internet connection
- Verify API keys if using real APIs
- App will fallback to stub data automatically

### Development Commands

```bash
# Start development server
npm run dev

# Run tests
npm run test

# Check code quality
npm run lint

# Build for production
npm run build

# Start production server
npm start

# Database management
npx prisma studio        # Visual database editor
npx prisma db push      # Apply schema changes
npx prisma generate     # Regenerate client
```

## Architecture Overview

```
Frontend (React/Next.js) 
    ↓
API Routes (/api/scorecard)
    ↓
Policy Scoring Engine
    ↓
External APIs (Congress.gov, GovInfo) OR Stub Data
    ↓
Risk Score + Mitigations + Congressional Context
    ↓
Scorecard Display + PDF Export
```

## Security Considerations

- Input validation with Zod schemas
- No sensitive data logged or stored permanently
- API keys stored in environment variables only
- HTTPS enforced in production
- Minimal PII collection (email only)

## Next Steps After Deployment

1. **Test with real submissions** from your office
2. **Customize policy frameworks** in `/src/lib/policies/` as needed
3. **Add authentication** if required for multi-user access
4. **Configure monitoring** and error tracking
5. **Gather feedback** and iterate on scoring logic

## Support

- Review documentation in `/docs` folder
- Check the demo script: `node demo-scorer.js`
- File issues for bugs or enhancement requests
- Customize scoring logic in `/src/lib/policyScorer.ts`
