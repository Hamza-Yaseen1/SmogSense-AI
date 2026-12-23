# My Deployment Checklist

Use this file to track your deployment progress. Check off items as you complete them.

---

## Pre-Deployment

- [ ] Read `README.md` to understand the project
- [ ] Read `DEPLOYMENT.md` for detailed instructions
- [ ] Review `FINAL_REPORT.md` for what was prepared

---

## Optional: Add Data Files

- [ ] Add `data/clean_daily_data.csv` (if you have it)
- [ ] Add `models/model.joblib` (if you have it)
- [ ] Add `models/model_info.json` (if you have it)

**Commands:**
```bash
git add data/clean_daily_data.csv
git add models/model.joblib
git add models/model_info.json
```

---

## GitHub Setup

- [ ] Verify repository exists or create new one
- [ ] Verify you're on correct branch (usually `main`)
- [ ] Stage all deployment files:
  ```bash
  git add .
  ```
- [ ] Commit changes:
  ```bash
  git commit -m "Prepare SmogSense AI backend for Vercel deployment"
  ```
- [ ] Push to GitHub:
  ```bash
  git push origin main
  ```
- [ ] Verify files appear on GitHub website

---

## Vercel Setup

- [ ] Go to https://vercel.com/dashboard
- [ ] Click **"Add New..."** → **"Project"**
- [ ] Authorize GitHub access (if first time)
- [ ] Find and select your repository
- [ ] Click **"Import"**
- [ ] Verify auto-detected settings:
  - Framework: Python
  - Root Directory: ./
  - Build Command: Auto-detected

---

## Environment Variables

- [ ] Go to project **Settings** → **Environment Variables**
- [ ] Add `OPENAQ_API_KEY`:
  - Value: `___________________________________` (your key)
  - Environments: ✅ Production ✅ Preview ✅ Development
- [ ] Add `CORS_ORIGINS` (optional):
  - Value: `https://your-frontend-domain.vercel.app`
  - Environments: ✅ Production ✅ Preview ✅ Development
- [ ] Add `APP_ENV` (optional):
  - Value: `production`
  - Environments: ✅ Production only
- [ ] Click **Save**

---

## Deploy

- [ ] Click **"Deploy"** button
- [ ] Wait for build to complete (2-4 minutes)
- [ ] Check for errors in build log
- [ ] Note your deployment URL: `https://_____________________.vercel.app`

---

## Post-Deployment Testing

### Basic Health Check
- [ ] Test: `curl https://YOUR_PROJECT.vercel.app/health`
  - Expected: `{"status":"ok"}`
  - Result: ✅ / ❌

### Cities Endpoint
- [ ] Test: `curl https://YOUR_PROJECT.vercel.app/cities`
  - Expected: Lahore city data
  - Result: ✅ / ❌

### Interactive Docs
- [ ] Visit: `https://YOUR_PROJECT.vercel.app/docs`
  - Expected: Swagger UI loads
  - Result: ✅ / ❌

### Observations Endpoint
- [ ] Test: `curl https://YOUR_PROJECT.vercel.app/cities/lahore/observations`
  - With CSV: Returns data points
  - Without CSV: Returns 503
  - Result: ✅ / ❌

### Forecast Endpoint
- [ ] Test: `curl https://YOUR_PROJECT.vercel.app/cities/lahore/forecast`
  - Expected: Latest observation + forecast structure
  - Result: ✅ / ❌

### Compare Endpoint
- [ ] Test: `curl https://YOUR_PROJECT.vercel.app/compare`
  - Expected: Single city message
  - Result: ✅ / ❌

---

## Frontend Integration

- [ ] Update frontend API URL to Vercel deployment
- [ ] Test CORS by making request from frontend
- [ ] Verify all endpoints work from frontend
- [ ] Check browser console for errors

---

## Monitoring

- [ ] Check Vercel **Logs** tab for any errors
- [ ] Monitor first few requests for cold start times
- [ ] Verify response times acceptable (<500ms warm)
- [ ] Check for any 500 errors in logs

---

## Documentation

- [ ] Update frontend README with API URL
- [ ] Document any custom environment variables
- [ ] Share API documentation URL with team: `https://YOUR_PROJECT.vercel.app/docs`

---

## Optional: Advanced Setup

- [ ] Set up Vercel Analytics (dashboard)
- [ ] Configure custom domain (if needed)
- [ ] Set up deployment notifications (Slack/email)
- [ ] Configure preview deployments for branches
- [ ] Add Vercel Badge to GitHub README

---

## Troubleshooting

If something doesn't work:

1. **Check Vercel Logs:**
   - Go to project → Logs tab
   - Look for error messages

2. **Verify Environment Variables:**
   - Settings → Environment Variables
   - Confirm `OPENAQ_API_KEY` is set

3. **Check Build Logs:**
   - Go to Deployments tab
   - Click on latest deployment
   - Review build output

4. **Test Locally:**
   ```bash
   .\venv\Scripts\python.exe -m pytest -q
   ```

5. **Review Documentation:**
   - See `DEPLOYMENT.md` troubleshooting section
   - Check `FINAL_REPORT.md` for known limitations

---

## Success Criteria

- [✅] All 5 endpoints responding correctly
- [✅] Frontend can make CORS requests
- [✅] No errors in Vercel logs
- [✅] Response times acceptable
- [✅] Documentation accessible at `/docs`

---

## Completion

- [ ] Deployment successful
- [ ] All tests passing
- [ ] Frontend integrated
- [ ] Team notified
- [ ] Documentation updated

**Deployment Date:** _______________  
**Deployment URL:** https://_____________________.vercel.app  
**Status:** 🎉 LIVE

---

## Notes

Write any issues or observations here:

```
[Your notes here]
```

---

**Next Steps After Deployment:**
1. Monitor logs for first 24 hours
2. Add data/model files if not already done
3. Consider Redis for daily forecast cache
4. Set up error tracking (Sentry, etc.)
5. Configure CDN caching for static endpoints
