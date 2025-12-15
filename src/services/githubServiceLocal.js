const fs = require('fs').promises;
const path = require('path');
const logger = require('../utils/logger');

/**
 * Local file system version of GitHub service for GitHub Actions
 * Reads files directly from the file system instead of GitHub API
 */

/**
 * Get file content from local file system
 */
async function getFileContent(owner, repo, filePath, ref) {
  try {
    // In GitHub Actions, files are already checked out
    const fullPath = path.join(process.cwd(), filePath);
    const content = await fs.readFile(fullPath, 'utf-8');
    return content;
  } catch (error) {
    logger.error(`Error reading file ${filePath}:`, error);
    throw error;
  }
}

module.exports = {
  getFileContent
};