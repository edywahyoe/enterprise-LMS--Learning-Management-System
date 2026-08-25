const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { authenticateJWT, authorizeRoles } = require('../middlewares/auth.middleware');

// Seluruh jalur kendali admin dilindungi ketat oleh JWT Guard dan pengecekan Role khusus 'ADMIN'
router.put('/admin/mentor-applications/:applicationId', authenticateJWT, authorizeRoles('ADMIN'), adminController.verifyMentorApplication);

module.exports = router;
