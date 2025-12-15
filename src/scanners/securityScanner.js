const logger = require('../utils/logger');

/**
 * Security vulnerability scanner
 * Checks for common security issues across all languages
 */
async function scan(filename, content, language) {
  const issues = [];

  try {
    // Common security patterns across all languages
    const securityChecks = [
      checkHardcodedSecrets,
      checkSQLInjection,
      checkXSS,
      checkPathTraversal,
      checkInsecureRandomness,
      checkWeakCrypto,
      checkCommandInjection,
      checkInsecureDeserialization,
      checkXXE,
      checkSSRF
    ];

    for (const check of securityChecks) {
      const checkIssues = check(filename, content, language);
      issues.push(...checkIssues);
    }

  } catch (error) {
    logger.error(`Error in security scanner for ${filename}:`, error);
  }

  return issues;
}

/**
 * Check for hardcoded secrets and credentials
 */
function checkHardcodedSecrets(filename, content, language) {
  const issues = [];
  const lines = content.split('\n');

  const secretPatterns = [
    { pattern: /password\s*[:=]\s*['"][^'"]{8,}['"]/gi, name: 'Password' },
    { pattern: /api[_-]?key\s*[:=]\s*['"][^'"]{20,}['"]/gi, name: 'API Key' },
    { pattern: /secret[_-]?key\s*[:=]\s*['"][^'"]{20,}['"]/gi, name: 'Secret Key' },
    { pattern: /access[_-]?token\s*[:=]\s*['"][^'"]{20,}['"]/gi, name: 'Access Token' },
    { pattern: /private[_-]?key\s*[:=]\s*['"][^'"]{20,}['"]/gi, name: 'Private Key' },
    { pattern: /aws[_-]?secret\s*[:=]\s*['"][^'"]{20,}['"]/gi, name: 'AWS Secret' },
    { pattern: /github[_-]?token\s*[:=]\s*['"][^'"]{20,}['"]/gi, name: 'GitHub Token' },
    { pattern: /Bearer\s+[A-Za-z0-9\-._~+\/]+=*/g, name: 'Bearer Token' }
  ];

  lines.forEach((line, index) => {
    secretPatterns.forEach(({ pattern, name }) => {
      if (pattern.test(line)) {
        issues.push({
          file: filename,
          line: index + 1,
          severity: 'critical',
          category: 'security',
          title: `Hardcoded ${name} Detected`,
          message: `Potential hardcoded ${name.toLowerCase()} found in source code`,
          scanner: 'Security Scanner',
          suggestion: 'Move sensitive data to environment variables or secure vault (e.g., AWS Secrets Manager, HashiCorp Vault)'
        });
      }
    });
  });

  return issues;
}

/**
 * Check for SQL injection vulnerabilities
 */
function checkSQLInjection(filename, content, language) {
  const issues = [];
  const lines = content.split('\n');

  const sqlPatterns = {
    javascript: [
      /query\s*\([^)]*\+[^)]*\)/gi,
      /execute\s*\([^)]*\+[^)]*\)/gi,
      /`SELECT.*\$\{[^}]+\}`/gi
    ],
    python: [
      /execute\s*\([^)]*%[^)]*\)/gi,
      /execute\s*\([^)]*\.format\(/gi,
      /execute\s*\([^)]*f["'][^"']*\{/gi
    ],
    java: [
      /executeQuery\s*\([^)]*\+[^)]*\)/gi,
      /createStatement\s*\(\).*executeQuery/gi
    ]
  };

  const patterns = sqlPatterns[language] || [];

  lines.forEach((line, index) => {
    patterns.forEach(pattern => {
      if (pattern.test(line)) {
        issues.push({
          file: filename,
          line: index + 1,
          severity: 'critical',
          category: 'security',
          title: 'Potential SQL Injection',
          message: 'SQL query construction using string concatenation or formatting may lead to SQL injection',
          scanner: 'Security Scanner',
          suggestion: 'Use parameterized queries or prepared statements with bound parameters'
        });
      }
    });
  });

  return issues;
}

/**
 * Check for Cross-Site Scripting (XSS) vulnerabilities
 */
