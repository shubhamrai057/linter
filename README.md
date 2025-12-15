# PR Code Scanner

An automated Pull Request code review and scanning system that analyzes code quality, security vulnerabilities, and best practices for Java, JavaScript, and Python projects.

## 🎯 Two Ways to Use

1. **GitHub Actions** (Recommended for POC/Testing) - No server required! ⭐
   - See [GITHUB_ACTIONS_SETUP.md](GITHUB_ACTIONS_SETUP.md)
   - Perfect for testing and small teams
   - Free for public repositories

2. **Webhook Server** (For Production)
   - See [SETUP_GUIDE.md](SETUP_GUIDE.md)
   - Requires server hosting
   - More customization options

## 🚀 Features

- **Multi-Language Support**: Scans Java, JavaScript/TypeScript, and Python code
- **Code Quality Analysis**: Detects linting issues, formatting problems, and code smells
- **Security Scanning**: Identifies common security vulnerabilities including:
  - Hardcoded credentials and secrets
  - SQL injection vulnerabilities
  - Cross-Site Scripting (XSS)
  - Command injection
  - Path traversal
  - Insecure cryptography
  - And more...
- **Best Practices**: Checks for coding standards and best practices
- **Automated PR Comments**: Posts detailed review comments directly on pull requests
- **GitHub Integration**: Seamless integration via webhooks
- **Docker Support**: Easy deployment with Docker and Docker Compose

## 📋 Prerequisites

- Node.js 18+ (or Docker)
- GitHub account with repository access
- GitHub Personal Access Token with `repo` scope
- **Optional**: Python 3.x with pylint for enhanced Python scanning
- **Optional**: Java JDK with checkstyle for enhanced Java scanning

## 🚀 Quick Start (GitHub Actions - No Server!)

**Perfect for POC and testing!** Follow these 3 simple steps:

1. **Push the workflow file** (already included):
```bash
git add .github/
git commit -m "Add PR scanner"
git push origin main
```

2. **Enable GitHub Actions permissions**:
   - Go to Settings → Actions → General
   - Enable "Read and write permissions"
   - Save

3. **Create a test PR** and watch it scan automatically! 🎉

📖 **Full guide**: [GITHUB_ACTIONS_SETUP.md](GITHUB_ACTIONS_SETUP.md)

---

## 🛠️ Installation (Webhook Server)

### Option 1: Local Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd pr-code-scanner
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` and add your configuration:
```env
GITHUB_TOKEN=your_github_personal_access_token
GITHUB_WEBHOOK_SECRET=your_webhook_secret
PORT=3000
ENABLE_SECURITY_SCAN=true
ENABLE_QUALITY_SCAN=true
```

4. **Start the server**
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

### Option 2: Docker Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd pr-code-scanner
```

2. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Build and run with Docker Compose**
```bash
docker-compose up -d
```

4. **Check logs**
```bash
docker-compose logs -f
```

## 🔧 GitHub Webhook Setup

1. **Go to your GitHub repository settings**
   - Navigate to: `Settings` → `Webhooks` → `Add webhook`

2. **Configure the webhook**
   - **Payload URL**: `http://your-server:3000/webhook`
   - **Content type**: `application/json`
   - **Secret**: Use the same secret from your `.env` file
   - **Events**: Select "Pull requests"
   - **Active**: ✓ Check this box

3. **Save the webhook**

4. **Test the webhook**
   - Create a test pull request
   - Check the webhook delivery in GitHub settings
   - Review the scanner comments on your PR

## 📁 Project Structure

