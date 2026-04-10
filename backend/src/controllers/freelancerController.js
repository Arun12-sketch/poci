const User = require('../models/User');
const Review = require('../models/Review');

const getFreelancerProfile = async (req, res, next) => {
  try {
    const freelancer = await User.findById(req.params.id).select('-password');

    if (!freelancer || freelancer.role !== 'freelancer') {
      res.status(404);
      throw new Error('Freelancer not found.');
    }

    res.status(200).json(freelancer);
  } catch (error) {
    next(error);
  }
};

const updateMyFreelancerProfile = async (req, res, next) => {
  try {
    const { bio, skills, hourlyRate, pastWork } = req.body;

    const freelancer = await User.findById(req.user._id);
    if (!freelancer || freelancer.role !== 'freelancer') {
      res.status(403);
      throw new Error('Only freelancers can update freelancer profile.');
    }

    freelancer.bio = bio ?? freelancer.bio;
    freelancer.skills = Array.isArray(skills) ? skills : freelancer.skills;
    freelancer.hourlyRate = hourlyRate ?? freelancer.hourlyRate;

    if (Array.isArray(pastWork)) {
      freelancer.pastWork = pastWork.map((item) => ({
        title: item.title,
        description: item.description || '',
        projectUrl: item.projectUrl || '',
      }));
    }

    const updated = await freelancer.save();
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

const getFreelancerReviews = async (req, res, next) => {
  try {
    const freelancer = await User.findById(req.params.id).select('role');
    if (!freelancer || freelancer.role !== 'freelancer') {
      res.status(404);
      throw new Error('Freelancer not found.');
    }

    const reviews = await Review.find({ freelancer: req.params.id })
      .populate('reviewer', 'name role')
      .populate('job', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFreelancerProfile,
  updateMyFreelancerProfile,
  getFreelancerReviews,
};
