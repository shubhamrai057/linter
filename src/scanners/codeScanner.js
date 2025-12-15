const logger = require('../utils/logger');
const javascriptScanner = require('./languages/javascriptScanner');
const pythonScanner = require('./languages/pythonScanner');
const javaScanner = require('./languages/javaScanner');
const securityScanner = require('./securityScanner');

// Use local file service in GitHub Actions, otherwise use GitHub API
const isGitHubActions = process.env.GITHUB_ACTIONS === 'true';
const githubService = isGitHubActions
  ? require('../services/githubServiceLocal')
  : require('../services/githubService');

/**
 * Main code scanner that orchestrates scanning across different languages
 */
async function scanFiles(files, context) {
  const issues = [];
  const stats = {
    filesScanned: files.length,
    javascript: 0,
    python: 0,
    java: 0,
    categories: {}
  };

  logger.info(`Starting scan of ${files.length} files`);

  for (const file of files) {
    try {
      // Skip deleted files
      if (file.status === 'removed') {
        continue;
      }

      const fileExtension = getFileExtension(file.filename);
      const language = detectLanguage(fileExtension);

      if (!language) {
        logger.debug(`Skipping unsupported file: ${file.filename}`);
        continue;
      }

      logger.info(`Scanning ${file.filename} (${language})`);

      // Get file content
      let content;
      try {
        content = await githubService.getFileContent(
          context.owner,
          context.repo,
          file.filename,
          context.ref
        );
      } catch (error) {
        logger.warn(`Could not fetch content for ${file.filename}, using patch`);
        content = file.patch || '';
      }

      // Scan based on language
      let languageIssues = [];
      
      switch (language) {
        case 'javascript':
          languageIssues = await javascriptScanner.scan(file.filename, content);
          stats.javascript++;
          break;
        case 'python':
          languageIssues = await pythonScanner.scan(file.filename, content);
          stats.python++;
          break;
        case 'java':
          languageIssues = await javaScanner.scan(file.filename, content);
          stats.java++;
          break;
      }

      // Add language-specific issues
      issues.push(...languageIssues);

      // Run security scanner if enabled
      if (process.env.ENABLE_SECURITY_SCAN === 'true') {
        const securityIssues = await securityScanner.scan(file.filename, content, language);
        issues.push(...securityIssues);
      }

      // Update category stats
      languageIssues.forEach(issue => {
        stats.categories[issue.category] = (stats.categories[issue.category] || 0) + 1;
      });

    } catch (error) {
      logger.error(`Error scanning file ${file.filename}:`, error);
    }
  }

  logger.info(`Scan complete. Found ${issues.length} issues`);

  return {
    issues,
    stats
  };
}

/**
 * Get file extension from filename
 */
function getFileExtension(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

/**
 * Detect programming language from file extension
 */
function detectLanguage(extension) {
  const languageMap = {
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'javascript',
    'tsx': 'javascript',
    'mjs': 'javascript',
    'py': 'python',
    'pyw': 'python',
    'java': 'java',
    'kt': 'java',
    'kts': 'java'
  };

  return languageMap[extension] || null;
}

module.exports = {
  scanFiles
};