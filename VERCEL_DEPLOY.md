# Manual Vercel Deployment Guide

## Step 1: Login to Vercel
1. Go to https://vercel.com
2. Click "Sign Up" or "Log In"
3. Use your email address (not GitHub if there's a conflict)
4. Complete the registration/login process

## Step 2: Create a GitHub Repository
1. Go to https://github.com
2. Create a new repository called "sandrose-guesthouse"
3. Make it public (or private if you prefer)
4. Don't initialize with README (we already have one)

## Step 3: Push Your Code to GitHub
Run these commands in your terminal:

```bash
# Add GitHub remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/sandrose-guesthouse.git

# Push to GitHub
git push -u origin main
```

## Step 4: Deploy on Vercel
1. In Vercel dashboard, click "New Project"
2. Import your GitHub repository
3. Configure the project:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

## Step 5: Add Environment Variables
In the Vercel project settings, add these environment variables:
- `VITE_SUPABASE_URL`: https://gtjeelrjqtznqqzlfwri.supabase.co
- `VITE_SUPABASE_ANON_KEY`: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0amVlbHJqcXR6bnFxemxmd3JpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczMDA3NzMsImV4cCI6MjA3Mjg3Njc3M30.M44VSd0rsrSVfCcdtmWL9ZiTQt7BeJkq3-XIiShe4hk

## Step 6: Deploy
Click "Deploy" and wait for the build to complete.

You'll get a live URL like: https://sandrose-guesthouse-xyz.vercel.app

## Alternative: Quick Deploy via GitHub Import
1. Go to https://vercel.com/new
2. Paste your GitHub repo URL
3. Follow the same configuration steps above
