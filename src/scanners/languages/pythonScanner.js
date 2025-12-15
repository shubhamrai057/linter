const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const path = require('path');
const logger = require('../../utils/logger');

const execAsync = promisify(exec);

/**
 * Python code scanner using pylint and custom checks
 */
async function scan(filename, content) {
  const issues = [];

  try {
    // Create temporary file for pylint
    const tempDir = path.join(process.cwd(), 'temp');
    await fs.mkdir(tempDir, { recursive: true });
    
    const tempFile = path.join(tempDir, `temp_${Date.now()}.py`);
    await fs.writeFile(tempFile, content);

    try {
      // Run pylint
      const pylintIssues = await runPylint(tempFile, filename);
      issues.push(...pylintIssues);
    } catch (error) {
      logger.warn(`Pylint not available, using basic checks: ${error.message}`);
    }

    // Perform custom checks
    const customIssues = performCustomChecks(filename, content);
    issues.push(...customIssues);

    // Clean up temp file
    await fs.unlink(tempFile).catch(() => {});

  } catch (error) {
    logger.error(`Error scanning Python file ${filename}:`, error);
  }

  return issues;
}

/**
 * Run pylint on the file
 */
async function runPylint(tempFile, originalFilename) {
  const issues = [];

  try {
    // Run pylint with JSON output
    const { stdout } = await execAsync(
      `pylint --output-format=json --disable=C0111,C0103 "${tempFile}"`,
      { timeout: 30000 }
    );

    const results = JSON.parse(stdout);

    results.forEach(result => {
      issues.push({
        file: originalFilename,
        line: result.line,
        column: result.column,
        severity: mapPylintSeverity(result.type),
        category: mapPylintCategory(result.type),
        title: result.symbol || 'Pylint Issue',
        message: result.message,
        scanner: 'Pylint',
        suggestion: getPylintSuggestion(result.symbol)
      });
    });

  } catch (error) {
    // Pylint returns non-zero exit code when issues are found
    if (error.stdout) {
      try {
        const results = JSON.parse(error.stdout);
        results.forEach(result => {
          issues.push({
            file: originalFilename,
            line: result.line,
            column: result.column,
            severity: mapPylintSeverity(result.type),
            category: mapPylintCategory(result.type),
            title: result.symbol || 'Pylint Issue',
            message: result.message,
            scanner: 'Pylint',
            suggestion: getPylintSuggestion(result.symbol)
          });
        });
      } catch (parseError) {
        logger.debug('Could not parse pylint output');
      }
    }
  }

  return issues;
}

/**
 * Map pylint severity to our severity levels
 */
function mapPylintSeverity(pylintType) {
  const severityMap = {
    'error': 'high',
    'warning': 'medium',
    'refactor': 'low',
    'convention': 'low',
    'info': 'info'
  };

  return severityMap[pylintType] || 'medium';
}

/**
 * Map pylint type to our categories
 */
function mapPylintCategory(pylintType) {
  const categoryMap = {
    'error': 'code-quality',
    'warning': 'code-quality',
    'refactor': 'maintainability',
    'convention': 'style',
    'info': 'info'
  };

  return categoryMap[pylintType] || 'code-quality';
}

/**
 * Get suggestion for common pylint issues
 */
function getPylintSuggestion(symbol) {
  const suggestions = {
    'unused-import': 'Remove unused imports to keep code clean',
    'unused-variable': 'Remove unused variables or prefix with underscore',
    'undefined-variable': 'Define the variable before using it',
    'no-member': 'Check if the attribute exists on the object',
    'import-error': 'Ensure the module is installed and importable',
    'line-too-long': 'Break long lines into multiple lines',
    'trailing-whitespace': 'Remove trailing whitespace',
    'missing-docstring': 'Add docstrings to functions and classes',
    'invalid-name': 'Follow Python naming conventions (PEP 8)'
  };

  return suggestions[symbol] || 'Review and fix this issue';
}

/**
 * Perform custom checks beyond pylint
 */
function performCustomChecks(filename, content) {
  const issues = [];
  const lines = content.split('\n');

  lines.forEach((line, index) => {
    const lineNumber = index + 1;

    // Check for TODO/FIXME comments
    if (line.includes('TODO') || line.includes('FIXME')) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'low',
        category: 'maintenance',
        title: 'TODO/FIXME Comment',
        message: 'Found TODO or FIXME comment that should be addressed',
        scanner: 'Custom Python Scanner',
        suggestion: 'Create a ticket or resolve the TODO item'
      });
    }

    // Check for hardcoded credentials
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
          scanner: 'Custom Python Scanner',
          suggestion: 'Move credentials to environment variables or secure vault'
        });
      }
    });

    // Check for print statements (should use logging)
    if (/^\s*print\s*\(/.test(line) && !line.includes('#')) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'low',
        category: 'best-practices',
        title: 'Use Logging Instead of Print',
        message: 'Consider using logging module instead of print statements',
        scanner: 'Custom Python Scanner',
        suggestion: 'Replace print() with logging.info() or logging.debug()'
      });
    }

    // Check for bare except clauses
    if (/except\s*:/.test(line)) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'medium',
        category: 'best-practices',
        title: 'Bare Except Clause',
        message: 'Avoid bare except clauses, specify exception types',
        scanner: 'Custom Python Scanner',
        suggestion: 'Use specific exception types like "except ValueError:" or "except Exception as e:"'
      });
    }

    // Check for eval() usage
    if (/\beval\s*\(/.test(line)) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'critical',
        category: 'security',
        title: 'Dangerous eval() Usage',
        message: 'Using eval() is dangerous and can lead to code injection',
        scanner: 'Custom Python Scanner',
        suggestion: 'Use safer alternatives like ast.literal_eval() or json.loads()'
      });
    }

    // Check for line length (>120 characters)
    if (line.length > 120) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'low',
        category: 'style',
        title: 'Line Too Long',
        message: `Line exceeds 120 characters (${line.length} characters)`,
        scanner: 'Custom Python Scanner',
        suggestion: 'Break long lines into multiple lines for better readability'
      });
    }
  });

  return issues;
}

module.exports = {
  scan
};