# Deployment Configuration for Sand Rose Guesthouse

## Available Deployment Options

### 1. Vercel (Recommended for this project)
- Free tier available
- Automatic HTTPS
- Easy GitHub integration
- Serverless functions support

### 2. Netlify
- Free tier with generous limits
- Automatic deployments
- Edge functions support

### 3. Cloudflare Pages
- Free tier available
- Fast global CDN
- Good performance

## Environment Variables for Production

Create these environment variables in your deployment platform:

```
VITE_SUPABASE_URL=your_production_supabase_url
VITE_SUPABASE_ANON_KEY=your_production_supabase_anon_key
VITE_NODE_ENV=production
```

## Build Command
```bash
npm run build
```

## Output Directory
```
dist
```

## Install Command
```bash
npm install
```
