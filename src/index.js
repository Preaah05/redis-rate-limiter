const express = require('express');
const redis = require('redis');
const rateLimiter = require('./limiter');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());

// Create a single Redis/Memurai client
const client = redis.createClient({
  url: 'redis://127.0.0.1:6379'
});

client.on('error', (err) => console.error('Redis Client Error:', err));

async function startServer() {
  try {
    await client.connect();
    console.log('✅ Connected to Redis/Memurai');

    // Share the client with middleware
    app.locals.redis = client;

    // Serve static files (frontend UI)
    app.use(express.static(path.join(__dirname, '../public')));

    // Protect only the API route with the rate limiter
    app.get('/api', rateLimiter, (req, res) => {
      res.json({ allowed: true, message: "Welcome! You are within the limit." });
    });

    // Start server
    app.listen(3000, () => {
      console.log('🚀 Server running on http://localhost:3000');
    });
  } catch (err) {
    console.error('❌ Failed to connect to Redis:', err);
  }
}

startServer();
