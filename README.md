# Sand Rose Guesthouse - Luxury Desert Accommodation

A modern, responsive website for Sand Rose Guesthouse built with React, TypeScript, and Supabase.

## 🚀 Quick Deployment

### Option 1: Vercel (Recommended)
1. Push your code to GitHub
2. Connect your GitHub repo to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy automatically

### Option 2: Netlify
1. Push your code to GitHub
2. Connect your GitHub repo to [Netlify](https://netlify.com)
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Add environment variables in Netlify dashboard

### Option 3: Cloudflare Pages
1. Push your code to GitHub
2. Connect your GitHub repo to [Cloudflare Pages](https://pages.cloudflare.com)
3. Set build command: `npm run build`
4. Set output directory: `dist`

## 🛠️ Local Development

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account

### Setup
```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd sandrose-main

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your Supabase credentials
# VITE_SUPABASE_URL=your_supabase_url
# VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Start development server
npm run dev
```

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔒 Security Features

- Environment variables for sensitive data
- TypeScript for type safety
- ESLint for code quality
- Supabase authentication
- Input validation and sanitization

## 🏗️ Project Structure

```
src/
├── components/         # Reusable UI components
├── pages/             # Page components
├── hooks/             # Custom React hooks
├── integrations/      # Third-party integrations
├── lib/              # Utility functions
└── assets/           # Static assets
```

## 🔧 Technologies

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui
- **Backend**: Supabase (Auth, Database)
- **State Management**: TanStack Query
- **Routing**: React Router DOM

## 📱 Features

- Responsive design for all devices
- Modern luxury accommodation showcase
- User authentication system
- Room booking functionality
- Review and testimonials section
- Contact and location information

## 🌐 Getting a Shareable Link

1. **Using Vercel**: After deployment, you'll get a URL like `https://your-app.vercel.app`
2. **Using Netlify**: After deployment, you'll get a URL like `https://your-app.netlify.app`
3. **Custom Domain**: Connect your own domain in the hosting platform settings

## 📞 Support

For questions or issues, please check the documentation or create an issue in the repository.

## 📄 License

This project is proprietary software for Sand Rose Guesthouse.
