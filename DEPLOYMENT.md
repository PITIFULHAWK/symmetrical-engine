# Deployment Guide

## Overview

This guide covers deploying the AI Meeting Notes Summarizer to production environments. The application consists of two parts:
- **Backend**: Node.js/Express API server
- **Frontend**: React SPA (Single Page Application)

## Prerequisites

- Google Gemini AI API key
- Email service credentials (Gmail or SMTP)
- Domain names (optional but recommended)
- SSL certificates (handled by most platforms)

## Backend Deployment

### Option 1: Railway (Recommended)

1. **Create Railway Account**: Sign up at [railway.app](https://railway.app)

2. **Deploy from GitHub**:
   ```bash
   # Connect your GitHub repository
   # Railway will auto-detect Node.js project
   ```

3. **Environment Variables**:
   ```env
   NODE_ENV=production
   PORT=5000
   GEMINI_API_KEY=your_production_gemini_key
   EMAIL_USER=your_production_email
   EMAIL_PASS=your_production_app_password
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   FRONTEND_URL=https://your-frontend-domain.com
   ```

4. **Deploy Settings**:
   - Root directory: `/backend`
   - Build command: `npm install`
   - Start command: `npm start`

### Option 2: Render

1. **Create Render Account**: Sign up at [render.com](https://render.com)

2. **Create Web Service**:
   - Connect GitHub repository
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`

3. **Environment Variables**: Add the same variables as Railway

### Option 3: Heroku

1. **Install Heroku CLI**: Download from [heroku.com](https://heroku.com)

2. **Deploy**:
   ```bash
   # Login to Heroku
   heroku login
   
   # Create app
   heroku create your-app-name
   
   # Set environment variables
   heroku config:set NODE_ENV=production
   heroku config:set GEMINI_API_KEY=your_key
   heroku config:set EMAIL_USER=your_email
   heroku config:set EMAIL_PASS=your_password
   heroku config:set FRONTEND_URL=https://your-frontend.com
   
   # Deploy
   git subtree push --prefix backend heroku main
   ```

### Option 4: DigitalOcean App Platform

1. **Create DigitalOcean Account**: Sign up at [digitalocean.com](https://digitalocean.com)

2. **Create App**:
   - Connect GitHub repository
   - Select Node.js
   - Set source directory: `/backend`

3. **Configure**:
   - Build command: `npm install`
   - Run command: `npm start`
   - Add environment variables

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Create Vercel Account**: Sign up at [vercel.com](https://vercel.com)

2. **Deploy**:
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy from frontend directory
   cd frontend
   vercel
   ```

3. **Environment Variables**:
   ```env
   VITE_API_URL=https://your-backend-domain.com/api
   ```

4. **Build Settings**:
   - Framework: Vite
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`

### Option 2: Netlify

1. **Create Netlify Account**: Sign up at [netlify.com](https://netlify.com)

2. **Deploy**:
   - Connect GitHub repository
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `dist`

3. **Environment Variables**: Add `VITE_API_URL`

### Option 3: GitHub Pages

1. **Build Application**:
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy**:
   ```bash
   # Install gh-pages
   npm install --save-dev gh-pages
   
   # Add to package.json scripts
   "deploy": "gh-pages -d dist"
   
   # Deploy
   npm run deploy
   ```

### Option 4: AWS S3 + CloudFront

1. **Create S3 Bucket**:
   ```bash
   # Configure for static website hosting
   # Enable public read access
   ```

2. **Build and Upload**:
   ```bash
   cd frontend
   npm run build
   aws s3 sync dist/ s3://your-bucket-name --delete
   ```

3. **CloudFront Distribution**:
   - Create distribution pointing to S3 bucket
   - Configure custom error pages for SPA routing

## Environment Configuration

### Production Environment Variables

#### Backend
```env
# Server
NODE_ENV=production
PORT=5000

# API Keys
GEMINI_API_KEY=your_production_gemini_api_key

# Email Configuration
EMAIL_USER=your_production_email@gmail.com
EMAIL_PASS=your_production_app_password
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false

# CORS
FRONTEND_URL=https://your-frontend-domain.com
```

#### Frontend
```env
VITE_API_URL=https://your-backend-domain.com/api
```

## Domain Configuration

### Custom Domains

1. **Backend Domain**:
   - Point your domain to the backend service
   - Configure SSL certificate
   - Update CORS settings

2. **Frontend Domain**:
   - Point your domain to the frontend service
   - Configure SSL certificate
   - Update API URL in environment

### DNS Configuration
```
# Example DNS records
api.yourdomain.com    CNAME    your-backend-service.railway.app
app.yourdomain.com    CNAME    your-frontend-service.vercel.app
```

## SSL/HTTPS Configuration

Most modern deployment platforms (Railway, Vercel, Netlify, Render) provide automatic SSL certificates. For custom setups:

1. **Let's Encrypt**: Free SSL certificates
2. **Cloudflare**: Free SSL proxy
3. **Platform SSL**: Use platform-provided certificates

## Monitoring and Logging

### Backend Monitoring

1. **Health Checks**:
   ```javascript
   // Already implemented in server.js
   GET /api/health
   ```

2. **Error Logging**:
   ```javascript
   // Add logging service (e.g., Winston, Sentry)
   npm install winston
   ```

3. **Performance Monitoring**:
   - Use platform-provided metrics
   - Monitor API response times
   - Track error rates

### Frontend Monitoring

1. **Error Tracking**:
   ```javascript
   // Add error boundary and tracking
   npm install @sentry/react
   ```

2. **Analytics**:
   ```javascript
   // Add Google Analytics or similar
   npm install react-ga4
   ```

## Security Considerations

### Backend Security

1. **Environment Variables**: Never commit API keys
2. **Rate Limiting**: Already implemented
3. **CORS**: Configure for production domains
4. **Input Validation**: Already implemented
5. **File Upload Security**: Restricted to .txt files

### Frontend Security

1. **Environment Variables**: Only expose VITE_ prefixed variables
2. **Content Security Policy**: Configure CSP headers
3. **HTTPS Only**: Ensure all traffic uses HTTPS

## Performance Optimization

### Backend Optimization

1. **Compression**: Enable gzip compression
   ```javascript
   const compression = require('compression');
   app.use(compression());
   ```

2. **Caching**: Implement response caching
3. **Database**: Add database for persistent storage (optional)

### Frontend Optimization

1. **Build Optimization**: Already configured with Vite
2. **Code Splitting**: Implement lazy loading
3. **CDN**: Use CDN for static assets
4. **Image Optimization**: Optimize images and icons

## Backup and Recovery

### Data Backup
- Email logs (if stored)
- User preferences (if implemented)
- Application logs

### Recovery Plan
1. **Backend**: Redeploy from Git repository
2. **Frontend**: Rebuild and redeploy
3. **Environment**: Restore environment variables
4. **DNS**: Verify DNS configuration

## Scaling Considerations

### Horizontal Scaling
- Load balancers for multiple backend instances
- CDN for frontend static assets
- Database clustering (if database is added)

### Vertical Scaling
- Increase server resources
- Optimize memory usage
- Monitor CPU and memory metrics

## Troubleshooting

### Common Deployment Issues

1. **Build Failures**:
   - Check Node.js version compatibility
   - Verify all dependencies are installed
   - Check for environment-specific issues

2. **API Connection Issues**:
   - Verify CORS configuration
   - Check API URL in frontend environment
   - Confirm backend is accessible

3. **Environment Variable Issues**:
   - Verify all required variables are set
   - Check variable naming (VITE_ prefix for frontend)
   - Confirm values are correct

### Debugging Steps

1. **Check Logs**: Review deployment and runtime logs
2. **Test Endpoints**: Verify API endpoints are accessible
3. **Network Issues**: Check DNS and SSL configuration
4. **Environment**: Verify environment variables

## Maintenance

### Regular Updates
- Update dependencies regularly
- Monitor security vulnerabilities
- Update API keys as needed
- Review and update documentation

### Monitoring Checklist
- [ ] API health checks
- [ ] SSL certificate expiration
- [ ] Domain renewal
- [ ] Dependency updates
- [ ] Security patches
- [ ] Performance metrics
- [ ] Error rates
- [ ] User feedback
