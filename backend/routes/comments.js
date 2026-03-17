import express from 'express';
import {
    addComment,
    getComments,
    updateComment,
    deleteComment,
} from '../controllers/commentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/:projectId/comments')
    .post(protect, addComment)
    .get(getComments);

router.route('/comments/:id')
    .put(protect, updateComment)
    .delete(protect, deleteComment);

export default router;
