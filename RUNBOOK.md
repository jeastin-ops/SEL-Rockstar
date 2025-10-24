# SEL Rockstar - Production Runbook

Operational procedures for maintaining SEL Rockstar in production.

## Table of Contents

- [Daily Operations](#daily-operations)
- [Incident Response](#incident-response)
- [Common Tasks](#common-tasks)
- [Emergency Procedures](#emergency-procedures)
- [Maintenance Windows](#maintenance-windows)

---

## Daily Operations

### Morning Health Check (5 minutes)

```bash
# 1. Check health status
curl https://your-domain.com/health-check.html

# 2. Review error logs (if using Sentry)
# Visit: https://sentry.io/organizations/your-org/issues/

# 3. Check deployment status
# Netlify: https://app.netlify.com/
# Vercel: https://vercel.com/dashboard

# 4. Review analytics (if configured)
# Check user activity, errors, performance
```

### Weekly Tasks (30 minutes)

**Monday Morning:**

1. **Security Updates**
   ```bash
   npm audit
   npm outdated
   # Review and plan updates
   ```

2. **Performance Review**
   ```bash
   npm run lighthouse
   # Review Lighthouse scores
   # Target: Performance > 90, Accessibility > 95
   ```

3. **Backup Verification**
   ```bash
   npm run backup:list
   # Verify recent backups exist
   npm run backup:clean 5  # Keep last 5 backups
   ```

4. **CI/CD Health**
   - Review GitHub Actions status
   - Check for failed deployments
   - Review PR check results

### Monthly Tasks (2 hours)

**First Monday of Month:**

1. **Dependency Updates**
   ```bash
   npm update
   npm test
   npm run test:e2e
   # If all pass, commit and deploy
   ```

2. **Security Audit**
   ```bash
   npm run security
   # Address any high/critical vulnerabilities
   ```

3. **Performance Baseline**
   - Run full Lighthouse audit
   - Document metrics
   - Compare to previous month

4. **Capacity Planning**
   - Review usage metrics
   - Check storage patterns
   - Plan for scaling needs

---

## Incident Response

### Severity Levels

**P0 - Critical (Immediate)**
- Site completely down
- Data loss
- Security breach
- Response time: < 15 minutes

**P1 - High (Urgent)**
- Degraded performance affecting many users
- Key feature broken
- Response time: < 1 hour

**P2 - Medium (Important)**
- Non-critical feature broken
- Affecting some users
- Response time: < 4 hours

**P3 - Low (Minor)**
- Minor bug
- Cosmetic issue
- Response time: < 24 hours

### Incident Response Procedure

#### 1. Identify & Assess (5 minutes)

```bash
# Check health endpoint
curl https://your-domain.com/health

# Check Sentry for errors
# https://sentry.io/

# Check deployment status
# Netlify/Vercel dashboard

# Determine severity level
```

#### 2. Communicate (2 minutes)

- Post in team channel (if applicable)
- Update status page (if applicable)
- Notify affected users if P0/P1

#### 3. Mitigate (Variable)

**Quick Fix Options:**

```bash
# Rollback to previous version
# Netlify:
netlify rollback

# Vercel:
vercel rollback <deployment-url>

# GitHub Pages:
git revert HEAD
git push origin main

# Docker:
docker pull sel-rockstar:previous-tag
docker-compose up -d
```

#### 4. Investigate Root Cause

```bash
# Check recent changes
git log --oneline -10

# Review error logs
# Sentry, Netlify logs, Vercel logs

# Check third-party services
# CDN status, API status
```

#### 5. Implement Fix

```bash
# Create fix branch
git checkout -b hotfix/issue-description

# Make changes
# ... edit files ...

# Test locally
npm test
npm run test:e2e

# Commit and push
git add .
git commit -m "fix: description of fix"
git push origin hotfix/issue-description

# Deploy
npm run deploy:netlify  # or appropriate platform
```

#### 6. Document & Follow Up

- Update incident log
- Document root cause
- Create post-mortem if P0/P1
- Plan preventive measures

---

## Common Tasks

### Deploy New Version

```bash
# 1. Create release branch
git checkout -b release/v1.1.0

# 2. Update version
npm version minor  # or major, patch

# 3. Run full test suite
npm run lint
npm test
npm run test:e2e
npm run security
npm run lighthouse

# 4. Build production bundle
npm run build:prod

# 5. Deploy to staging (if available)
npm run deploy:staging

# 6. Verify staging
# Test all critical paths

# 7. Deploy to production
git checkout main
git merge release/v1.1.0
git push origin main

# Automatic deployment via CI/CD will trigger

# 8. Verify production
curl https://your-domain.com/health
# Manual smoke tests

# 9. Tag release
git tag -a v1.1.0 -m "Release v1.1.0"
git push origin v1.1.0

# 10. Update changelog
# Edit CHANGELOG.md
git add CHANGELOG.md
git commit -m "docs: update changelog for v1.1.0"
git push origin main
```

### Rollback Deployment

**Netlify:**
```bash
# Via CLI
netlify rollback

# Via Dashboard
# 1. Go to Deploys
# 2. Find previous working deployment
# 3. Click "Publish deploy"
```

**Vercel:**
```bash
# Via CLI
vercel rollback <deployment-url>

# Via Dashboard
# 1. Go to Deployments
# 2. Find previous working deployment
# 3. Click "Promote to Production"
```

**GitHub Pages:**
```bash
git revert HEAD
git push origin main
```

**Docker:**
```bash
# Rollback to previous image
docker pull sel-rockstar:v1.0.0
docker stop sel-rockstar-app
docker rm sel-rockstar-app
docker run -d --name sel-rockstar-app -p 8080:8080 sel-rockstar:v1.0.0
```

### Update Dependencies

```bash
# 1. Check for updates
npm outdated

# 2. Update non-breaking changes
npm update

# 3. Test
npm test
npm run test:e2e

# 4. For major updates, update individually
npm install package-name@latest

# 5. Run full test suite
npm run lint
npm test
npm run test:e2e
npm run security

# 6. Commit and deploy
git add package.json package-lock.json
git commit -m "chore(deps): update dependencies"
git push origin main
```

### Handle Security Vulnerability

```bash
# 1. Check severity
npm audit

# 2. Analyze impact
npm audit --json | jq '.vulnerabilities'

# 3. Fix automatically (if possible)
npm audit fix

# 4. Manual fix if needed
npm install package-name@fixed-version

# 5. Test thoroughly
npm test
npm run test:e2e

# 6. Deploy urgently if high/critical
git add .
git commit -m "security: fix CVE-YYYY-XXXXX"
git push origin main

# 7. Document
# Update CHANGELOG.md
# Create security advisory if needed
```

### Restore User Data

**Note:** Data is client-side (localStorage). Users should use in-app backup/restore.

**Guide User Through Restore:**

1. Access Settings → Backup & Restore
2. Click "Import Data"
3. Select backup file
4. Verify data restored correctly

**If Backup File Corrupted:**

```bash
# Validate backup file
node scripts/backup-data.js validate backup-file.json

# Attempt repair (if implemented)
node scripts/backup-data.js repair backup-file.json
```

### Clear Cache & Reset

**Cloudflare (if used):**
```bash
# Purge cache
curl -X POST "https://api.cloudflare.com/client/v4/zones/<zone-id>/purge_cache" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  --data '{"purge_everything":true}'
```

**Service Worker Cache:**
```javascript
// In browser console
caches.keys().then(names => {
  names.forEach(name => caches.delete(name));
});
location.reload();
```

---

## Emergency Procedures

### Site Down - Complete Outage

**Immediate Actions (5 minutes):**

1. **Verify outage is real**
   ```bash
   curl -I https://your-domain.com
   # Check from multiple locations: downforeveryoneorjustme.com
   ```

2. **Check hosting platform status**
   - Netlify: https://www.netlifystatus.com/
   - Vercel: https://www.vercel-status.com/
   - GitHub: https://www.githubstatus.com/

3. **Check DNS**
   ```bash
   nslookup your-domain.com
   dig your-domain.com
   ```

4. **Rollback if caused by recent deployment**
   ```bash
   netlify rollback  # or vercel rollback
   ```

5. **If platform issue, monitor status page and communicate to users**

### Data Loss / Corruption

**Critical - Immediate Action Required:**

1. **Stop all writes immediately**
   - Put site in read-only mode if possible
   - Or take site offline temporarily

2. **Assess damage**
   ```bash
   # Review recent backups
   npm run backup:list

   # Check Sentry for error patterns
   ```

3. **Restore from backup**
   ```bash
   node scripts/backup-data.js restore backups/backup-YYYY-MM-DD.json
   ```

4. **Verify restoration**
   - Test critical functionality
   - Verify data integrity

5. **Root cause analysis**
   - Review code changes
   - Check for bugs in data handling
   - Add tests to prevent recurrence

### Security Breach

**Critical - Follow these steps exactly:**

1. **Contain (Immediate)**
   ```bash
   # Take site offline if necessary
   # Or block affected endpoints
   ```

2. **Assess Impact**
   - Check access logs
   - Review Sentry errors
   - Check for unauthorized access

3. **Notify**
   - Security team (if applicable)
   - Affected users (if data exposed)
   - Relevant authorities (if required)

4. **Remediate**
   ```bash
   # Rotate all secrets
   # Update security headers
   # Patch vulnerability
   ```

5. **Document**
   - Create detailed incident report
   - Update security.txt
   - Post-mortem analysis

### Performance Degradation

**High Priority:**

1. **Identify bottleneck**
   ```bash
   npm run lighthouse
   # Check Sentry performance metrics
   ```

2. **Quick wins**
   ```bash
   # Enable additional compression
   # Optimize images
   # Reduce bundle size
   # Enable CDN caching
   ```

3. **Monitor**
   ```bash
   # Watch real-time metrics
   # Compare to baseline
   ```

4. **Scale if needed**
   - Upgrade hosting plan
   - Enable auto-scaling
   - Add CDN

---

## Maintenance Windows

### Planned Maintenance

**Schedule:** Sundays 2-4 AM ET (low traffic period)

**Preparation (1 week before):**

1. Announce maintenance window
2. Create deployment plan
3. Test changes in staging
4. Prepare rollback plan

**Day Before:**

1. Final testing
2. Backup current state
3. Prepare monitoring dashboards

**During Maintenance:**

```bash
# 1. Enable maintenance mode (if available)
# Create maintenance.html page

# 2. Perform updates
git pull origin main
npm install
npm run build:prod

# 3. Deploy
npm run deploy:netlify

# 4. Verify
npm run health
# Manual testing

# 5. Disable maintenance mode

# 6. Monitor for 30 minutes
# Watch error rates
# Check performance metrics
```

**Post-Maintenance:**

1. Send completion notice
2. Monitor for issues
3. Document any problems
4. Update runbook if needed

---

## Monitoring & Alerts

### Key Metrics to Monitor

**Availability:**
- Uptime: Target 99.9%
- Response time: < 1s p95
- Error rate: < 0.1%

**Performance:**
- First Contentful Paint: < 1.5s
- Largest Contentful Paint: < 2.5s
- Cumulative Layout Shift: < 0.1
- Time to Interactive: < 3.5s

**Errors:**
- JavaScript errors: < 10/day
- Console errors: Monitor trends
- 404 errors: Investigate patterns

### Alert Thresholds

**Critical Alerts (Page immediately):**
- Site down (> 5 minutes)
- Error rate > 5%
- Security breach detected

**Warning Alerts (Email/Slack):**
- Response time > 3s
- Error rate > 1%
- Performance score drop > 10 points

**Info Alerts (Daily digest):**
- New dependency updates
- Lighthouse score trends
- Usage patterns

---

## Contact Information

### On-Call Rotation

- **Primary:** [Name/Phone/Email]
- **Secondary:** [Name/Phone/Email]
- **Manager:** [Name/Phone/Email]

### External Contacts

- **Hosting Support:** support@netlify.com / support@vercel.com
- **DNS Provider:** [Contact info]
- **CDN Provider:** [Contact info]
- **Security Team:** security@your-org.com

### Escalation Path

1. On-call engineer (15 min response)
2. Senior engineer (30 min response)
3. Engineering manager (1 hour response)
4. CTO (2 hour response)

---

## Useful Commands

### Quick Reference

```bash
# Health check
curl https://your-domain.com/health

# View logs (Netlify)
netlify logs

# View logs (Docker)
docker logs sel-rockstar-app

# Restart service (Docker)
docker-compose restart app

# Run tests
npm test

# Build
npm run build:prod

# Deploy
npm run deploy:netlify

# Rollback
netlify rollback

# Check dependencies
npm outdated

# Security audit
npm audit

# Performance test
npm run lighthouse
```

---

## Post-Incident Review Template

```markdown
# Incident Report: [Title]

## Summary
- **Date:** YYYY-MM-DD
- **Duration:** X hours Y minutes
- **Severity:** P0/P1/P2/P3
- **Impact:** [Users affected, features down]

## Timeline
- HH:MM - Issue detected
- HH:MM - Investigation started
- HH:MM - Root cause identified
- HH:MM - Fix deployed
- HH:MM - Verified resolved

## Root Cause
[Detailed explanation]

## Resolution
[What was done to fix]

## Prevention
- [ ] Add monitoring
- [ ] Add tests
- [ ] Update documentation
- [ ] Code changes required

## Action Items
- [ ] Task 1 (@owner, due date)
- [ ] Task 2 (@owner, due date)

## Lessons Learned
[What we learned, what we'll do differently]
```

---

**Remember:** Stay calm, follow procedures, communicate clearly.

For questions, refer to [DEPLOYMENT.md](DEPLOYMENT.md) or contact the team.
