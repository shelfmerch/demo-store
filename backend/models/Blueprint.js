const mongoose = require('mongoose');

const blueprintSchema = new mongoose.Schema({
    blueprintId: {
        type: Number,
        required: true,
        unique: true,
    },
    printProviderId: {
        type: Number,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    brand: String,
    model: String,
    images: [String],
    printAreas: {
        type: mongoose.Schema.Types.Mixed,
    },
    variants: [{
        id: Number,
        title: String,
        options: mongoose.Schema.Types.Mixed,
        placeholders: [{
            position: String,
            height: Number,
            width: Number
        }]
    }],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// module.exports = mongoose.model('Blueprint', blueprintSchema);
module.exports = mongoose.models.Blueprint || mongoose.model("Blueprint", blueprintSchema);