
const WebSocket = require('ws');

const orderBooks = {};
const MAX_STREAMS_PER_WS = 100;

function connectToDepthStreams(symbols) {
    return new Promise((resolve) => {
        let openCount = 0;
        const chunks = [];
        for (let i = 0; i < symbols.length; i += MAX_STREAMS_PER_WS) {
            chunks.push(symbols.slice(i, i + MAX_STREAMS_PER_WS));
        }

        chunks.forEach((chunk, idx) => {
            const streams = chunk.map(s => `${s.toLowerCase()}@depth`).join('/');
            const ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);

            ws.on('message', (msg) => {
                try {
                    const parsed = JSON.parse(msg);
                    const stream = parsed.stream;
                    const symbol = stream.split('@')[0].toUpperCase();

                    const bids = parsed.data.bids.map(b => [parseFloat(b[0]), parseFloat(b[1])]);
                    const asks = parsed.data.asks.map(a => [parseFloat(a[0]), parseFloat(a[1])]);

                    orderBooks[symbol] = { bids, asks };
                } catch (_) {}
            });

            ws.on('open', () => {
                openCount++;
                console.log(`✅ WebSocket ${idx + 1} opened for ${chunk.length} symbols.`);
                if (openCount === chunks.length) resolve();
            });

            ws.on('error', () => {
                console.error(`❌ WebSocket ${idx + 1} connection error.`);
            });
        });

        console.log(`\n🔌 Connecting ${symbols.length} symbols in ${chunks.length} sockets...\n`);
    });
}

function getOrderBook() {
    return orderBooks;
}

module.exports = {
    connectToDepthStreams,
    getOrderBook
};