```
pr-code-scanner/
├── src/
│   ├── index.js                 # Main server entry point
│   ├── handlers/
│   │   └── webhookHandler.js    # GitHub webhook event handler
│   ├── services/
│   │   └── githubService.js     # GitHub API interactions
│   ├── scanners/
│   │   ├── codeScanner.js       # Main scanner orchestrator
│   │   ├── securityScanner.js   # Security vulnerability scanner
│   │   └── languages/
│   │       ├── javascriptScanner.js  # JavaScript/TypeScript scanner
│   │       ├── pythonScanner.js      # Python scanner
│   │       └── javaScanner.js        # Java scanner
│   └── utils/
│       └── logger.js            # Logging utility
├── config/
│   └── scanner-config.json      # Scanner configuration
├── package.json
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## 🎯 Supported Languages & Checks

### JavaScript/TypeScript
- **Linting**: ESLint rules for code quality
- **Security**: Hardcoded secrets, eval usage, XSS vulnerabilities
- **Best Practices**: Const/let usage, arrow functions, template literals
- **Style**: Indentation, quotes, semicolons, line length

### Python
- **Linting**: Custom checks (pylint integration optional if installed)
- **Security**: Hardcoded credentials, eval usage, SQL injection
- **Best Practices**: Logging vs print, exception handling
- **Style**: Line length, PEP 8 compliance

### Java
- **Linting**: Custom checks (checkstyle integration optional if installed)
- **Security**: SQL injection, hardcoded credentials, empty catch blocks
- **Best Practices**: Logging frameworks, exception handling
- **Style**: Naming conventions, line length, magic numbers

**Note**: The scanner works out-of-the-box with built-in custom checks. Installing pylint (Python) and checkstyle (Java) provides enhanced scanning capabilities but is not required.

## 🔒 Security Checks

The scanner performs comprehensive security analysis:

- **Hardcoded Secrets**: API keys, passwords, tokens
- **SQL Injection**: Unsafe query construction
- **XSS**: Unsafe HTML rendering
- **Command Injection**: Unsafe command execution
- **Path Traversal**: Unsafe file operations
- **Weak Cryptography**: MD5, SHA1, DES usage
- **Insecure Randomness**: Non-cryptographic random generators
- **Deserialization**: Unsafe deserialization patterns
- **XXE**: XML external entity vulnerabilities
- **SSRF**: Server-side request forgery

## ⚙️ Configuration

Edit [`config/scanner-config.json`](config/scanner-config.json) to customize scanning rules:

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
  "security": {
    "enabled": true,
    "checks": {
      "hardcoded-secrets": true,
      "sql-injection": true
    }
  }
}
```

## 📊 Example Output

When a PR is scanned, the tool will:

1. **Post individual comments** on specific lines with issues
2. **Post a summary comment** with overall statistics:

```markdown
## 🔍 Code Scan Results

**Total Issues Found:** 5

### Severity Breakdown
- 🔴 Critical: 1
- 🟠 High: 2
- 🟡 Medium: 1
- 🔵 Low: 1

### Files Scanned
- **Total Files:** 3
- **JavaScript:** 2
- **Python:** 1
```

## 🧪 Testing

Run tests:
```bash
npm test
```

## 📝 API Endpoints

- `GET /health` - Health check endpoint
- `POST /webhook` - GitHub webhook endpoint (requires signature verification)

## 🐛 Troubleshooting

### Webhook not triggering
- Verify webhook URL is accessible from GitHub
- Check webhook secret matches `.env` configuration
- Review webhook delivery logs in GitHub settings

### Scanner not finding issues
- Ensure language-specific tools are installed (pylint, checkstyle)
- Check scanner configuration in `config/scanner-config.json`
- Review application logs for errors

### Docker issues
- Ensure ports are not already in use
- Check Docker logs: `docker-compose logs -f`
- Verify `.env` file is properly configured

## 🔐 Security Considerations

- **Never commit** your `.env` file
- Use **strong webhook secrets**
- Limit GitHub token permissions to minimum required (`repo` scope)
- Run the scanner in a **secure environment**
- Regularly **update dependencies**

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
- Open an issue on GitHub
- Check existing issues for solutions
- Review logs for error details

## 🚀 Deployment

### Production Deployment

1. **Use environment variables** for all sensitive data
2. **Enable HTTPS** for webhook endpoint
3. **Set up monitoring** and alerting
4. **Configure log rotation**
5. **Use a process manager** (PM2, systemd)

### Recommended Production Setup

```bash
# Using PM2
npm install -g pm2
pm2 start src/index.js --name pr-scanner
pm2 save
pm2 startup
```

## 📈 Future Enhancements

- [ ] Support for more languages (Go, Ruby, PHP)
- [ ] Integration with SonarQube
- [ ] Custom rule configuration per repository
- [ ] Slack/Teams notifications
- [ ] Dashboard for scan statistics
- [ ] GitHub Actions integration

---

**Built with ❤️ for better code quality**