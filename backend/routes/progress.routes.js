const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progress.controller');
const { authenticateJWT } = require('../middlewares/auth.middleware');

// Seluruh modul progress wajib dilindungi oleh AuthGuard JWT
router.post('/complete-lesson', authenticateJWT, progressController.markLessonAsComplete);
router.get('/course/:courseId', authenticateJWT, progressController.getCourseProgress);

module.exports = router;
