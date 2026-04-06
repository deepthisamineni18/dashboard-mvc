const path = require('path');

module.exports = {
  PORT: process.env.PORT || 4000,
  DATA_ROOT: process.env.DATA_ROOT || '/data',
  MAX_SEARCH_RESULTS: 50,
};
