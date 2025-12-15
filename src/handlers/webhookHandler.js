const { Octokit } = require('@octokit/rest');
const logger = require('../utils/logger');
const codeScanner = require('../scanners/codeScanner');
const githubService = require('../services/githubService');

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN
});

/**
 * Main webhook handler that processes GitHub events
 */
async function handleWebhook(event, payload) {
  try {
    // Handle pull request events
    if (event === 'pull_request') {
      await handlePullRequest(payload);
    }
    // Handle pull request review events
    else if (event === 'pull_request_review') {
      logger.info('Pull request review event received');
    }
    // Handle push events (optional)
    else if (event === 'push') {
      logger.info('Push event received');
    }
    else {
      logger.info(`Unhandled event type: ${event}`);
    }
  } catch (error) {
    logger.error('Error in webhook handler:', error);
    throw error;
  }
}

/**
 * Handle pull request events (opened, synchronize, reopened)
 */
async function handlePullRequest(payload) {
  const action = payload.action;
  
  // Only process opened, synchronize (new commits), and reopened PRs
  if (!['opened', 'synchronize', 'reopened'].includes(action)) {
    logger.info(`Skipping PR action: ${action}`);
    return;
  }

  const pr = payload.pull_request;
  const repo = payload.repository;
  
  logger.info(`Processing PR #${pr.number} in ${repo.full_name}`);
  logger.info(`PR Title: ${pr.title}`);
  logger.info(`Action: ${action}`);

  try {
    // Get the list of changed files in the PR
    const files = await githubService.getPRFiles(
      repo.owner.login,
      repo.name,
      pr.number
    );

    logger.info(`Found ${files.length} changed files`);

    // Scan the changed files
    const scanResults = await codeScanner.scanFiles(files, {
      owner: repo.owner.login,
      repo: repo.name,
      prNumber: pr.number,
      ref: pr.head.ref
    });

    // Post review comments on the PR
    if (scanResults.issues.length > 0) {
      await githubService.postReviewComments(
        repo.owner.login,
        repo.name,
        pr.number,
        pr.head.sha,
        scanResults
      );

      logger.info(`Posted ${scanResults.issues.length} review comments`);
    } else {
      // Post a success comment
      await githubService.postSuccessComment(
        repo.owner.login,
        repo.name,
        pr.number
      );
      
      logger.info('No issues found - posted success comment');
    }

  } catch (error) {
    logger.error('Error processing pull request:', error);
    
    // Post error comment on PR
    await githubService.postErrorComment(
      repo.owner.login,
      repo.name,
      pr.number,
      error.message
    );
  }
}

module.exports = {
  handleWebhook,
  handlePullRequest
};