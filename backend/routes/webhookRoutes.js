const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

router.post('/printify', webhookController.handlePrintifyWebhook);

module.exports = router;
