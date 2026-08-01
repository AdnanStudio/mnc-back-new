// বাংলাদেশ শিক্ষাবোর্ড গ্রেডিং সিস্টেম (SSC/HSC স্ট্যান্ডার্ড স্কেল)
const SCALE = [
  { min: 80, letter: 'A+', point: 5.0 },
  { min: 70, letter: 'A', point: 4.0 },
  { min: 60, letter: 'A-', point: 3.5 },
  { min: 50, letter: 'B', point: 3.0 },
  { min: 40, letter: 'C', point: 2.0 },
  { min: 33, letter: 'D', point: 1.0 },
  { min: 0, letter: 'F', point: 0.0 },
];

function getGrade(percent) {
  const found = SCALE.find((s) => percent >= s.min);
  return found || SCALE[SCALE.length - 1];
}

// একাধিক বিষয়ের গড় থেকে GPA বের করে (কোনো বিষয়ে F থাকলে GPA 0.00)
function computeGPA(subjectResults) {
  if (!subjectResults.length) return 0;
  const hasFail = subjectResults.some((s) => s.grade === 'F');
  if (hasFail) return 0;
  const sum = subjectResults.reduce((acc, s) => acc + (s.gradePoint || 0), 0);
  return Number((sum / subjectResults.length).toFixed(2));
}

module.exports = { getGrade, computeGPA };
