# 🚀 Vercel Deployment Guide for Sand Rose Guesthouse

## Method 1: Deploy via Vercel Website (Recommended - Easiest)

### Step 1: Create GitHub Repository
1. Go to [GitHub.com](https://github.com) and create a new repository
2. Name it `sandrose-guesthouse` or similar
3. Push your code:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/sandrose-guesthouse.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Deploy with Vercel
1. Go to [vercel.com](https://vercel.com)
2. Sign up/Login (can use GitHub account)
3. Click "New Project"
4. Import your GitHub repository
5. Configure project:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

### Step 3: Add Environment Variables
In Vercel dashboard, add these environment variables:
```
VITE_SUPABASE_URL = https://gtjeelrjqtznqqzlfwri.supabase.co
VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0amVlbHJqcXR6bnFxemxmd3JpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczMDA3NzMsImV4cCI6MjA3Mjg3Njc3M30.M44VSd0rsrSVfCcdtmWL9ZiTQt7BeJkq3-XIiShe4hk
```

### Step 4: Deploy!
Click "Deploy" - Your site will be live in 2-3 minutes!

## Method 2: Deploy via CLI (Advanced)

### Step 1: Login to Vercel
```bash
vercel login
```
Follow the prompts to authenticate.

### Step 2: Deploy
```bash
vercel --prod
```

## 🌐 Alternative: Quick Deploy with Netlify

### Option A: Drag & Drop (Fastest)
1. Run `npm run build` in your project
2. Go to [netlify.com](https://netlify.com)
3. Drag the `dist` folder to the deploy area
4. Add environment variables in site settings

### Option B: GitHub Integration
1. Push to GitHub
2. Connect repo to Netlify
3. Set build settings and environment variables

## 📱 After Deployment

Your website will be available at:
- **Vercel**: `https://sandrose-guesthouse.vercel.app` (or similar)
- **Netlify**: `https://sandrose-guesthouse.netlify.app` (or similar)

## 🔧 Environment Variables Needed

Make sure to add these in your hosting platform:
```
VITE_SUPABASE_URL=https://gtjeelrjqtznqqzlfwri.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0amVlbHJqcXR6bnFxemxmd3JpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczMDA3NzMsImV4cCI6MjA3Mjg3Njc3M30.M44VSd0rsrSVfCcdtmWL9ZiTQt7BeJkq3-XIiShe4hk
```

## ✅ Quick Checklist

- [ ] Code is committed to Git
- [ ] Repository pushed to GitHub
- [ ] Vercel/Netlify account created
- [ ] Project imported to hosting platform
- [ ] Environment variables added
- [ ] Deployment successful
- [ ] Website is live!

## 🆘 Troubleshooting

**Build fails?**
- Check that `npm run build` works locally
- Verify environment variables are set correctly
- Check build logs for specific errors

**Site loads but authentication doesn't work?**
- Verify Supabase environment variables
- Check Supabase project is active
- Ensure URLs match exactly

**Routing issues (404 on refresh)?**
- Vercel: Our `vercel.json` handles this
- Netlify: Our `netlify.toml` handles this
