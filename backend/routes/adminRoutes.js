import express from 'express';
import { protect } from '../middleware/auth.js';
import { admin } from '../middleware/adminMiddleware.js';
import {
    getUsers,
    updateUserRole,
    deleteUser,
    getProjects,
    deleteProject,
    updateAboutContent,
    getAboutContent,
    getDashboardStats
} from '../controllers/adminController.js';

const router = express.Router();

// Public route for fetching about content
router.get('/about', getAboutContent);

// Admin routes (Protected + Admin only)
router.use(protect);
router.use(admin);

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/projects', getProjects);
router.delete('/projects/:id', deleteProject);
router.put('/about', updateAboutContent);

export default router;
