const mongoose = require('mongoose');

const designSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false, // Optional for guest designs
    },
    blueprintId: {
        type: Number,
        required: true,
    },
    providerId: {
        type: Number,
        required: true,
    },
    placements: [{
        position: { type: String, required: true }, // e.g., 'front', 'back'
        elements: [{
            id: String,
            type: { type: String, enum: ['image', 'text'], required: true },
            x: Number,
            y: Number,
            width: Number,
            height: Number,
            scaleX: Number,
            scaleY: Number,
            rotation: Number,
            src: String, // For images
            text: String, // For text
            fill: String,
            fontFamily: String,
            fontSize: Number,
            printifyUploadId: String // ID from printify POST /uploads/images.json if applicable
        }],
        exportedImageId: { type: String }, // Stored Printify upload ID for the final composite image
        relativePlacementData: {
            x: Number,
            y: Number,
            scale: Number,
            angle: Number
        }
    }],
    thumbnailUrl: String,
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// module.exports = mongoose.model('Design', designSchema);
module.exports = mongoose.models.Design || mongoose.model("Design", designSchema);