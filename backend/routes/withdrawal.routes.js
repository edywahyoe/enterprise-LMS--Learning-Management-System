const express = require('express');
const router = express.Router();
const withdrawalController = require('../controllers/withdrawal.controller');
const { authenticateJWT, authorizeRoles } = require('../middlewares/auth.middleware');

// Endpoint untuk Mentor mengajukan penarikan
router.post('/withdraw', authenticateJWT, authorizeRoles('INSTRUCTOR'), withdrawalController.requestWithdrawal);

// Endpoint khusus Admin untuk approval data
router.put('/admin/process/:withdrawalId', authenticateJWT, authorizeRoles('ADMIN'), withdrawalController.processWithdrawalByAdmin);

module.exports = router;