function checkXSS(filename, content, language) {
  const issues = [];
  const lines = content.split('\n');

  const xssPatterns = {
    javascript: [
      /innerHTML\s*=\s*[^;]+/gi,
      /document\.write\s*\(/gi,
      /\.html\s*\([^)]*\+[^)]*\)/gi,
      /dangerouslySetInnerHTML/gi
    ],
    python: [
      /render_template_string\s*\([^)]*%[^)]*\)/gi
    ]
  };

  const patterns = xssPatterns[language] || [];

  lines.forEach((line, index) => {
    patterns.forEach(pattern => {
      if (pattern.test(line)) {
        issues.push({
          file: filename,
          line: index + 1,
          severity: 'high',
          category: 'security',
          title: 'Potential XSS Vulnerability',
          message: 'Unsafe HTML rendering may lead to Cross-Site Scripting attacks',
          scanner: 'Security Scanner',
          suggestion: 'Sanitize user input and use safe rendering methods (e.g., textContent, DOMPurify)'
        });
      }
    });
  });

  return issues;
}

/**
 * Check for path traversal vulnerabilities
 */
function checkPathTraversal(filename, content, language) {
  const issues = [];
  const lines = content.split('\n');

  const pathPatterns = [
    /readFile\s*\([^)]*\+[^)]*\)/gi,
    /open\s*\([^)]*\+[^)]*\)/gi,
    /path\.join\s*\([^)]*req\.[^)]*\)/gi,
    /File\s*\([^)]*\+[^)]*\)/gi
  ];

  lines.forEach((line, index) => {
    pathPatterns.forEach(pattern => {
      if (pattern.test(line)) {
        issues.push({
          file: filename,
          line: index + 1,
          severity: 'high',
          category: 'security',
          title: 'Potential Path Traversal',
          message: 'File path constructed from user input may allow path traversal attacks',
          scanner: 'Security Scanner',
          suggestion: 'Validate and sanitize file paths, use allowlists, and avoid direct user input in file operations'
        });
      }
    });
  });

  return issues;
}

/**
 * Check for insecure randomness
 */
function checkInsecureRandomness(filename, content, language) {
  const issues = [];
  const lines = content.split('\n');

  const randomPatterns = {
    javascript: [/Math\.random\(\)/gi],
    python: [/random\.random\(\)/gi, /random\.randint\(/gi],
    java: [/new\s+Random\(\)/gi]
  };

  const patterns = randomPatterns[language] || [];

  lines.forEach((line, index) => {
    patterns.forEach(pattern => {
      if (pattern.test(line) && (line.includes('token') || line.includes('password') || line.includes('key'))) {
        issues.push({
          file: filename,
          line: index + 1,
          severity: 'high',
          category: 'security',
          title: 'Insecure Random Number Generation',
          message: 'Using non-cryptographic random number generator for security-sensitive operations',
          scanner: 'Security Scanner',
          suggestion: 'Use cryptographically secure random generators (crypto.randomBytes, secrets module, SecureRandom)'
        });
      }
    });
  });

  return issues;
}

/**
 * Check for weak cryptographic algorithms
 */
function checkWeakCrypto(filename, content, language) {
  const issues = [];
  const lines = content.split('\n');

  const weakAlgorithms = [
    { pattern: /\bMD5\b/gi, name: 'MD5' },
    { pattern: /\bSHA1\b/gi, name: 'SHA1' },
    { pattern: /\bDES\b/gi, name: 'DES' },
    { pattern: /\bRC4\b/gi, name: 'RC4' }
  ];

  lines.forEach((line, index) => {
    weakAlgorithms.forEach(({ pattern, name }) => {
      if (pattern.test(line)) {
        issues.push({
          file: filename,
          line: index + 1,
          severity: 'high',
          category: 'security',
          title: `Weak Cryptographic Algorithm: ${name}`,
          message: `${name} is cryptographically weak and should not be used`,
          scanner: 'Security Scanner',
          suggestion: 'Use strong algorithms like SHA-256, SHA-3, or AES-256'
        });
      }
    });
  });

  return issues;
}

/**
 * Check for command injection vulnerabilities
 */
function checkCommandInjection(filename, content, language) {
  const issues = [];
  const lines = content.split('\n');

  const commandPatterns = {
    javascript: [
      /exec\s*\([^)]*\+[^)]*\)/gi,
      /spawn\s*\([^)]*\+[^)]*\)/gi,
      /execSync\s*\([^)]*\+[^)]*\)/gi
    ],
    python: [
      /os\.system\s*\([^)]*\+[^)]*\)/gi,
      /subprocess\.call\s*\([^)]*\+[^)]*\)/gi,
      /subprocess\.Popen\s*\([^)]*\+[^)]*\)/gi
    ],
    java: [
      /Runtime\.getRuntime\(\)\.exec\s*\([^)]*\+[^)]*\)/gi
    ]
  };

  const patterns = commandPatterns[language] || [];

  lines.forEach((line, index) => {
    patterns.forEach(pattern => {
      if (pattern.test(line)) {
        issues.push({
          file: filename,
          line: index + 1,
          severity: 'critical',
          category: 'security',
          title: 'Potential Command Injection',
          message: 'Command execution with user input may lead to command injection',
          scanner: 'Security Scanner',
          suggestion: 'Avoid executing shell commands with user input. Use safe APIs or validate/sanitize input strictly'
        });
      }
    });
  });

  return issues;
}

