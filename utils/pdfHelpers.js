// সব generated document (ID card, Admit card, Invoice, Result card) এর জন্য common styling helpers
// এখানেই আমাদের ডিজাইন সিগনেচার "সীল কর্নার" মোটিফ আঁকা হয়

const COLORS = {
  primary: '#0B5D42',
  primaryDark: '#073D2C',
  accent: '#C99A3E',
  ink: '#17231D',
  paper: '#F7F6F0',
  border: '#D8D3C2',
  danger: '#B3432D',
};

// প্রতিটি ডকুমেন্টের কর্নারে একটি সীল/স্ট্যাম্প মোটিফ আঁকে - এটাই এই প্রজেক্টের ডিজাইন সিগনেচার
function drawSealCorner(doc, x, y, radius = 26) {
  doc.save();
  doc.circle(x, y, radius).lineWidth(1.4).stroke(COLORS.accent);
  doc.circle(x, y, radius - 5).lineWidth(0.6).stroke(COLORS.accent);
  doc.restore();
}

function drawDocumentHeader(doc, settings, { title, width }) {
  const collegeName = settings?.collegeName?.bn || settings?.collegeName?.en || 'শিক্ষা প্রতিষ্ঠান';
  doc
    .rect(0, 0, width, 74)
    .fill(COLORS.primary);
  doc
    .fillColor('#FFFFFF')
    .fontSize(16)
    .text(collegeName, 24, 16, { width: width - 48, align: 'center' });
  if (settings?.address) {
    doc.fontSize(8).fillColor('#E7F2ED').text(settings.address, 24, 40, { width: width - 48, align: 'center' });
  }
  doc
    .rect(0, 74, width, 22)
    .fill(COLORS.accent);
  doc
    .fillColor(COLORS.ink)
    .fontSize(10)
    .text(title, 0, 80, { width, align: 'center' });
  doc.fillColor(COLORS.ink);
  return 96; // পরবর্তী কন্টেন্ট শুরুর y position
}

function drawFooterNote(doc, y, width, note) {
  doc
    .moveTo(24, y)
    .lineTo(width - 24, y)
    .lineWidth(0.6)
    .stroke(COLORS.border);
  doc.fontSize(7).fillColor('#6B7A72').text(note, 24, y + 6, { width: width - 48, align: 'center' });
  doc.fillColor(COLORS.ink);
}

function drawSignatureLine(doc, x, y, width, label) {
  doc.moveTo(x, y).lineTo(x + width, y).lineWidth(0.8).stroke(COLORS.ink);
  doc.fontSize(8).fillColor(COLORS.ink).text(label, x, y + 4, { width, align: 'center' });
}

module.exports = { COLORS, drawSealCorner, drawDocumentHeader, drawFooterNote, drawSignatureLine };
