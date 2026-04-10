const Job = require('../models/Job');

const createJob = async (req, res, next) => {
  try {
    const { title, description, budget, skills } = req.body;

    if (!title || !description || budget === undefined) {
      res.status(400);
      throw new Error('Title, description, and budget are required.');
    }

    const job = await Job.create({
      title,
      description,
      budget,
      skills: skills || [],
      client: req.user._id,
    });

    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
};

const getJobs = async (req, res, next) => {
  try {
    const { status, mine, q } = req.query;

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (mine === 'true' && req.user.role === 'client') {
      filter.client = req.user._id;
    }

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ];
    }

    const jobs = await Job.find(filter)
      .populate('client', 'name email role')
      .populate('selectedFreelancer', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json(jobs);
  } catch (error) {
    next(error);
  }
};

const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('client', 'name email role')
      .populate(
        'selectedFreelancer',
        'name email role bio skills hourlyRate pastWork freelancerRatingAvg freelancerRatingCount'
      );

    if (!job) {
      res.status(404);
      throw new Error('Job not found.');
    }

    res.status(200).json(job);
  } catch (error) {
    next(error);
  }
};

const updateJob = async (req, res, next) => {
  try {
    const { title, description, budget, skills, status } = req.body;

    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error('Job not found.');
    }

    if (String(job.client) !== String(req.user._id)) {
      res.status(403);
      throw new Error('You can only update your own jobs.');
    }

    job.title = title ?? job.title;
    job.description = description ?? job.description;
    job.budget = budget ?? job.budget;
    job.skills = skills ?? job.skills;

    if (status && ['open', 'in-progress', 'completed'].includes(status)) {
      job.status = status;
    }

    const updated = await job.save();
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error('Job not found.');
    }

    const isOwner = String(job.client) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      res.status(403);
      throw new Error('Not allowed to delete this job.');
    }

    await job.deleteOne();
    res.status(200).json({ message: 'Job deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

const updateJobStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['open', 'in-progress', 'completed'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status value.');
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error('Job not found.');
    }

    if (String(job.client) !== String(req.user._id)) {
      res.status(403);
      throw new Error('You can only update status for your own jobs.');
    }

    job.status = status;
    const updated = await job.save();

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  updateJobStatus,
};
