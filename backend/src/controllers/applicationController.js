const Application = require('../models/Application');
const Job = require('../models/Job');

const applyToJob = async (req, res, next) => {
  try {
    const { coverLetter, proposedAmount } = req.body;
    const { jobId } = req.params;

    if (!coverLetter || proposedAmount === undefined) {
      res.status(400);
      throw new Error('Cover letter and proposed amount are required.');
    }

    const job = await Job.findById(jobId);
    if (!job) {
      res.status(404);
      throw new Error('Job not found.');
    }

    if (job.status !== 'open') {
      res.status(400);
      throw new Error('Only open jobs can receive applications.');
    }

    if (String(job.client) === String(req.user._id)) {
      res.status(400);
      throw new Error('You cannot apply to your own job.');
    }

    const existing = await Application.findOne({
      job: jobId,
      freelancer: req.user._id,
    });

    if (existing) {
      res.status(409);
      throw new Error('You already applied to this job.');
    }

    const application = await Application.create({
      job: jobId,
      freelancer: req.user._id,
      coverLetter,
      proposedAmount,
    });

    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ freelancer: req.user._id })
      .populate({ path: 'job', populate: { path: 'client', select: 'name email' } })
      .sort({ createdAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    next(error);
  }
};

const getApplicationsForJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id);
    if (!job) {
      res.status(404);
      throw new Error('Job not found.');
    }

    const isOwner = String(job.client) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      res.status(403);
      throw new Error('You can only view applications for your own jobs.');
    }

    const applications = await Application.find({ job: id })
      .populate(
        'freelancer',
        'name email role bio skills hourlyRate pastWork freelancerRatingAvg freelancerRatingCount'
      )
      .sort({ createdAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    next(error);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!['accepted', 'rejected'].includes(status)) {
      res.status(400);
      throw new Error('Status must be accepted or rejected.');
    }

    const application = await Application.findById(id).populate('job');
    if (!application) {
      res.status(404);
      throw new Error('Application not found.');
    }

    const isOwner = String(application.job.client) === String(req.user._id);
    if (!isOwner) {
      res.status(403);
      throw new Error('You can only update applications for your own jobs.');
    }

    application.status = status;
    await application.save();

    if (status === 'accepted') {
      await Application.updateMany(
        {
          job: application.job._id,
          _id: { $ne: application._id },
          status: 'pending',
        },
        { $set: { status: 'rejected' } }
      );

      await Job.findByIdAndUpdate(application.job._id, {
        status: 'in-progress',
        selectedFreelancer: application.freelancer,
      });
    }

    if (status === 'rejected') {
      const acceptedCount = await Application.countDocuments({
        job: application.job._id,
        status: 'accepted',
      });

      if (acceptedCount === 0) {
        await Job.findByIdAndUpdate(application.job._id, {
          status: 'open',
          selectedFreelancer: null,
        });
      }
    }

    res.status(200).json(application);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getApplicationsForJob,
  updateApplicationStatus,
};
