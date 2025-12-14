# Deployment Guide

This guide provides step-by-step instructions for deploying the Crowd Management System to various hosting platforms.

## Prerequisites

1. Build the application:
```bash
npm install
npm run build
```

This creates a `dist` folder with all production-ready files.

## Deployment Options

### Netlify (Recommended for React Apps)

1. **Via Netlify Dashboard:**
   - Go to [netlify.com](https://netlify.com)
   - Sign up/login
   - Drag and drop the `dist` folder to the deploy area
   - Your site will be live instantly!

2. **Via Git Integration:**
   - Connect your Git repository
   - Set build command: `npm run build`
   - Set publish directory: `dist`
   - Deploy!

### Vercel (Best for Next.js, but works with any SPA)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

Or connect your Git repository on [vercel.com](https://vercel.com)

### GitHub Pages

1. Install gh-pages:
```bash
npm install --save-dev gh-pages
```

2. Add to package.json:
```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

3. Deploy:
```bash
npm run deploy
```

### Render

1. Go to [render.com](https://render.com)
2. Create a new Static Site
3. Connect your repository
4. Set build command: `npm run build`
5. Set publish directory: `dist`
6. Deploy!

### Surge

1. Install Surge:
```bash
npm install -g surge
```

2. Deploy:
```bash
npm run build
cd dist
surge
```

Follow the prompts to set your domain.

### Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Initialize:
```bash
firebase init hosting
```

3. Set public directory to `dist`
4. Deploy:
```bash
npm run build
firebase deploy
```

## Environment Variables

If you need to configure different API endpoints, create a `.env` file:

```env
VITE_API_BASE_URL=https://your-api-url.com/api
VITE_SOCKET_URL=https://your-socket-url.com
```

Then rebuild:
```bash
npm run build
```

## Important Notes

- All routes are client-side routes. Make sure your hosting provider supports SPA routing (redirects all routes to `index.html`)
- For Netlify, create a `_redirects` file in `public` folder:
```
/*    /index.html   200
```
- For Vercel, routing is handled automatically
- The app uses localStorage for authentication tokens

## Post-Deployment

1. Test the login functionality
2. Verify API connections
3. Check Socket.IO real-time updates
4. Test on different browsers and devices

