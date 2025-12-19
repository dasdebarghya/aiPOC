const mongoose = require('mongoose');

const connect = async (uri) => {
  await mongoose.connect(uri, { dbName: 'case_mgmt' });
  console.log('MongoDB connected');
};

module.exports = connect;
