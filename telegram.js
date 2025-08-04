const TelegramBot = require('node-telegram-bot-api');
const config = require('./config.json');

let bot = null;

if (config.telegram.enabled && config.telegram.token) {
  bot = new TelegramBot(config.telegram.token, { polling: false });
}

function sendTelegramAlert(message) {
  if (bot && config.telegram.chatId) {
    bot.sendMessage(config.telegram.chatId, message, { parse_mode: 'HTML' }).catch(console.error);
  }
}

module.exports = { sendTelegramAlert };
