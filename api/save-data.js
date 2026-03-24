const { Redis } = require('@upstash/redis');

// Initialize Redis client using environment variables provided by Upstash integration
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});

module.exports = async function handler(req, res) {
  // Add CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const authHeader = req.headers.authorization;
  const password = authHeader ? authHeader.split(' ')[1] : '';
  const systemPassword = process.env.SYSTEM_PASSWORD || '101010'; // Read from ENV on Vercel

  if (password !== systemPassword) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { inventoryData, transactionHistory, palletCapacities } = req.body;

    // Save only provided parts of the state
    const promises = [];
    if (inventoryData !== undefined) {
      promises.push(redis.set('inventoryData', inventoryData));
    }
    if (transactionHistory !== undefined) {
      promises.push(redis.set('transactionHistory', transactionHistory));
    }
    if (palletCapacities !== undefined) {
      promises.push(redis.set('palletCapacities', palletCapacities));
    }

    await Promise.all(promises);

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error saving data:', error);
    res.status(500).json({ error: 'Failed to save data' });
  }
};
