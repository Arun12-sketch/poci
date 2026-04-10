const express = require('express');
const {
  applyToJob,
  getMyApplications,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/jobs/:jobId/applications', protect, authorize('freelancer'), applyToJob);
router.get('/applications/me', protect, authorize('freelancer'), getMyApplications);
router.patch('/applications/:id/status', protect, authorize('client'), updateApplicationStatus);

module.exports = router;
