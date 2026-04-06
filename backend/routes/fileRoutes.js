const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');

router.get('/list',     fileController.list);
router.get('/file',     fileController.readFile);
router.get('/stat',     fileController.stat);
router.get('/download', fileController.download);
router.get('/search',   fileController.search);

module.exports = router;
