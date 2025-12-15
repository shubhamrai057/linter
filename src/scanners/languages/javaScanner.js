const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const path = require('path');
const logger = require('../../utils/logger');

const execAsync = promisify(exec);

/**
 * Java code scanner using checkstyle and custom checks
 */
async function scan(filename, content) {
  const issues = [];

  try {
    // Create temporary file for checkstyle
    const tempDir = path.join(process.cwd(), 'temp');
    await fs.mkdir(tempDir, { recursive: true });
    
    const tempFile = path.join(tempDir, `temp_${Date.now()}.java`);
    await fs.writeFile(tempFile, content);

    try {
      // Run checkstyle if available
      const checkstyleIssues = await runCheckstyle(tempFile, filename);
      issues.push(...checkstyleIssues);
    } catch (error) {
      logger.warn(`Checkstyle not available, using basic checks: ${error.message}`);
    }

    // Perform custom checks
    const customIssues = performCustomChecks(filename, content);
    issues.push(...customIssues);

    // Clean up temp file
    await fs.unlink(tempFile).catch(() => {});

  } catch (error) {
    logger.error(`Error scanning Java file ${filename}:`, error);
  }

  return issues;
}

/**
 * Run checkstyle on the file
 */
async function runCheckstyle(tempFile, originalFilename) {
  const issues = [];

  try {
    // Run checkstyle with XML output
    const { stdout } = await execAsync(
      `checkstyle -f xml "${tempFile}"`,
      { timeout: 30000 }
    );

    // Parse XML output (simplified - in production use proper XML parser)
    const errorMatches = stdout.matchAll(/<error[^>]*line="(\d+)"[^>]*severity="(\w+)"[^>]*message="([^"]+)"[^>]*source="([^"]+)"/g);

    for (const match of errorMatches) {
      const [, line, severity, message, source] = match;
      issues.push({
        file: originalFilename,
        line: parseInt(line),
        severity: mapCheckstyleSeverity(severity),
        category: mapCheckstyleCategory(source),
        title: extractRuleName(source),
        message: message,
        scanner: 'Checkstyle',
        suggestion: getCheckstyleSuggestion(source)
      });
    }

  } catch (error) {
    logger.debug('Checkstyle execution failed, using fallback checks');
  }

  return issues;
}

/**
 * Map checkstyle severity to our severity levels
 */
function mapCheckstyleSeverity(checkstyleSeverity) {
  const severityMap = {
    'error': 'high',
    'warning': 'medium',
    'info': 'low'
  };

  return severityMap[checkstyleSeverity.toLowerCase()] || 'medium';
}

/**
 * Map checkstyle source to our categories
 */
function mapCheckstyleCategory(source) {
  if (source.includes('naming')) return 'style';
  if (source.includes('whitespace') || source.includes('indentation')) return 'style';
  if (source.includes('javadoc')) return 'documentation';
  if (source.includes('coding')) return 'best-practices';
  if (source.includes('design')) return 'maintainability';
  return 'code-quality';
}

/**
 * Extract rule name from checkstyle source
 */
function extractRuleName(source) {
  const parts = source.split('.');
  return parts[parts.length - 1] || 'Checkstyle Issue';
}

/**
 * Get suggestion for common checkstyle issues
 */
function getCheckstyleSuggestion(source) {
  const suggestions = {
    'NamingConvention': 'Follow Java naming conventions (camelCase for variables, PascalCase for classes)',
    'WhitespaceAround': 'Add proper whitespace around operators and keywords',
    'Indentation': 'Use consistent indentation (typically 4 spaces)',
    'JavadocMethod': 'Add Javadoc comments to public methods',
    'MagicNumber': 'Extract magic numbers to named constants',
    'LineLength': 'Break long lines into multiple lines',
    'UnusedImports': 'Remove unused import statements'
  };

  for (const [key, value] of Object.entries(suggestions)) {
    if (source.includes(key)) {
      return value;
    }
  }

  return 'Review and fix this issue according to Java best practices';
}

/**
 * Perform custom checks beyond checkstyle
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
        scanner: 'Custom Java Scanner',
        suggestion: 'Create a ticket or resolve the TODO item'
      });
    }

    // Check for System.out.println (should use logging)
    if (/System\.out\.print/.test(line) && !line.includes('//')) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'low',
        category: 'best-practices',
        title: 'Use Logging Framework',
        message: 'Consider using a logging framework instead of System.out.println',
        scanner: 'Custom Java Scanner',
        suggestion: 'Replace System.out.println with logger.info() or logger.debug()'
      });
    }

    // Check for hardcoded credentials
    const credentialPatterns = [
      /password\s*=\s*"[^"]+"/i,
      /apiKey\s*=\s*"[^"]+"/i,
      /secret\s*=\s*"[^"]+"/i,
      /token\s*=\s*"[^"]+"/i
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
          scanner: 'Custom Java Scanner',
          suggestion: 'Move credentials to configuration files or environment variables'
        });
      }
    });

    // Check for empty catch blocks
    if (/catch\s*\([^)]+\)\s*\{\s*\}/.test(line)) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'medium',
        category: 'best-practices',
        title: 'Empty Catch Block',
        message: 'Empty catch block swallows exceptions',
        scanner: 'Custom Java Scanner',
        suggestion: 'Add proper exception handling or at least log the exception'
      });
    }

    // Check for SQL injection patterns
    if (/executeQuery\s*\([^)]*\+/.test(line) || /prepareStatement\s*\([^)]*\+/.test(line)) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'critical',
        category: 'security',
        title: 'Potential SQL Injection',
        message: 'String concatenation in SQL query may lead to SQL injection',
        scanner: 'Custom Java Scanner',
        suggestion: 'Use PreparedStatement with parameterized queries'
      });
    }

    // Check for deprecated @SuppressWarnings("all")
    if (/@SuppressWarnings\s*\(\s*"all"\s*\)/.test(line)) {
      issues.push({
        file: filename,
        line: lineNumber,
        severity: 'medium',
        category: 'best-practices',
        title: 'Overly Broad Warning Suppression',
        message: '@SuppressWarnings("all") suppresses all warnings',
        scanner: 'Custom Java Scanner',
        suggestion: 'Suppress only specific warnings that are necessary'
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
        scanner: 'Custom Java Scanner',
        suggestion: 'Break long lines into multiple lines for better readability'
      });
    }

    // Check for magic numbers
    const magicNumberPattern = /\b\d{2,}\b/;
    if (magicNumberPattern.test(line) && !line.includes('//') && !line.includes('final')) {
      const match = line.match(magicNumberPattern);
      if (match && parseInt(match[0]) > 1) {
        issues.push({
          file: filename,
          line: lineNumber,
          severity: 'low',
          category: 'maintainability',
          title: 'Magic Number',
          message: `Magic number ${match[0]} should be extracted to a named constant`,
          scanner: 'Custom Java Scanner',
          suggestion: 'Define a constant with a meaningful name'
        });
      }
    }
  });

  return issues;
}

module.exports = {
  scan
};