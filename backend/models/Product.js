const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    printifyProductId: {
        type: String,
        required: true,
        unique: true,
    },
    blueprintId: {
        type: Number,
        required: true,
    },
    providerId: {
        type: Number,
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    variants: [{
        id: Number,
        price: Number,
        is_enabled: Boolean,
    }],
    images: [String],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// module.exports = mongoose.model('Product', productSchema);
module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);