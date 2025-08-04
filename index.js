const fs = require('fs');
const { connectToDepthStreams, getOrderBook } = require('./utils');
const { printTable } = require('./display');
const { sendTelegramAlert } = require('./telegram');
const config = require('./config.json');
const TRIANGLES = JSON.parse(fs.readFileSync('triangles.json'));
const BLACKLIST = JSON.parse(fs.readFileSync('blacklist.json'));

const SYMBOLS = [...new Set(TRIANGLES.flatMap(t => [t.stepA, t.stepB, t.stepC]))];
let skippedCount = 0;

function simulateTrade(step, dir, amount, orderBook) {
    const book = orderBook[step];
    if (!book || !book.bids || !book.asks) return null;

    const side = dir === 'forward' ? 'asks' : 'bids';
    const levels = book[side];
    let remaining = amount;
    let result = 0;
    const fee = 0.001;

    for (const [price, qty] of levels) {
        const tradeQty = dir === 'forward' ? qty : qty * price;
        const canUse = Math.min(remaining, tradeQty);
        const fill = dir === 'forward' ? canUse / price : canUse * price;

        result += fill * (1 - fee);
        remaining -= canUse;
        if (remaining <= 0) break;
    }

    return remaining > 0 ? null : result;
}

function isBlacklisted(triangle) {
    return [triangle.stepA, triangle.stepB, triangle.stepC].some(symbol =>
        BLACKLIST.some(bad => symbol.includes(bad))
    );
}

function calculateArbitrage(orderBooks, triangle, startAmount) {
    const { stepA, dirA, stepB, dirB, stepC, dirC } = triangle;
    if (isBlacklisted(triangle)) return null;

    let amtA = simulateTrade(stepA, dirA, startAmount, orderBooks);
    if (amtA == null) return null;

    let amtB = simulateTrade(stepB, dirB, amtA, orderBooks);
    if (amtB == null) return null;

    let finalAmount = simulateTrade(stepC, dirC, amtB, orderBooks);
    if (finalAmount == null) return null;

    const rate = finalAmount / startAmount;
    const netProfit = ((rate - 1) * 100);
    return {
        ...triangle,
        rate: rate.toFixed(6),
        netProfit: netProfit.toFixed(2),
        volume: startAmount.toFixed(2)
    };
}

async function main() {
    await connectToDepthStreams(SYMBOLS);
    console.log(`⏳ Waiting 8 seconds for order books to fill...`);
    await new Promise(res => setTimeout(res, 8000));

    setInterval(() => {
        const orderBooks = getOrderBook();
        const results = [];
        skippedCount = 0;

        for (const triangle of TRIANGLES) {
            const result = calculateArbitrage(orderBooks, triangle, config.capital);
            if (result) {
                results.push(result);

                if (
                    config.botMode &&
                    config.telegram.enabled &&
                    parseFloat(result.netProfit) >= config.profitThreshold
                ) {
                    const msg = `💹 <b>Arbitrage Opportunity</b>\n`
                        + `STEP A: ${result.dirA.toUpperCase()} ${result.stepA}\n`
                        + `STEP B: ${result.dirB.toUpperCase()} ${result.stepB}\n`
                        + `STEP C: ${result.dirC.toUpperCase()} ${result.stepC}\n`
                        + `Rate: ${result.rate}\n`
                        + `Net Profit: ${result.netProfit}%\n`
                        + `Volume: ${result.volume}`;
                    sendTelegramAlert(msg);
                }
            } else {
                skippedCount++;
            }
        }

        const top = results.sort((a, b) => b.netProfit - a.netProfit).slice(0, 20);

        if (top.length === 0) {
            console.log(`\nNo opportunities found.\nSkipped ${skippedCount} triangle paths due to missing or blacklisted data.`);
        } else {
            printTable(top);
            console.log(`\nSkipped ${skippedCount} triangle paths due to missing or blacklisted data.\n`);
        }
    }, 5000);
}

main();

