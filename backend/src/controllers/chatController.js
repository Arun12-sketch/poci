const Job = require('../models/Job');
const Message = require('../models/Message');

const canAccessJobChat = (job, user) => {
  if (!job || !user) return false;

  const isAdmin = user.role === 'admin';
  const isClientOwner = String(job.client) === String(user._id);
  const isSelectedFreelancer =
    job.selectedFreelancer && String(job.selectedFreelancer) === String(user._id);

  return isAdmin || isClientOwner || isSelectedFreelancer;
};

const getJobMessages = async (req, res, next) => {
  try {
    const { id: jobId } = req.params;

    const job = await Job.findById(jobId).select('client selectedFreelancer');
    if (!job) {
      res.status(404);
      throw new Error('Job not found.');
    }

    if (!canAccessJobChat(job, req.user)) {
      res.status(403);
      throw new Error('Chat is available only for the project client and selected freelancer.');
    }

    const messages = await Message.find({ job: jobId })
      .populate('sender', 'name role')
      .sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    next(error);
  }
};

const sendJobMessage = async (req, res, next) => {
  try {
    const { id: jobId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      res.status(400);
      throw new Error('Message text is required.');
    }

    const job = await Job.findById(jobId).select('client selectedFreelancer');
    if (!job) {
      res.status(404);
      throw new Error('Job not found.');
    }

    if (!canAccessJobChat(job, req.user)) {
      res.status(403);
      throw new Error('Chat is available only for the project client and selected freelancer.');
    }

    const message = await Message.create({
      job: jobId,
      sender: req.user._id,
      text: text.trim(),
    });

    const populatedMessage = await Message.findById(message._id).populate('sender', 'name role');

    res.status(201).json(populatedMessage);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobMessages,
  sendJobMessage,
};
