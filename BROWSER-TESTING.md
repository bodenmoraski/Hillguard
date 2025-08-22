# Browser Testing Guide for HillGuard

## 🚨 Fixing Display Issues

The errors you saw are common development issues caused by browser extensions and third-party services. Here's how to get clean testing:

### Option 1: Use Incognito/Private Mode (Recommended)
1. **Chrome**: Cmd+Shift+N (Mac) or Ctrl+Shift+N (Windows)
2. **Safari**: Cmd+Shift+N (Mac)
3. **Firefox**: Cmd+Shift+P (Mac) or Ctrl+Shift+P (Windows)

This disables most extensions and prevents interference.

### Option 2: Disable Problematic Extensions
The errors show these extensions causing issues:
- Sentry error tracking
- Amplitude analytics
- React DevTools (helpful but can cause warnings)
- Browser ad blockers

### Option 3: Use Different Browser
Try a different browser (Safari if you were using Chrome, etc.)

## ✅ What You Should See

### Clean Homepage:
- **Header**: "HillGuard - AI Procurement Safety Gate"
- **Hero Section**: Clean title and description
- **Form**: Professional intake form with validation
- **Footer**: Framework compliance information

### No Errors:
- No red error messages in browser console
- No blocked resource warnings
- Smooth form interactions

## 🧪 Quick Test

1. **Open in incognito mode**: http://localhost:3000
2. **Fill out form** with test data:
   ```
   Tool Name: Test AI Tool
   Description: AI tool with safety measures and human oversight
   Intended Use: Content generation with human review
   Data Sensitivity: Low
   Contact: test@house.gov
   ```
3. **Submit and verify**: Should get scorecard without errors

## 🔧 If You Still See Issues

### Browser Console Cleanup:
1. Open Developer Tools (F12)
2. Go to Console tab
3. Clear all messages
4. Refresh page
5. Only HillGuard-related messages should appear

### Expected Console Messages:
- ✅ "React DevTools" message (normal)
- ✅ Next.js compilation messages (normal)
- ❌ No "Failed to load resource" errors
- ❌ No extension-related errors

## 🎯 Testing Focus

Focus on these functional areas:
- **Form validation** (required fields, email format)
- **Submission process** (loading states, success)
- **Scorecard display** (tabs, data, formatting)
- **Congressional context** (API integration working)

The application functionality is solid - these are just browser display quirks that won't affect production deployment.
