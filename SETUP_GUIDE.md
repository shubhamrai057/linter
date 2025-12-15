# PR Code Scanner - Setup Guide

This guide will walk you through setting up the PR Code Scanner for your GitHub repository.

## Step 1: Get a GitHub Personal Access Token

1. Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Give it a descriptive name (e.g., "PR Code Scanner")
4. Select the following scopes:
   - `repo` (Full control of private repositories)
   - `write:discussion` (if you want to post discussions)
5. Click "Generate token"
6. **Copy the token immediately** - you won't be able to see it again!

## Step 2: Generate a Webhook Secret

Generate a secure random string for your webhook secret:

```bash
# On Linux/Mac
openssl rand -hex 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Save this secret - you'll need it for both the application and GitHub webhook configuration.

## Step 3: Configure the Application

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` with your values:
```env
GITHUB_TOKEN=ghp_your_token_here
GITHUB_WEBHOOK_SECRET=your_generated_secret_here
PORT=3000
NODE_ENV=production
ENABLE_SECURITY_SCAN=true
ENABLE_QUALITY_SCAN=true
ENABLE_BEST_PRACTICES=true
```

## Step 4: Deploy the Application

### Option A: Local Deployment

1. Install dependencies:
```bash
npm install
```

2. Start the application:
```bash
npm start
```

3. The server will start on `http://localhost:3000`

### Option B: Docker Deployment

1. Build and start with Docker Compose:
```bash
docker-compose up -d
```

2. Check if it's running:
```bash
docker-compose ps
curl http://localhost:3000/health
```

### Option C: Cloud Deployment

For production, deploy to a cloud platform:

**Heroku:**
```bash
heroku create your-app-name
heroku config:set GITHUB_TOKEN=your_token
heroku config:set GITHUB_WEBHOOK_SECRET=your_secret
git push heroku main
```

**AWS/Azure/GCP:**
- Use their container services (ECS, Container Apps, Cloud Run)
- Set environment variables in the service configuration
- Ensure the webhook endpoint is publicly accessible

## Step 5: Make Your Endpoint Publicly Accessible

GitHub needs to reach your webhook endpoint. Options:

### For Local Development:

**Using ngrok:**
```bash
# Install ngrok
npm install -g ngrok

# Start ngrok tunnel
ngrok http 3000

# Use the HTTPS URL provided (e.g., https://abc123.ngrok.io)
```

**Using localtunnel:**
```bash
npm install -g localtunnel
lt --port 3000
```

### For Production:
- Deploy to a cloud platform with a public URL
- Ensure HTTPS is enabled (required by GitHub)
- Configure your domain/subdomain

## Step 6: Configure GitHub Webhook

1. Go to your GitHub repository
2. Navigate to: **Settings** → **Webhooks** → **Add webhook**

3. Configure the webhook:
   - **Payload URL**: `https://your-domain.com/webhook`
     - For ngrok: `https://abc123.ngrok.io/webhook`
     - For production: `https://scanner.yourdomain.com/webhook`
   
   - **Content type**: `application/json`
   
   - **Secret**: Paste the webhook secret from your `.env` file
   
   - **Which events would you like to trigger this webhook?**
     - Select "Let me select individual events"
     - Check: ✓ Pull requests
     - Uncheck everything else (optional: you can add more later)
   
   - **Active**: ✓ Ensure this is checked

4. Click **Add webhook**

## Step 7: Test the Setup

1. **Check webhook delivery:**
   - In GitHub webhook settings, click on your webhook
   - Go to "Recent Deliveries" tab
   - You should see a ping event with a green checkmark

2. **Create a test PR:**
   ```bash
   # Create a test branch
   git checkout -b test-scanner
   
   # Create a test file with intentional issues
   echo "var x = 1; console.log(x);" > test.js
   
   # Commit and push
   git add test.js
   git commit -m "Test PR scanner"
   git push origin test-scanner
   ```

3. **Create the PR on GitHub:**
   - Go to your repository
   - Click "Compare & pull request"
   - Create the PR

