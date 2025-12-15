# Quick Start Guide - Run in 5 Minutes! ⚡

This guide will get your PR Code Scanner running in just a few minutes.

## 🎯 Choose Your Method

### Method 1: GitHub Actions (Recommended for POC) ⭐
**No server needed! Perfect for testing!**

### Method 2: Local Server
**For development and testing locally**

---

## 🚀 Method 1: GitHub Actions (Easiest!)

### Prerequisites
- GitHub account
- A repository (public or private)

### Steps

#### 1. Clone or Create Your Repository

```bash
# If you already have this code
cd your-repository

# Or clone it
git clone <your-repo-url>
cd <your-repo>
```

#### 2. Install Dependencies

```bash
npm install
```

#### 3. Push to GitHub

```bash
# Add all files
git add .

# Commit
git commit -m "Add PR code scanner"

# Push to main branch
git push origin main
```

#### 4. Enable GitHub Actions Permissions

1. Go to your repository on GitHub
2. Click **Settings** → **Actions** → **General**
3. Scroll to "Workflow permissions"
4. Select: **Read and write permissions** ✓
5. Check: **Allow GitHub Actions to create and approve pull requests** ✓
6. Click **Save**

#### 5. Test It!

Create a test PR:

```bash
# Create a new branch
git checkout -b test-scanner

# Create a test file with some issues
cat > test.js << 'EOF'
var password = "hardcoded123";
console.log("Debug message");
eval("some code");
const x = 1;
EOF

# Commit and push
git add test.js
git commit -m "Test PR scanner"
git push origin test-scanner
```

#### 6. Create Pull Request

1. Go to your repository on GitHub
2. Click **"Compare & pull request"** button
3. Click **"Create pull request"**
4. Wait 30-60 seconds
5. See the scanner comments appear! 🎉

### ✅ What You Should See

1. **Actions Tab**: Workflow running
2. **PR Comments**: Issues found in your code
3. **Summary Comment**: Overall scan results

---

## 🖥️ Method 2: Local Server (For Development)

### Prerequisites
- Node.js 18+ installed
- GitHub Personal Access Token

### Steps

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd pr-code-scanner
```

#### 2. Install Dependencies

```bash
npm install
```

#### 3. Get GitHub Token

1. Go to GitHub: **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**
2. Click **"Generate new token (classic)"**
3. Name it: "PR Scanner Local"
4. Select scope: **repo** ✓
5. Click **"Generate token"**
6. **Copy the token** (you won't see it again!)

#### 4. Configure Environment

```bash
# Copy example config
cp .env.example .env

# Edit .env file
nano .env  # or use your favorite editor
```

Add your token:
```env
GITHUB_TOKEN=ghp_your_token_here
GITHUB_WEBHOOK_SECRET=any_random_string_for_now
PORT=3000
ENABLE_SECURITY_SCAN=true
ENABLE_QUALITY_SCAN=true
```

#### 5. Start the Server

```bash
npm start
```

You should see:
```
PR Code Scanner server running on port 3000
Webhook endpoint: http://localhost:3000/webhook
```

#### 6. Test Health Check

Open another terminal:
```bash
curl http://localhost:3000/health
```

Should return:
```json
{"status":"healthy","timestamp":"2024-..."}
```

#### 7. Test with ngrok (Optional - for webhook testing)

```bash
# Install ngrok
npm install -g ngrok

# Start tunnel
ngrok http 3000
```

Use the HTTPS URL for GitHub webhook setup (see SETUP_GUIDE.md)

---

## 🧪 Testing the Scanner

### Test File Examples

#### JavaScript Test (test.js)
```javascript
// This file has intentional issues for testing

var password = "secret123";  // Critical: Hardcoded credential
console.log("Debug");        // Warning: Console.log
eval("code");                // Critical: eval usage
const reallyLongLineHereWithMoreThan120CharactersThatShouldTriggerALineLengthWarningFromTheScanner = true;
```

#### Python Test (test.py)
```python
# This file has intentional issues for testing

