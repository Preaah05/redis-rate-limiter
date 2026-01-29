const WINDOW_SIZE_IN_SECONDS = 60;

// Different limits for different plans
const limits = {
  free: 5,
  premium: 20
};

async function rateLimiter(req, res, next) {
  try {
    const client = req.app.locals.redis; // shared client
    const apiKey = req.headers['x-api-key'];

    console.log("Incoming API key:", apiKey);

    if (!apiKey) {
      return res.status(401).json({ allowed: false, message: "Missing API key" });
    }

    // Decide plan based on API key naming convention
    const plan = apiKey.startsWith('premium') ? 'premium' : 'free';
    const MAX_REQUESTS = limits[plan];

    const key = `rate_limit:${apiKey}`;
    const currentCount = await client.get(key);

    if (currentCount) {
      if (parseInt(currentCount) >= MAX_REQUESTS) {
        const ttl = await client.ttl(key);
        console.log(`❌ Blocked request from ${apiKey} (plan: ${plan}, TTL: ${ttl}s left)`);
        return res.status(429).json({
          allowed: false,
          message: `Too many requests. Try again later. (${ttl}s until reset)`
        });
      } else {
        await client.incr(key);
        const ttl = await client.ttl(key);
        console.log(`✅ Allowed request from ${apiKey} (count: ${parseInt(currentCount) + 1}, plan: ${plan}, TTL: ${ttl}s left)`);
        return next();
      }
    } else {
      await client.set(key, 1, { EX: WINDOW_SIZE_IN_SECONDS });
      const ttl = await client.ttl(key);
      console.log(`✅ First request from ${apiKey} (plan: ${plan}, TTL: ${ttl}s left)`);
      return next();
    }
  } catch (err) {
    console.error("Rate limiter error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

module.exports = rateLimiter;
