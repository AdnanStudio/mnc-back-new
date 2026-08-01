// সার্চ, ফিল্টার, সর্ট এবং পেজিনেশন এর জন্য reusable helper class
class ApiFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
    this.filterQuery = {};
  }

  search(fields = []) {
    if (this.queryString.q && fields.length) {
      const regex = new RegExp(this.queryString.q.trim(), 'i');
      const or = fields.map((f) => ({ [f]: regex }));
      this.query = this.query.find({ $or: or });
      this.filterQuery.$or = or;
    }
    return this;
  }

  filter() {
    const excluded = ['q', 'page', 'limit', 'sort', 'fields'];
    const queryObj = { ...this.queryString };
    excluded.forEach((f) => delete queryObj[f]);
    // খালি স্ট্রিং ফিল্টার বাদ দেওয়া হচ্ছে
    Object.keys(queryObj).forEach((k) => {
      if (queryObj[k] === '' || queryObj[k] === undefined) delete queryObj[k];
    });
    if (Object.keys(queryObj).length) {
      this.query = this.query.find(queryObj);
      this.filterQuery = { ...this.filterQuery, ...queryObj };
    }
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      this.query = this.query.sort(this.queryString.sort.split(',').join(' '));
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  paginate() {
    const page = parseInt(this.queryString.page, 10) || 1;
    const limit = parseInt(this.queryString.limit, 10) || 20;
    const skip = (page - 1) * limit;
    this.query = this.query.skip(skip).limit(limit);
    this.page = page;
    this.limit = limit;
    return this;
  }
}

module.exports = ApiFeatures;
