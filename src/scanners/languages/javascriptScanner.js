const { ESLint } = require('eslint');
const logger = require('../../utils/logger');

/**
 * JavaScript/TypeScript code scanner
 */
async function scan(filename, content) {
  const issues = [];

  try {
    // Configure ESLint
    const eslint = new ESLint({
      useEslintrc: false,
      overrideConfig: {
        env: {
          browser: true,
          node: true,
          es2021: true
        },
        extends: ['eslint:recommended'],
        parserOptions: {
          ecmaVersion: 'latest',
          sourceType: 'module'
        },
        rules: {
          // Code quality rules
          'no-unused-vars': 'warn',
          'no-console': 'warn',
          'no-debugger': 'error',
          'no-eval': 'error',
          'no-implied-eval': 'error',
          'no-var': 'warn',
          'prefer-const': 'warn',
          'eqeqeq': ['warn', 'always'],
          'curly': ['warn', 'all'],
          'no-multi-spaces': 'warn',
          'no-trailing-spaces': 'warn',
          'semi': ['warn', 'always'],
          'quotes': ['warn', 'single'],
          'indent': ['warn', 2],
          
          // Security rules
          'no-new-func': 'error',
          'no-script-url': 'error',
          
          // Best practices
          'no-duplicate-imports': 'warn',
          'no-useless-return': 'warn',
          'prefer-arrow-callback': 'warn',
          'prefer-template': 'warn'
        }
      }
    });

    // Lint the code
    const results = await eslint.lintText(content, { filePath: filename });

    // Process results
    if (results && results.length > 0) {
      const result = results[0];
      
      result.messages.forEach(message => {
        issues.push({
          file: filename,
          line: message.line,
          column: message.column,
          severity: mapSeverity(message.severity),
          category: 'code-quality',
          title: message.ruleId || 'Linting Issue',
          message: message.message,
          scanner: 'ESLint',
          suggestion: getSuggestion(message.ruleId)
        });
      });
    }

    // Additional custom checks
    const customIssues = performCustomChecks(filename, content);
    issues.push(...customIssues);

  } catch (error) {
    logger.error(`Error scanning JavaScript file ${filename}:`, error);
  }

  return issues;
}

/**
 * Map ESLint severity to our severity levels
 */
function mapSeverity(eslintSeverity) {
  switch (eslintSeverity) {
    case 2: return 'high';
    case 1: return 'medium';
    default: return 'low';
  }
}

/**
 * Get suggestion for common ESLint rules
 */
function getSuggestion(ruleId) {
  const suggestions = {
    'no-unused-vars': 'Remove unused variables or prefix with underscore if intentionally unused',
    'no-console': 'Use a proper logging library instead of console.log',
    'no-debugger': 'Remove debugger statements before committing',
    'no-eval': 'Avoid using eval() as it poses security risks',
    'no-var': 'Use const or let instead of var',
    'prefer-const': 'Use const for variables that are never reassigned',
    'eqeqeq': 'Use === instead of == for strict equality comparison',
    'semi': 'Add semicolons at the end of statements',
    'quotes': 'Use single quotes for strings consistently'
  };

  return suggestions[ruleId] || 'Review and fix this issue';
}

/**
 * Perform custom checks beyond ESLint
 */
function performCustomChecks(filename, content) {
  const issues = [];
  const lines = content.split('\n');

  lines.forEach((line, index) => {
    const lineNumber = index + 1;

    // Check for TODO comments
    if (line.includes('TODO') || line.includes('FIXME')) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'low',
        category: 'maintenance',
        title: 'TODO/FIXME Comment',
        message: 'Found TODO or FIXME comment that should be addressed',
        scanner: 'Custom JavaScript Scanner',
        suggestion: 'Create a ticket or resolve the TODO item'
      });
    }

    // Check for hardcoded credentials patterns
    const credentialPatterns = [
      /password\s*=\s*['"][^'"]+['"]/i,
      /api[_-]?key\s*=\s*['"][^'"]+['"]/i,
      /secret\s*=\s*['"][^'"]+['"]/i,
      /token\s*=\s*['"][^'"]+['"]/i
    ];

    credentialPatterns.forEach(pattern => {
      if (pattern.test(line)) {
        issues.push({
          file: filename,
          line: lineNumber,
          severity: 'critical',
          category: 'security',
          title: 'Potential Hardcoded Credentials',
          message: 'Possible hardcoded credentials detected in code',
          scanner: 'Custom JavaScript Scanner',
          suggestion: 'Move credentials to environment variables or secure vault'
        });
      }
    });

    // Check for long lines (>120 characters)
    if (line.length > 120) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'low',
        category: 'style',
        title: 'Line Too Long',
        message: `Line exceeds 120 characters (${line.length} characters)`,
        scanner: 'Custom JavaScript Scanner',
        suggestion: 'Break long lines into multiple lines for better readability'
      });
    }
  });

  return issues;
}

module.exports = {
  scan
};