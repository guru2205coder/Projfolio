import express from 'express';
import {
    requestContribution,
    getContributions,
    updateContributionStatus,
} from '../controllers/contributionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/:projectId/contributions')
    .post(protect, requestContribution)
    .get(getContributions);

router.put('/contributions/:id/status', protect, updateContributionStatus);

export default router;
