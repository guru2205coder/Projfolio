import express from 'express';
import {
    register, login, getMe, verifyEmail, forgotPassword, verifyResetOtp,
    resetPassword,
    googleLogin,
    updatePassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/verify-email', verifyEmail);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-otp', verifyResetOtp);
router.post('/reset-password', resetPassword);
router.put('/update-password', protect, updatePassword);
router.get('/me', protect, getMe);

export default router;
