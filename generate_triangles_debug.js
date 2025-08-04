console.log("Starting debug triangle fetch...");

const axios = require('axios');

async function generateTriangles() {
  try {
    const response = await axios.get('https://api.binance.com/api/v3/exchangeInfo');
    const symbols = response.data.symbols.filter(s => s.status === 'TRADING');
    console.log(`✅ Fetched ${symbols.length} trading pairs`);

    // Print first 10 pairs for inspection
    symbols.slice(0, 10).forEach(s => {
      console.log(`${s.symbol}: ${s.baseAsset} -> ${s.quoteAsset}`);
    });
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

generateTriangles();
