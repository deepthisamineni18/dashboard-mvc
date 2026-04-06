// Central error handler — must have 4 params for Express to treat it as error middleware
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(`[error] ${req.method} ${req.path} →`, err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
}

function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
}

module.exports = { errorHandler, notFound };