password = "secret123"  # Critical: Hardcoded credential
print("Debug message")  # Warning: Use logging
eval("code")           # Critical: eval usage
```

#### Java Test (Test.java)
```java
public class Test {
    // This file has intentional issues for testing
    
    String password = "secret123";  // Critical: Hardcoded credential
    
    public void test() {
        System.out.println("Debug");  // Warning: Use logger
        String query = "SELECT * FROM users WHERE id = " + userId;  // Critical: SQL injection
    }
}
```

---

## 📊 Expected Results

### GitHub Actions Output

After creating a PR, you'll see:

1. **Workflow Status** (in Actions tab)
   ```
   ✓ PR Code Scanner
   └─ scan-code (2m 15s)
   ```

2. **PR Comments** (on specific lines)
   ```
   🔴 SECURITY - CRITICAL
   Potential Hardcoded Credentials
   Possible hardcoded password detected in code
   ```

3. **Summary Comment**
   ```
   ## 🔍 Code Scan Results
   Total Issues Found: 5
   - 🔴 Critical: 2
   - 🟠 High: 1
   - 🟡 Medium: 1
   - 🔵 Low: 1
   ```

---

## 🐛 Troubleshooting

### GitHub Actions Not Running

**Problem**: Created PR but no workflow runs

**Solution**:
```bash
# 1. Check if workflow file exists in main branch
git checkout main
ls -la .github/workflows/

# 2. Verify file is committed
git log --oneline .github/workflows/pr-scanner.yml

# 3. Push to main if needed
git push origin main
```

### Permission Errors

**Problem**: "Resource not accessible by integration"

**Solution**:
1. Go to Settings → Actions → General
2. Enable "Read and write permissions"
3. Re-run the workflow

### Local Server Won't Start

**Problem**: `npm start` fails

**Solution**:
```bash
# Check Node.js version (need 18+)
node --version

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check for port conflicts
lsof -i :3000  # On Mac/Linux
netstat -ano | findstr :3000  # On Windows
```

### No Issues Found

**Problem**: Scanner runs but finds no issues

**Solution**:
- Ensure test files have supported extensions (.js, .py, .java)
- Check if files are actually changed in the PR
- Review scanner configuration in `config/scanner-config.json`

---

## 📝 Next Steps

After successful setup:

1. ✅ **Customize Rules**: Edit `config/scanner-config.json`
2. ✅ **Add to More Repos**: Copy `.github/workflows/` to other projects
3. ✅ **Review Documentation**: 
   - [GITHUB_ACTIONS_SETUP.md](GITHUB_ACTIONS_SETUP.md) - Full Actions guide
   - [SETUP_GUIDE.md](SETUP_GUIDE.md) - Webhook server guide
   - [README.md](README.md) - Complete documentation

---

## 🎉 Success Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] Code pushed to GitHub
- [ ] GitHub Actions permissions enabled
- [ ] Test PR created
- [ ] Scanner workflow ran successfully
- [ ] Comments appeared on PR
- [ ] Summary comment posted

**If all checked, you're done! 🚀**

---

## 💡 Pro Tips

1. **Start with GitHub Actions** - Easiest way to test
2. **Use test files** - Create intentional issues to see scanner in action
3. **Check Actions logs** - Detailed information about what was scanned
4. **Customize gradually** - Start with defaults, then adjust rules
5. **Monitor first few PRs** - Ensure scanner works as expected

---

## 🆘 Need Help?

- Check [GITHUB_ACTIONS_SETUP.md](GITHUB_ACTIONS_SETUP.md) for detailed Actions guide
- Review [SETUP_GUIDE.md](SETUP_GUIDE.md) for webhook setup
- Check workflow logs in Actions tab
- Review this troubleshooting section

---

**Ready to scan! Happy coding! 🎯**