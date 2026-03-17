import express from 'express';
import {
    getProfile,
    updateProfile,
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing,
    updateSettings,
    searchUsers,
    getSuggestedUsers,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/suggested', protect, getSuggestedUsers);
router.get('/search', searchUsers);
router.get('/:id', getProfile);
router.put('/:id', protect, updateProfile);
router.post('/:id/follow', protect, followUser);
router.post('/:id/unfollow', protect, unfollowUser);
router.get('/:id/followers', getFollowers);
router.get('/:id/following', getFollowing);
router.put('/:id/settings', protect, updateSettings);

export default router;
