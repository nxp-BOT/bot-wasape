process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const Groq = require('groq-sdk');
const chats = {};
const sharp = require('sharp');

// AQUÍ ESTÁ LA CLAVE OCULTA - ya no va pegada en el código
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        executablePath: process.platform === 'win32' 
            ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' 
            : '/usr/bin/chromium',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
    }
});
client.on('qr', qr => qrcode.generate(qr, { small: true }));
client.on('ready', () => console.log('¡NXP-BOT listo!'));

client.on('message_create', async msg => {
    try {
if (msg.fromMe) return;

const comando = msg.body.toLowerCase().trim();
if (comando === '/stiker' || comando === '/stickers' || comando === '/sticker' || comando === '/stikers') {
  if (!msg.hasMedia) {
    msg.reply('Mandame una foto o video con /stiker o /stickers para convertirlo en sticker');
    return;
  }
  const media = await msg.downloadMedia();
  await msg.reply(media, undefined, { sendMediaAsSticker: true });
  return;
}

        // Si es imagen
        if (msg.hasMedia) {
            const media = await msg.downloadMedia();
            // Solo si es imagen
            if (media.mimetype.startsWith('image')) {
let base64 = media.data;
let mime = media.mimetype;
if (mime === 'image/webp') {
  const buffer = Buffer.from(media.data, 'base64');
  const pngBuffer = await sharp(buffer).png().toBuffer();
  base64 = pngBuffer.toString('base64');
  mime = 'image/png';
}
                const textoUsuario = msg.body || '¿Qué hay en esta imagen? Respondé en español, corto, gracioso, máximo 1 líneas, sin datos de especies.';
                
                
const completion = await groq.chat.completions.create({
                    model: "qwen/qwen3.8-27b",
                    messages: [{ role: "system", content: "Sos un  hondureño, gracioso y directo. Respondé siempre corto, máximo 2 líneas, sin testamentos, con humor. No menciones a tu creador salvo que te pregunten quien te creo, si te preguntan decí que me creó NXOEPK. Si te preguntan quien es NXOEPK, quien es ese o quien es el, decí que es un estudiante de informática y sus redes son TikTok @nxoepk e Instagram @noepks." },
                        {
                            role: "user",
                            content: [
  { type: "text", text: textoUsuario },
  {
    type: "image_url",
    image_url: {
      url: `data:${mime};base64,${base64}`
    }
  }
]
                        }
                    ]
                });
                msg.reply(completion.choices[0].message.content);
                return;
            }
        }

        // Si es solo texto
        if (!msg.body) return;
        if (msg.body === '!ping') { msg.reply('pong 🏓'); return; }

        const completion = await groq.chat.completions.create({
            model: "qwen/qwen3.8-27b",
         messages: [{ role: "system", content: "Sos un hondureño, gracioso y directo. Respondé siempre corto, máximo 2 líneas, sin testamentos, con humor. No menciones a tu creador salvo que te pregunten quien te creo, si te preguntan decí que me creó NXOEPK. Si te preguntan quien es NXOEPK, quien es ese o quien es el, decí que es un estudiante de informática y sus redes son TikTok @nxoepk e Instagram @noepks. Nunca digas que te creo Alibaba, Tongyi Lab o Qwen." },
...(chats[msg.from] || []).slice(-10),
{ role: "user", content: msg.body }]});
        msg.reply(completion.choices[0].message.content);
if (!chats[msg.from]) chats[msg.from] = [];
chats[msg.from].push({ role: "user", content: msg.body });
chats[msg.from].push({ role: "assistant", content: completion.choices[0].message.content });

    } catch (e) {
        console.log(e);
msg.reply('Error real: ' + e.message);    }
});

client.initialize();