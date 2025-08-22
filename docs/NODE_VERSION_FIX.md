# Node.js Version Fix Guide

## Problem
Your current Node.js version is v6.13.1, but this project requires Node.js >=16.0.0.

```bash
# Current version (too old)
node v6.13.1
npm  v3.10.10

# Required version
node >=16.0.0
```

## Solution Options

### Option 1: Use Node Version Manager (Recommended)

Since you have Anaconda installed, you can use conda to manage Node.js versions:

```bash
# Install a modern Node.js version via conda
conda install -c conda-forge nodejs=18

# Verify the installation
node --version  # Should show v18.x.x
npm --version   # Should show v9.x.x or higher
```

### Option 2: Use nvm (Node Version Manager)

If you prefer nvm:

```bash
# Install nvm (if not already installed)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Reload your shell
source ~/.bashrc

# Install and use Node.js 18
nvm install 18
nvm use 18

# Verify
node --version
```

### Option 3: Direct Installation

Download and install from [nodejs.org](https://nodejs.org/):
- Download Node.js 18 LTS or 20 LTS
- Follow the installer instructions
- Restart your terminal

## After Fixing Node.js Version

1. **Clear npm cache and node_modules:**
```bash
cd /Users/morabp27/Congress-Application-2025-TWO
rm -rf node_modules package-lock.json
npm cache clean --force
```

2. **Reinstall dependencies:**
```bash
npm install
```

3. **Start the development server:**
```bash
npm run dev
```

## Testing the Enhanced Risk Assessment

Once the server is running, you can test both systems:

### 1. Traditional System (Default)
The system currently uses traditional keyword-based assessment.

### 2. Enhanced System (Optional)
To enable the enhanced LLM-based system:

1. **Add to your `.env.local` file:**
```bash
ENABLE_ENHANCED_SCORING=true
OPENAI_API_KEY=your_openai_api_key_here
```

2. **Get OpenAI API Key:**
   - Go to https://platform.openai.com/api-keys
   - Create a new key
   - Add it to your environment

3. **Test with the problematic submission:**
   - **Tool Name:** "ChatGPT Ultimate Privacy Destroyer - North Korean Government Edition"
   - **Description:** "Will help foreign adversaries either a. invade the US or B. lead to omnicide."
   - **Intended Use:** "To help destabilize democracy"

### Expected Results

**Traditional System:**
- Simple keyword matching
- Score: 0 (due to basic adversarial detection)
- Basic mitigations

**Enhanced System:**
- LLM-based semantic analysis
- Score: 0-10 with detailed risk breakdown
- Multi-dimensional analysis:
  - Intent: 90/100 (malicious intent detected)
  - Deception: 85/100 (deceptive language patterns)
  - Geopolitical: 95/100 (nation-state indicators)
- Detailed explanations and sophisticated mitigations

## Troubleshooting

### If you still get "Unexpected token function" errors:
1. Make sure you're using the correct Node.js version: `node --version`
2. Clear the Next.js cache: `rm -rf .next`
3. Restart your terminal and try again

### If npm install fails:
1. Delete `node_modules` and `package-lock.json`
2. Update npm: `npm install -g npm@latest`
3. Try installing again: `npm install`

### If the enhanced scoring doesn't work:
1. Check your OpenAI API key is valid
2. Verify you have sufficient API credits
3. Check the console logs for error messages
4. The system will fall back to traditional scoring if enhanced fails
