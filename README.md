# Redis/Memurai Rate Limiter Demo

## 📖 Overview
A simple **Node.js + Express + Redis/Memurai** project that demonstrates per‑user API rate limiting.  
Supports multiple users, tiered limits (Free vs Premium), and automatic reset via TTL.

---

## 🚀 Features
- Per‑user request tracking using API keys  
- Tiered limits: Free = 5 requests/min, Premium = 20 requests/min  
- Automatic reset after 60 seconds (TTL)  
- Frontend demo page with dropdown to test different users  
- Backend logs showing request count and TTL  

---

## 🛠️ Setup
1. Install dependencies:
   ```bash
   npm install express redis cors
2. Start Memurai:
   ```bash
   memurai-cli ping   # should return PONG
3. Run backend: 
   ```bash
   node src/index.js
4. Open frontend in browser:
   ```code
   http://localhost:3000/index.html

## 🧪 Testing
1. Select a user from the dropdown in the frontend:
    a. "demo-user-123" → Free user
    b. "premium-user-456" → Premium user
2. Click "Send Request" repeatedly:
    a. "Free user" → blocked after 5 requests
    b. "Premium user" → blocked after 20 requests
3. Watch backend logs in your terminal:
    You'll see logs like: 
    ```code
    Incoming API key: demo-user-123
    ✅ Allowed request from demo-user-123 (count: 3, plan: free, TTL: 57s left)
    ❌ Blocked request from demo-user-123 (plan: free, TTL: 42s left)
4. Check Memurai CLI to inspect Redis keys:
    ```bash
    keys *
    get rate_limit:demo-user-123
    ttl rate_limit:demo-user-123