/**
 * Check for insecure deserialization
 */
function checkInsecureDeserialization(filename, content, language) {
  const issues = [];
  const lines = content.split('\n');

  const deserializePatterns = {
    javascript: [/JSON\.parse\s*\([^)]*req\./gi],
    python: [/pickle\.loads\(/gi, /yaml\.load\s*\([^)]*Loader\s*=\s*yaml\.Loader/gi],
    java: [/ObjectInputStream/gi, /readObject\s*\(\)/gi]
  };

  const patterns = deserializePatterns[language] || [];

  lines.forEach((line, index) => {
    patterns.forEach(pattern => {
      if (pattern.test(line)) {
        issues.push({
          file: filename,
          line: index + 1,
          severity: 'high',
          category: 'security',
          title: 'Potential Insecure Deserialization',
          message: 'Deserializing untrusted data may lead to remote code execution',
          scanner: 'Security Scanner',
          suggestion: 'Validate data before deserialization, use safe deserializers, or avoid deserializing untrusted data'
        });
      }
    });
  });

  return issues;
}

/**
 * Check for XML External Entity (XXE) vulnerabilities
 */
function checkXXE(filename, content, language) {
  const issues = [];
  const lines = content.split('\n');

  const xxePatterns = {
    javascript: [/parseXML/gi, /DOMParser/gi],
    python: [/etree\.parse/gi, /etree\.fromstring/gi],
    java: [/DocumentBuilderFactory/gi, /SAXParserFactory/gi]
  };

  const patterns = xxePatterns[language] || [];

  lines.forEach((line, index) => {
    patterns.forEach(pattern => {
      if (pattern.test(line) && !line.includes('setFeature')) {
        issues.push({
          file: filename,
          line: index + 1,
          severity: 'high',
          category: 'security',
          title: 'Potential XXE Vulnerability',
          message: 'XML parsing without proper configuration may be vulnerable to XXE attacks',
          scanner: 'Security Scanner',
          suggestion: 'Disable external entity processing in XML parsers'
        });
      }
    });
  });

  return issues;
}

/**
 * Check for Server-Side Request Forgery (SSRF) vulnerabilities
 */
function checkSSRF(filename, content, language) {
  const issues = [];
  const lines = content.split('\n');

  const ssrfPatterns = [
    /fetch\s*\([^)]*req\./gi,
    /axios\s*\([^)]*req\./gi,
    /requests\.get\s*\([^)]*request\./gi,
    /URL\s*\([^)]*req\./gi
  ];

  lines.forEach((line, index) => {
    ssrfPatterns.forEach(pattern => {
      if (pattern.test(line)) {
        issues.push({
          file: filename,
          line: index + 1,
          severity: 'high',
          category: 'security',
          title: 'Potential SSRF Vulnerability',
          message: 'Making HTTP requests with user-controlled URLs may lead to SSRF attacks',
          scanner: 'Security Scanner',
          suggestion: 'Validate and sanitize URLs, use allowlists for allowed domains, and avoid direct user input in requests'
        });
      }
    });
  });

  return issues;
}

module.exports = {
  scan
};