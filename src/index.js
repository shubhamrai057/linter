const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');
require('dotenv').config();

const webhookHandler = require('./handlers/webhookHandler');
const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to verify GitHub webhook signature
const verifyGitHubSignature = (req, res, next) => {
  const signature = req.headers['x-hub-signature-256'];
  const secret = process.env.GITHUB_WEBHOOK_SECRET;

  if (!signature || !secret) {
    logger.warn('Missing signature or secret');
    return res.status(401).send('Unauthorized');
  }

  const hmac = crypto.createHmac('sha256', secret);
  const digest = 'sha256=' + hmac.update(JSON.stringify(req.body)).digest('hex');

  if (signature !== digest) {
    logger.warn('Invalid signature');
    return res.status(401).send('Unauthorized');
  }

  next();
};

// Middleware
app.use(bodyParser.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// GitHub webhook endpoint
app.post('/webhook', verifyGitHubSignature, async (req, res) => {
  const event = req.headers['x-github-event'];
  const payload = req.body;

  logger.info(`Received ${event} event`);

  try {
    // Acknowledge receipt immediately
    res.status(200).send('Webhook received');

    // Process webhook asynchronously
    await webhookHandler.handleWebhook(event, payload);
  } catch (error) {
    logger.error('Error processing webhook:', error);
  }
});

// Start server
app.listen(PORT, () => {
  logger.info(`PR Code Scanner server running on port ${PORT}`);
  logger.info(`Webhook endpoint: http://localhost:${PORT}/webhook`);
});

module.exports = app;