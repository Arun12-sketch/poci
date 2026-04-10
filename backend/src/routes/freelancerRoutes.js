const express = require('express');
const {
  getFreelancerProfile,
  updateMyFreelancerProfile,
  getFreelancerReviews,
} = require('../controllers/freelancerController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/:id/profile', protect, getFreelancerProfile);
router.get('/:id/reviews', protect, getFreelancerReviews);
router.put('/me/profile', protect, authorize('freelancer'), updateMyFreelancerProfile);

module.exports = router;
