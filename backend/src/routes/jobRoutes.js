const express = require('express');
const {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  updateJobStatus,
} = require('../controllers/jobController');
const { getApplicationsForJob } = require('../controllers/applicationController');
const { getJobMessages, sendJobMessage } = require('../controllers/chatController');
const { createJobReview, getJobReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/', protect, getJobs);
router.post('/', protect, authorize('client'), createJob);
router.get('/:id', protect, getJobById);
router.put('/:id', protect, authorize('client'), updateJob);
router.delete('/:id', protect, deleteJob);
router.patch('/:id/status', protect, authorize('client'), updateJobStatus);
router.get('/:id/applications', protect, authorize('client', 'admin'), getApplicationsForJob);
router.get('/:id/messages', protect, getJobMessages);
router.post('/:id/messages', protect, sendJobMessage);
router.get('/:id/reviews', protect, getJobReviews);
router.post('/:id/reviews', protect, authorize('client'), createJobReview);

module.exports = router;
