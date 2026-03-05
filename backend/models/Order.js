const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    printifyOrderId: {
        type: String,
        required: true,
        unique: true,
    },
    customerInfo: {
        firstName: String,
        lastName: String,
        email: String,
        phone: String,
        country: String,
        region: String,
        address1: String,
        address2: String,
        city: String,
        zip: String,
    },
    items: [{
        productId: String,
        variantId: Number,
        quantity: Number,
    }],
    status: {
        type: String,
        default: 'created',
    },
    rawWebhookData: {
        type: mongoose.Schema.Types.Mixed,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    }
});

// module.exports = mongoose.model('Order', orderSchema);
module.exports = mongoose.models.Order || mongoose.model("Order", orderSchema);