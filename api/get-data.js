const { Redis } = require('@upstash/redis');

// Initialize Redis client using environment variables provided by Upstash integration
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});

module.exports = async function handler(req, res) {
  // Add CORS headers for testing if needed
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

  try {
    // Optional: Password protect the get endpoint to ensure only logged in users can read
    // const authHeader = req.headers.authorization;
    // const password = authHeader ? authHeader.split(' ')[1] : '';
    // const systemPassword = process.env.SYSTEM_PASSWORD || '101010';
    // if (password !== systemPassword) {
    //  return res.status(401).json({ error: 'Unauthorized' });
    // }

    const [inventoryData, transactionHistory, palletCapacities] = await Promise.all([
      redis.get('inventoryData'),
      redis.get('transactionHistory'),
      redis.get('palletCapacities')
    ]);

    res.status(200).json({
      inventoryData: inventoryData || [],
      transactionHistory: transactionHistory || [],
      palletCapacities: palletCapacities || {}
    });
  } catch (error) {
    console.error('Error fetching data:', error);
    res.status(500).json({ error: 'Failed to fetch data' });
  }
};
