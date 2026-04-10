const Job = require('../models/Job');
const Review = require('../models/Review');
const User = require('../models/User');

const createJobReview = async (req, res, next) => {
  try {
    const { id: jobId } = req.params;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      res.status(400);
      throw new Error('Rating must be between 1 and 5.');
    }

    const job = await Job.findById(jobId);
    if (!job) {
      res.status(404);
      throw new Error('Job not found.');
    }

    if (String(job.client) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Only the job owner can submit a review.');
    }

    if (job.status !== 'completed') {
      res.status(400);
      throw new Error('You can review only completed jobs.');
    }

    if (!job.selectedFreelancer) {
      res.status(400);
      throw new Error('No selected freelancer found for this job.');
    }

    const existing = await Review.findOne({ job: jobId, reviewer: req.user._id });
    if (existing) {
      res.status(409);
      throw new Error('You already reviewed this job.');
    }

    const review = await Review.create({
      job: jobId,
      reviewer: req.user._id,
      freelancer: job.selectedFreelancer,
      rating: Number(rating),
      comment: comment || '',
    });

    const stats = await Review.aggregate([
      { $match: { freelancer: job.selectedFreelancer } },
      {
        $group: {
          _id: '$freelancer',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    const avgRating = stats[0]?.avgRating || 0;
    const count = stats[0]?.count || 0;

    await User.findByIdAndUpdate(job.selectedFreelancer, {
      freelancerRatingAvg: Number(avgRating.toFixed(2)),
      freelancerRatingCount: count,
    });

    const populated = await Review.findById(review._id)
      .populate('reviewer', 'name role')
      .populate('freelancer', 'name role freelancerRatingAvg freelancerRatingCount');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

const getJobReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ job: req.params.id })
      .populate('reviewer', 'name role')
      .populate('freelancer', 'name role freelancerRatingAvg freelancerRatingCount')
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createJobReview,
  getJobReviews,
};
