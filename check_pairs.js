const axios = require('axios');

async function checkPairs() {
  try {
    const response = await axios.get('https://api.binance.com/api/v3/exchangeInfo');
    const pairs = response.data.symbols.filter(s => s.status === 'TRADING');
    console.log(`✅ Total trading pairs on Binance: ${pairs.length}\n`);

    // Optional: print the first 20 pairs
    pairs.slice(0, 20).forEach(pair => {
      console.log(`${pair.symbol} | ${pair.baseAsset} -> ${pair.quoteAsset}`);
    });

    // If you want, print all pairs (warning: very long!)
    // pairs.forEach(pair => console.log(pair.symbol));

  } catch (err) {
    console.error('Error fetching pairs:', err.message);
  }
}

checkPairs();
