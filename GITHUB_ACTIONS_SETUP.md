# GitHub Actions Setup Guide (No Server Required!)

This guide shows you how to use the PR Code Scanner with GitHub Actions - perfect for POC and testing without needing a server or webhook URL.

## ✨ Benefits of GitHub Actions Approach

- ✅ **No server required** - Runs directly in GitHub
- ✅ **No webhook setup** - Automatically triggered on PRs
- ✅ **Free for public repos** - Uses GitHub Actions minutes
- ✅ **Easy to test** - Just push the workflow file
- ✅ **Automatic scanning** - Runs on every PR automatically

## 🚀 Quick Setup (3 Steps)

### Step 1: Add the Workflow File

The workflow file is already included at [`.github/workflows/pr-scanner.yml`](.github/workflows/pr-scanner.yml).

Just commit and push it to your repository:

```bash
git add .github/
git commit -m "Add PR scanner GitHub Action"
git push origin main
```

### Step 2: Enable GitHub Actions

1. Go to your repository on GitHub
2. Click on **Settings** → **Actions** → **General**
3. Under "Workflow permissions", select:
   - ✅ **Read and write permissions**
   - ✅ **Allow GitHub Actions to create and approve pull requests**
4. Click **Save**

### Step 3: Test It!

Create a test PR to see it in action:

```bash
# Create a test branch
git checkout -b test-scanner

# Create a test file with intentional issues
cat > test.js << 'EOF'
var password = "hardcoded123";
console.log("Debug message");
eval("some code");
EOF

# Commit and push
git add test.js
git commit -m "Test PR scanner"
git push origin test-scanner
```

Then create a PR on GitHub and watch the scanner run! 🎉

## 📋 How It Works

1. **Trigger**: When you open/update a PR, GitHub Actions automatically runs
2. **Checkout**: The workflow checks out your code
3. **Setup**: Installs Node.js, Python, and Java
4. **Scan**: Runs the code scanner on changed files
5. **Report**: Posts comments on your PR with findings

## 🔍 What Gets Scanned

The scanner automatically detects and scans:
- JavaScript/TypeScript files (`.js`, `.jsx`, `.ts`, `.tsx`)
- Python files (`.py`)
- Java files (`.java`)

## 📊 Example Output

After the scan completes, you'll see:

### 1. Workflow Status
- ✅ Green check if no critical issues
- ❌ Red X if critical issues found

### 2. PR Comments
Individual comments on specific lines with issues:

```markdown
🔴 SECURITY - CRITICAL

Potential Hardcoded Credentials

Possible hardcoded password detected in code

Suggestion: Move credentials to environment variables
```

### 3. Summary Comment
Overall scan results:

```markdown
## 🔍 Code Scan Results

Total Issues Found: 5

### Severity Breakdown
- 🔴 Critical: 1
- 🟠 High: 2
- 🟡 Medium: 1
- 🔵 Low: 1
```

## ⚙️ Configuration

### Customize Scan Rules

Edit [`config/scanner-config.json`](config/scanner-config.json):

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
  }
}
```

### Modify Workflow Triggers

Edit [`.github/workflows/pr-scanner.yml`](.github/workflows/pr-scanner.yml):

```yaml
on:
  pull_request:
    types: [opened, synchronize, reopened]
  # Add more triggers if needed
  push:
    branches: [main, develop]
```

### Exclude Files

Add patterns to `.github/workflows/pr-scanner.yml`:

```yaml
- name: Get changed files
  id: changed-files
  uses: tj-actions/changed-files@v40
  with:
    files: |
      **/*.js
      **/*.py
      **/*.java
    files_ignore: |
      **/*.test.js
      **/*.spec.js
      **/node_modules/**
```

## 🐛 Troubleshooting

### Workflow Not Running

**Problem**: PR created but no workflow runs

**Solutions**:
1. Check if workflow file is in `main` branch
2. Verify GitHub Actions is enabled in repository settings
3. Check workflow permissions (need read/write)

### No Comments Posted

**Problem**: Workflow runs but no comments appear

**Solutions**:
1. Check workflow logs for errors
2. Verify "Read and write permissions" is enabled
3. Ensure PR has files with supported extensions

### Permission Denied Errors

**Problem**: Workflow fails with permission errors

**Solution**: 
1. Go to Settings → Actions → General
2. Enable "Read and write permissions"
3. Re-run the workflow

## 📈 Viewing Results

### In GitHub Actions Tab
1. Go to **Actions** tab in your repository
2. Click on the workflow run
3. View detailed logs and scan results

### In Pull Request
1. Open your PR
2. Scroll to see inline comments on code
3. Check the "Conversation" tab for summary

## 🔄 Re-running Scans

To re-run the scanner:

1. **Push new commits** - Automatically triggers
2. **Re-run workflow** - Click "Re-run jobs" in Actions tab
3. **Close and reopen PR** - Triggers a fresh scan

## 💡 Tips for Best Results

1. **Keep PRs small** - Easier to review and scan
2. **Fix critical issues first** - Scanner will fail on critical issues
3. **Review all comments** - Even low-severity issues matter
4. **Update scanner rules** - Customize for your team's needs
5. **Run locally first** - Use `npm start` to test before pushing

## 🆚 GitHub Actions vs Webhook Server

| Feature | GitHub Actions | Webhook Server |
|---------|---------------|----------------|
| Setup Complexity | ⭐ Easy | ⭐⭐⭐ Complex |
| Server Required | ❌ No | ✅ Yes |
| Cost | Free (public repos) | Hosting costs |
| Maintenance | Low | Medium-High |
| Customization | Medium | High |
| Best For | POC, Testing, Small teams | Production, Large teams |

## 🎯 Next Steps

1. ✅ Test the scanner with a sample PR
2. ✅ Customize scan rules for your project
3. ✅ Add to all your repositories
4. ✅ Train team on responding to scan results
5. ✅ Monitor and improve rules over time

## 🔐 Security Notes

- The scanner runs in GitHub's secure environment
- Uses `GITHUB_TOKEN` automatically (no setup needed)
- Only has access to the repository it's running in
- All scans are logged in GitHub Actions

## 📚 Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Workflow Syntax](https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions)
- [Scanner Configuration](config/scanner-config.json)
- [Example PR Comments](examples/sample-pr-comment.md)

## 🤝 Getting Help

If you encounter issues:

1. Check the workflow logs in Actions tab
2. Review this troubleshooting guide
3. Check [GitHub Actions status](https://www.githubstatus.com/)
4. Open an issue with logs and error messages

---

**Perfect for POC! No server, no webhooks, just push and scan! 🚀**