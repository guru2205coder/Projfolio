import express from 'express';
import {
    createProject,
    getProject,
    updateProject,
    deleteProject,
    getUserProjects,
    getFeed,
    searchProjects,
    likeProject,
    shareProject,
    viewProject,
    generateDescription,
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
    .get(searchProjects)
    .post(protect, createProject);

router.post('/generate-description', protect, generateDescription);

router.get('/feed', protect, getFeed);
router.get('/search', searchProjects);
router.get('/user/:userId', getUserProjects);

router.route('/:id')
    .get(getProject)
    .put(protect, updateProject)
    .delete(protect, deleteProject);

router.put('/:id/like', protect, likeProject);
router.put('/:id/share', protect, shareProject);
router.put('/:id/view', viewProject);

export default router;
