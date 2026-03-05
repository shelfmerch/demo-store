const mongoose = require('mongoose');

const uploadSchema = new mongoose.Schema({
    uploadId: {
        type: String,
        required: true,
        unique: true,
    },
    fileName: {
        type: String,
        required: true,
    },
    url: {
        type: String,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// module.exports = mongoose.model('Upload', uploadSchema);
module.exports = mongoose.models.Upload || mongoose.model("Upload", uploadSchema);