4. **Check the results:**
   - Wait a few seconds
   - You should see comments from the scanner on your PR
   - Check the webhook delivery logs in GitHub settings

## Step 8: Verify Everything Works

### Check Application Logs

**Local:**
```bash
# Check console output
# Look for: "Received pull_request event"
```

**Docker:**
```bash
docker-compose logs -f pr-scanner
```

### Check GitHub Webhook Logs

1. Go to webhook settings
2. Click on "Recent Deliveries"
3. Click on a delivery to see:
   - Request headers
   - Request payload
   - Response status (should be 200)

### Common Issues and Solutions

**Issue: Webhook shows "Failed to connect"**
- Solution: Ensure your server is publicly accessible
- Check firewall rules
- Verify the URL is correct

**Issue: "401 Unauthorized" response**
- Solution: Webhook secret mismatch
- Verify the secret in `.env` matches GitHub webhook configuration

**Issue: No comments on PR**
- Solution: Check application logs for errors
- Verify GitHub token has correct permissions
- Ensure the PR has files that match supported languages

**Issue: "Cannot read property" errors**
- Solution: Ensure all dependencies are installed
- Run `npm install` again
- Check Node.js version (requires 18+)

## Step 9: Customize Scanner Rules

Edit [`config/scanner-config.json`](config/scanner-config.json) to customize:

```json
{
  "scanners": {
    "javascript": {
      "enabled": true,
      "rules": {
        "no-console": "warn",
        "no-debugger": "error"
      }
    }
  },
  "exclusions": {
    "files": [
      "*.min.js",
      "node_modules/**"
    ]
  }
}
```

## Step 10: Monitor and Maintain

### Set Up Monitoring

1. **Health checks:**
```bash
# Add to cron or monitoring service
curl https://your-domain.com/health
```

2. **Log monitoring:**
```bash
# Check logs regularly
tail -f combined.log
tail -f error.log
```

3. **Set up alerts:**
   - Use services like UptimeRobot, Pingdom
   - Monitor the `/health` endpoint
   - Set up email/Slack notifications

### Regular Maintenance

- **Update dependencies monthly:**
```bash
npm update
npm audit fix
```

- **Review and update scanner rules**
- **Monitor GitHub API rate limits**
- **Backup configuration files**

## Security Best Practices

1. **Never commit `.env` file**
   - Already in `.gitignore`
   - Use environment variables in production

2. **Rotate tokens regularly**
   - Update GitHub token every 90 days
   - Update webhook secret periodically

3. **Use HTTPS only**
   - GitHub requires HTTPS for webhooks
   - Use Let's Encrypt for free SSL certificates

4. **Limit token permissions**
   - Only grant necessary scopes
   - Use fine-grained tokens when possible

5. **Monitor access logs**
   - Review webhook delivery logs
   - Check for suspicious activity

## Troubleshooting Commands

```bash
# Check if server is running
curl http://localhost:3000/health

# Test webhook locally (replace with your secret)
curl -X POST http://localhost:3000/webhook \
  -H "Content-Type: application/json" \
  -H "X-GitHub-Event: ping" \
  -H "X-Hub-Signature-256: sha256=test" \
  -d '{"zen":"testing"}'

# Check Docker logs
docker-compose logs --tail=100 pr-scanner

# Restart Docker service
docker-compose restart

# Check Node.js version
node --version  # Should be 18+

# Check npm packages
npm list --depth=0
```

## Getting Help

If you encounter issues:

1. Check the logs first
2. Review GitHub webhook delivery logs
3. Verify all environment variables are set
4. Test the health endpoint
5. Check GitHub token permissions
6. Review the troubleshooting section above

## Next Steps

- Add more repositories to scan
- Customize scanner rules for your team
- Set up CI/CD integration
- Configure notifications (Slack, email)
- Add custom security rules

---

**Congratulations! Your PR Code Scanner is now set up and ready to improve your code quality! 🎉**