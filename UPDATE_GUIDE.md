# 🔄 How to Update Your Live Website

## Current Method (Direct Deploy)
```bash
# After making changes locally:
vercel --prod
```
Your live site updates in ~30 seconds!

## Better Method: GitHub Integration

### Step 1: Push to GitHub (One-time setup)
```bash
# Create GitHub repo (if you haven't already)
git remote add origin https://github.com/YOUR_USERNAME/sandrose-guesthouse.git
git branch -M main
git push -u origin main
```

### Step 2: Connect Vercel to GitHub
1. Go to your Vercel dashboard: https://vercel.com/keenan-husselmanns-projects/sandrose-guesthouse
2. Go to Settings → Git
3. Connect your GitHub repository

### Step 3: Automatic Deployments
After connecting GitHub, any time you:
```bash
git add .
git commit -m "Updated homepage design"
git push
```
Vercel will automatically deploy your changes!

## Current Workflow (What you can do right now):
1. Make changes in VS Code
2. Run `vercel --prod` in terminal
3. Your live site updates automatically!

## Future Workflow (After GitHub setup):
1. Make changes in VS Code
2. `git add .`
3. `git commit -m "Description of changes"`
4. `git push`
5. Vercel auto-deploys in ~30 seconds!

## Quick Commands Reference:
```bash
# Check deployment status
vercel ls

# View deployment logs
vercel logs

# Open your live site
vercel open
```

## Your Live URLs:
- **Production**: https://sandrose-guesthouse-1oh8aknyf-keenan-husselmanns-projects.vercel.app
- **Dashboard**: https://vercel.com/keenan-husselmanns-projects/sandrose-guesthouse
