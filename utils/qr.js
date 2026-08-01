const QRCode = require('qrcode');

async function makeQrBuffer(text) {
  return QRCode.toBuffer(text, { margin: 1, width: 200, color: { dark: '#17231D', light: '#FFFFFF' } });
}

module.exports = { makeQrBuffer };
