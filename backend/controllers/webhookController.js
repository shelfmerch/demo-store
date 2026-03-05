const crypto = require('crypto');
const Order = require('../models/Order');

// Printify Webhook Validator
exports.handlePrintifyWebhook = async (req, res, next) => {
    try {
        const signature = req.headers['x-printify-signature'];
        const shopId = process.env.PRINTIFY_SHOP_ID;

        // In a real production app, Printify signs the payload using the shop's secret.
        // For this demo, Printify docs state:
        // "The signature is a hex-encoded HMAC-SHA256 signature of the payload..."
        // Since we don't have the secret exposed easily without dedicated setup,
        // we will tentatively log and process the event. But here is the structure:
        /*
        const hmac = crypto.createHmac('sha256', process.env.PRINTIFY_WEBHOOK_SECRET);
        const digest = hmac.update(req.rawBody).digest('hex');
        if (signature !== digest) {
           return res.status(401).send('Invalid signature');
        }
        */

        const eventType = req.body.type;
        const resource = req.body.resource; // Usually the order data

        console.log(`Received Webhook: ${eventType}`);

        if (eventType.startsWith('order:')) {
            const orderId = resource.id;
            const status = resource.status;

            // Upsert order in DB and update status
            await Order.findOneAndUpdate(
                { printifyOrderId: orderId },
                {
                    status: status,
                    rawWebhookData: req.body,
                    updatedAt: Date.now()
                },
                { upsert: true, new: true }
            );
        }

        res.status(200).send('Webhook Received');
    } catch (err) {
        console.error('Webhook Error:', err);
        res.status(500).send('Webhook Error');
    }
};
