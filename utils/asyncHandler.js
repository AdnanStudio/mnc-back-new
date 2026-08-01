// প্রতিটি controller কে try/catch দিয়ে না মুড়িয়ে, এই wrapper ব্যবহার করা হয়
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
