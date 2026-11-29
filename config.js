// BETVIP ROBOT - PRIVATE SERVER CONFIGURATION
// 1) Fill in the values between the quotes.
// 2) Save this file as config.js in the same folder as server.js.
// 3) Never paste your real bot token into index.html or share this file publicly.
// On Render, keep the Git repository PRIVATE if you deploy this file with your code.
// Render Environment Variables override values in this file.

module.exports = {
    // Telegram bot token from @BotFather (create a NEW token; revoke any exposed old token).
    TELEGRAM_BOT_TOKEN: '9013837087:AAELU9doaUUa7YzSAAr0zqj0h17USYiLbzM',

    // Your numeric Telegram user ID (not your @username).
    TELEGRAM_ADMIN_ID: '9040483654',

    // Optional: create the first web admin account on the first server startup.
    // Use a unique password with at least 12 characters. Leave both empty to skip auto-creation.
    ADMIN_USERNAME: '',
    ADMIN_PASSWORD: '',

    // Optional bank transfer display details.
    BANK_NAME: '',
    BANK_ACCOUNT: '',
    BANK_OWNER: '',

    // Database folder. On Render, use persistent storage and set this path accordingly.
    DATA_DIR: './data'
};
