const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

router.post('/register', authController.registerLocal);
router.post('/login', authController.loginLocal);
router.post('/google', authController.googleLogin); // Hit endpoint ini dari frontend React

module.exports = router;
