const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Connect to Database
const connectDB = require('./config/db');
if (process.env.NODE_ENV !== 'test') {
    connectDB();
}

const app = express();

// Body parser
// We need raw payload for Printify webhook signature validation
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = buf;
    }
}));

// Enable CORS
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));


// Mount routers (we'll implement these next)
app.use('/api/v1', require('./routes/printifyRoutes'));
app.use('/api/webhooks', require('./routes/webhookRoutes'));

// Error handler
app.use((err, req, res, next) => {
    console.error('Error Details:', err.response?.data || err.stack);
    const errorMessage = err.response?.data ? JSON.stringify(err.response.data) : (err.message || 'Server Error');
    res.status(err.response?.status || 500).json({
        success: false,
        error: errorMessage
    });
});

module.exports = app;
