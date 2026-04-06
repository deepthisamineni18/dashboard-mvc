// ── ENTRY POINT ONLY — see MVC layers below ───────────────────────────────
//   config/       → environment config
//   models/       → file system access (fileSystem.js) + data seeding (seeder.js)
//   controllers/  → request/response handlers (fileController.js)
//   routes/       → URL → controller mapping (fileRoutes.js)
//   middleware/   → 404 + error handling (errorHandler.js)
// ─────────────────────────────────────────────────────────────────────────
const express = require('express');
const cors = require('cors');
const { PORT } = require('./config');
const { seed } = require('./models/seeder');
const fileRoutes = require('./routes/fileRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

seed();

app.use('/api', fileRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => console.log(`[server] Test Report Dashboard running on port ${PORT}`));
