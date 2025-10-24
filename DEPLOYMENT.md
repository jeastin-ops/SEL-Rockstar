# SEL Rockstar - Production Deployment Guide

Complete guide for deploying SEL Rockstar to production environments.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Deployment Options](#deployment-options)
- [Environment Configuration](#environment-configuration)
- [CI/CD Setup](#cicd-setup)
- [Monitoring & Maintenance](#monitoring--maintenance)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Tools

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **Git**: Latest version
- **Docker** (optional): >= 20.10.0

### Accounts Needed

Choose your deployment platform(s):

- [Netlify](https://www.netlify.com/) (Recommended)
- [Vercel](https://vercel.com/)
- [GitHub Pages](https://pages.github.com/)
- Any static hosting provider

---

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/jeastin-ops/SEL-Rockstar.git
cd SEL-Rockstar
npm install
```

### 2. Build for Production

```bash
npm run build:prod
```

This will:
- Minify HTML, CSS, and JavaScript
- Generate compressed versions (gzip, brotli)
- Optimize assets
- Create production bundle in `/dist`

### 3. Test Locally

```bash
# Start local server
npm run dev

# Run tests
npm test

# Run accessibility tests
npm run test:a11y

# Run security checks
npm run security
```

### 4. Deploy

Choose your preferred platform:

```bash
# Netlify
npm run deploy:netlify

# Vercel
npm run deploy:vercel

# GitHub Pages
npm run deploy:gh-pages

# Docker
npm run docker:build
npm run docker:run
```

---

## Deployment Options

### Option 1: Netlify (Recommended)

**Advantages**: CDN, automatic HTTPS, instant rollbacks, form handling

#### Manual Deployment

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
npm run build:prod
netlify deploy --prod --dir=dist
```

#### Automatic Deployment (GitHub Integration)

1. Push code to GitHub
2. Go to [Netlify](https://app.netlify.com/)
3. Click "New site from Git"
4. Connect your repository
5. Configure build settings:
   - **Build command**: `npm run build:prod`
   - **Publish directory**: `dist`
6. Click "Deploy site"

#### Environment Variables

Set in Netlify dashboard → Site settings → Environment variables:

```
SENTRY_DSN=your_sentry_dsn_here (optional)
ANALYTICS_ID=your_analytics_id (optional)
```

#### Custom Domain

1. Go to Domain settings
2. Add custom domain
3. Follow DNS configuration instructions
4. SSL certificate is automatic

---

### Option 2: Vercel

**Advantages**: Edge network, serverless functions, great performance

#### Manual Deployment

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
npm run build:prod
vercel --prod
```

#### Automatic Deployment

1. Push code to GitHub
2. Import project at [Vercel](https://vercel.com/new)
3. Configure:
   - **Framework Preset**: Other
   - **Build Command**: `npm run build:prod`
   - **Output Directory**: `dist`
4. Deploy

---

### Option 3: GitHub Pages

**Advantages**: Free, simple, integrated with GitHub

#### Setup

```bash
# Build and deploy
npm run build:prod
npm run deploy:gh-pages
```

#### Enable GitHub Pages

1. Go to repository Settings → Pages
2. Source: `gh-pages` branch
3. Save

Your site will be at: `https://yourusername.github.io/SEL-Rockstar/`

---

### Option 4: Docker Deployment

**Advantages**: Consistent environment, easy scaling, works anywhere

#### Build Docker Image

```bash
# Build production image
docker build -t sel-rockstar:latest .

# Or use docker-compose
docker-compose build
```

#### Run Locally

```bash
# Run container
docker run -p 8080:8080 sel-rockstar:latest

# Or use docker-compose
docker-compose up app
```

#### Deploy to Cloud

**AWS ECS/Fargate:**

```bash
# Push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
docker tag sel-rockstar:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/sel-rockstar:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/sel-rockstar:latest
```

**Google Cloud Run:**

```bash
# Build and push
gcloud builds submit --tag gcr.io/<project-id>/sel-rockstar

# Deploy
gcloud run deploy sel-rockstar --image gcr.io/<project-id>/sel-rockstar --platform managed
```

**Azure Container Instances:**

```bash
# Push to ACR
az acr build --registry <registry-name> --image sel-rockstar:latest .

# Deploy
az container create --resource-group <rg-name> --name sel-rockstar --image <registry-name>.azurecr.io/sel-rockstar:latest --dns-name-label sel-rockstar --ports 8080
```

---

## Environment Configuration

### Environment Variables

Create `.env` file (don't commit to git):

```bash
# Sentry (Error Tracking)
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id

# Analytics (optional)
ANALYTICS_ID=UA-XXXXX-Y
PLAUSIBLE_DOMAIN=sel-rockstar.com

# Environment
NODE_ENV=production
```

### Security Configuration

#### 1. Generate SRI Hashes

```bash
npm run sri
```

Add generated hashes to your HTML:

```html
<script src="https://cdn.tailwindcss.com/3.3.3"
        integrity="sha384-..."
        crossorigin="anonymous"></script>
```

#### 2. Configure CSP Headers

Already configured in:
- `netlify.toml`
- `vercel.json`
- `nginx.conf` (for Docker)

Review and adjust based on your CDN/third-party services.

#### 3. Set up HTTPS

- **Netlify/Vercel**: Automatic
- **GitHub Pages**: Automatic
- **Custom Server**: Use Let's Encrypt

---

## CI/CD Setup

### GitHub Actions (Included)

Automatic deployment on push to `main` branch.

**Workflows:**
- `.github/workflows/ci-cd.yml` - Main CI/CD pipeline
- `.github/workflows/pr-checks.yml` - PR validation
- `.github/workflows/security-scan.yml` - Security scanning

**Required Secrets** (Settings → Secrets → Actions):

```
NETLIFY_AUTH_TOKEN=<your-token>
NETLIFY_SITE_ID=<your-site-id>
VERCEL_TOKEN=<your-token>
VERCEL_ORG_ID=<your-org-id>
VERCEL_PROJECT_ID=<your-project-id>
SENTRY_DSN=<your-dsn>
SNYK_TOKEN=<your-token> (optional)
```

### Manual Deployment

```bash
# Pre-deployment checks
npm run lint
npm run test
npm run security
npm run lighthouse

# Build
npm run build:prod

# Deploy
npm run deploy:netlify  # or vercel, gh-pages
```

---

## Monitoring & Maintenance

### Health Checks

Access health check endpoint:

```
https://your-domain.com/health-check.html
```

Monitors:
- Browser compatibility
- Storage availability
- Network status
- Performance metrics
- Service Worker status
- Security checks

### Error Tracking (Sentry)

1. Sign up at [Sentry.io](https://sentry.io/)
2. Create new project
3. Add DSN to environment variables
4. Uncomment Sentry integration in `error-tracking.js`

### Performance Monitoring

Run Lighthouse CI:

```bash
npm run lighthouse:ci
```

Monitors:
- Performance score
- Accessibility
- Best practices
- SEO
- PWA compliance

### Log Monitoring

**Netlify:**
- Dashboard → Deploys → Function logs

**Vercel:**
- Dashboard → Deployments → Logs

**Docker:**
```bash
docker logs sel-rockstar-app
```

### Backup Strategy

#### Automated Backups

Users' data is stored in localStorage (client-side).

Provide backup/restore functionality:

```bash
# List backups
npm run backup:list

# Clean old backups
npm run backup:clean
```

#### Manual Backup

Users can export data through the app:
1. Go to Settings
2. Click "Export Data"
3. Download JSON file

---

## Troubleshooting

### Build Failures

**Issue**: `npm run build:prod` fails

```bash
# Clear cache and reinstall
npm run clean:all
npm install
npm run build:prod
```

**Issue**: Out of memory during build

```bash
# Increase Node memory
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build:prod
```

### Deployment Issues

**Issue**: Netlify deployment fails

- Check build logs in Netlify dashboard
- Verify Node version: `"engines": { "node": ">=18.0.0" }`
- Clear Netlify cache: Settings → Build & deploy → Clear cache

**Issue**: 404 errors on page refresh

**Solution**: SPA routing is configured in:
- `netlify.toml` (redirect rules)
- `vercel.json` (rewrite rules)
- `nginx.conf` (try_files directive)

### Performance Issues

**Issue**: Slow page load

1. Check Lighthouse score: `npm run lighthouse`
2. Verify CDN resources have SRI and caching
3. Check compression (gzip/brotli)
4. Review bundle size: `ls -lh dist/`

**Issue**: High memory usage

1. Check localStorage size
2. Clean old data
3. Implement data pagination

### Service Worker Issues

**Issue**: App not updating

```javascript
// In browser console
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(r => r.unregister());
});
location.reload();
```

**Issue**: Offline mode not working

1. Check Service Worker registration in DevTools
2. Verify HTTPS (required for SW)
3. Check browser compatibility

### Security Issues

**Issue**: Security audit failures

```bash
# Check for vulnerabilities
npm audit

# Auto-fix (check breaking changes first!)
npm audit fix

# For major updates
npm audit fix --force
```

**Issue**: CSP violations

Check browser console for CSP errors and adjust headers in:
- `netlify.toml`
- `vercel.json`
- `nginx.conf`

---

## Production Checklist

Before deploying to production:

### Pre-Deployment

- [ ] All tests passing: `npm test`
- [ ] No linting errors: `npm run lint`
- [ ] Security audit clean: `npm run security`
- [ ] Lighthouse score > 90: `npm run lighthouse`
- [ ] Accessibility tests pass: `npm run test:a11y`
- [ ] E2E tests pass: `npm run test:e2e`

### Configuration

- [ ] Environment variables set
- [ ] Custom domain configured
- [ ] HTTPS enabled
- [ ] CSP headers configured
- [ ] SRI hashes generated
- [ ] Error tracking configured
- [ ] Analytics configured (if needed)

### Deployment

- [ ] Build successful: `npm run build:prod`
- [ ] Production bundle optimized
- [ ] Service Worker registered
- [ ] PWA manifest valid
- [ ] Icons and assets included

### Post-Deployment

- [ ] Site accessible at production URL
- [ ] Health check passes
- [ ] No console errors
- [ ] Offline mode works
- [ ] Install prompt works (PWA)
- [ ] All features functional
- [ ] Mobile responsive
- [ ] Cross-browser tested

### Monitoring

- [ ] Error tracking configured
- [ ] Performance monitoring active
- [ ] Uptime monitoring set up
- [ ] Backup strategy in place
- [ ] Rollback plan documented

---

## Support & Resources

### Documentation

- [README.md](README.md) - Project overview
- [CODE_REVIEW.md](CODE_REVIEW.md) - Security & quality audit
- [CHANGELOG.md](CHANGELOG.md) - Version history

### Platform Documentation

- [Netlify Docs](https://docs.netlify.com/)
- [Vercel Docs](https://vercel.com/docs)
- [GitHub Pages Docs](https://docs.github.com/pages)
- [Docker Docs](https://docs.docker.com/)

### Tools

- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [Sentry](https://docs.sentry.io/)
- [Playwright](https://playwright.dev/)
- [Jest](https://jestjs.io/)

---

## License

MIT License - see [LICENSE](LICENSE) file for details.

---

**Happy Deploying! 🚀**

For issues or questions, please open an issue on [GitHub](https://github.com/jeastin-ops/SEL-Rockstar/issues).
