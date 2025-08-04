const Table = require('cli-table3');

function printTable(results) {
    const table = new Table({
        head: ['STEP A', 'SYMBOL A (PRICE)', 'STEP B', 'SYMBOL B (PRICE)', 'STEP C', 'SYMBOL C (PRICE)', 'RATE', 'NETPROFIT %', 'VOLUME']
    });

    for (const res of results) {
        table.push([
            res.dirA.toUpperCase(),
            res.stepA,
            res.dirB.toUpperCase(),
            res.stepB,
            res.dirC.toUpperCase(),
            res.stepC,
            res.rate,
            res.netProfit,
            res.volume
        ]);
    }

    console.clear();
    console.log(`🚀 Triangular Arbitrage Opportunities (Top 20 sorted by Net Profit)\n`);
    console.log(table.toString());
}

module.exports = { printTable };

