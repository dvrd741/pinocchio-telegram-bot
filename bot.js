const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL;

if (!BOT_TOKEN || !WEBAPP_URL) {
  console.error('Hiányzik a BOT_TOKEN vagy a WEBAPP_URL!');
  process.exit(1);
}

const apiUrl = `https://api.telegram.org/bot${BOT_TOKEN}`;
let offset = 0;

async function poll() {
  console.log('Bot elindult és figyeli a /start üzeneteket...');
  while (true) {
    try {
      const res = await fetch(`${apiUrl}/getUpdates?timeout=30&offset=${offset}`);
      const data = await res.json();

      for (const update of data.result || []) {
        offset = update.update_id + 1;
        const msg = update.message;
        if (msg?.text?.startsWith('/start')) {
          await fetch(`${apiUrl}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: msg.chat.id,
              text: 'Nyisd meg a boltot:',
              reply_markup: {
                inline_keyboard: [
                  [{ text: 'Open Pinocchio Store', web_app: { url: WEBAPP_URL } }]
                ]
              }
            })
          });
        }
      }
    } catch (err) {
      console.error('Hiba:', err.message);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

poll();