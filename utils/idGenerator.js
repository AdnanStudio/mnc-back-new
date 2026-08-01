// প্রতিটি ইউজার টাইপের জন্য ইউনিক আইডি জেনারেট করে, যেমন STU-2026-00001
const PREFIX = {
  student: 'STU',
  teacher: 'TCH',
  parent: 'PAR',
  staff: 'STF',
  librarian: 'LIB',
  accountant: 'ACC',
};

async function generateUniqueId(Model, role, fieldName = 'studentId') {
  const year = new Date().getFullYear();
  const count = await Model.countDocuments();
  const serial = String(count + 1).padStart(5, '0');
  let candidate = `${PREFIX[role] || 'USR'}-${year}-${serial}`;
  // race condition guard: যদি ইতিমধ্যে থাকে তাহলে সিরিয়াল বাড়িয়ে দেয়
  let exists = await Model.findOne({ [fieldName]: candidate });
  let bump = 1;
  while (exists) {
    const nextSerial = String(count + 1 + bump).padStart(5, '0');
    candidate = `${PREFIX[role] || 'USR'}-${year}-${nextSerial}`;
    exists = await Model.findOne({ [fieldName]: candidate });
    bump += 1;
  }
  return candidate;
}

module.exports = generateUniqueId;
