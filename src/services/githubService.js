const { Octokit } = require('@octokit/rest');
const logger = require('../utils/logger');

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN
});

/**
 * Get list of files changed in a pull request
 */
async function getPRFiles(owner, repo, prNumber) {
  try {
    const { data: files } = await octokit.pulls.listFiles({
      owner,
      repo,
      pull_number: prNumber,
      per_page: 100
    });

    return files;
  } catch (error) {
    logger.error('Error fetching PR files:', error);
    throw error;
  }
}

/**
 * Get file content from repository
 */
async function getFileContent(owner, repo, path, ref) {
  try {
    const { data } = await octokit.repos.getContent({
      owner,
      repo,
      path,
      ref
    });

    // Decode base64 content
    const content = Buffer.from(data.content, 'base64').toString('utf-8');
    return content;
  } catch (error) {
    logger.error(`Error fetching file content for ${path}:`, error);
    throw error;
  }
}

/**
 * Post review comments on a pull request
 */
async function postReviewComments(owner, repo, prNumber, commitSha, scanResults) {
  try {
    const comments = scanResults.issues.map(issue => ({
      path: issue.file,
      line: issue.line,
      body: formatReviewComment(issue)
    }));

    // Create a review with comments
    await octokit.pulls.createReview({
      owner,
      repo,
      pull_number: prNumber,
      commit_id: commitSha,
      event: 'COMMENT',
      comments: comments
    });

    // Also post a summary comment
    await postSummaryComment(owner, repo, prNumber, scanResults);

  } catch (error) {
    logger.error('Error posting review comments:', error);
    throw error;
  }
}

/**
 * Post a summary comment with scan results
 */
async function postSummaryComment(owner, repo, prNumber, scanResults) {
  const summary = generateSummary(scanResults);
  
  try {
    await octokit.issues.createComment({
      owner,
      repo,
      issue_number: prNumber,
      body: summary
    });
  } catch (error) {
    logger.error('Error posting summary comment:', error);
    throw error;
  }
}

/**
 * Post a success comment when no issues are found
 */
async function postSuccessComment(owner, repo, prNumber) {
  const message = `## ✅ Code Scan Complete

No issues found! Your code looks good. 🎉

**Scanned:**
- Code quality and formatting
- Security vulnerabilities
- Best practices

Great job! 👍`;

  try {
    await octokit.issues.createComment({
      owner,
      repo,
      issue_number: prNumber,
      body: message
    });
  } catch (error) {
    logger.error('Error posting success comment:', error);
    throw error;
  }
}

/**
 * Post an error comment when scanning fails
 */
async function postErrorComment(owner, repo, prNumber, errorMessage) {
  const message = `## ⚠️ Code Scan Error

An error occurred while scanning your code:

\`\`\`
${errorMessage}
\`\`\`

Please check the logs or contact the administrator.`;

  try {
    await octokit.issues.createComment({
      owner,
      repo,
      issue_number: prNumber,
      body: message
    });
  } catch (error) {
    logger.error('Error posting error comment:', error);
  }
}

/**
 * Format a review comment for an issue
 */
function formatReviewComment(issue) {
  const severityEmoji = {
    critical: '🔴',
    high: '🟠',
    medium: '🟡',
    low: '🔵',
    info: 'ℹ️'
  };

  const emoji = severityEmoji[issue.severity] || 'ℹ️';

  return `${emoji} **${issue.category.toUpperCase()}** - ${issue.severity.toUpperCase()}

**${issue.title}**

${issue.message}

${issue.suggestion ? `\n**Suggestion:** ${issue.suggestion}` : ''}

---
*Detected by: ${issue.scanner}*`;
}

/**
 * Generate a summary of scan results
 */
function generateSummary(scanResults) {
  const { issues, stats } = scanResults;
  
  const severityCounts = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0
  };

  issues.forEach(issue => {
    severityCounts[issue.severity] = (severityCounts[issue.severity] || 0) + 1;
  });

  const summary = `## 🔍 Code Scan Results

**Total Issues Found:** ${issues.length}

### Severity Breakdown
- 🔴 Critical: ${severityCounts.critical}
- 🟠 High: ${severityCounts.high}
- 🟡 Medium: ${severityCounts.medium}
- 🔵 Low: ${severityCounts.low}
- ℹ️ Info: ${severityCounts.info}

### Files Scanned
- **Total Files:** ${stats.filesScanned}
- **JavaScript:** ${stats.javascript || 0}
- **Python:** ${stats.python || 0}
- **Java:** ${stats.java || 0}

### Categories
${Object.entries(stats.categories || {}).map(([cat, count]) => `- ${cat}: ${count}`).join('\n')}

---
*Automated code review by PR Code Scanner*`;

  return summary;
}

module.exports = {
  getPRFiles,
  getFileContent,
  postReviewComments,
  postSummaryComment,
  postSuccessComment,
  postErrorComment
};