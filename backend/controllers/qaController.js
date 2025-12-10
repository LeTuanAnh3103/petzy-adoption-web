const { Question } = require('../models/QA');
const Report = require('../models/Report');
const mongoose = require('mongoose');
const { emitAdminNotification } = require('../utils/socketHelper');
const { sendNewAnswerNotification, sendNewReplyNotification } = require('../utils/emailService');

// Get all questions (with filter, pagination, tag)
exports.getQuestions = async (req, res) => {
  try {
    const { tag, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (tag) filter.tags = tag;
    filter.isApproved = true;
    const questions = await Question.find(filter)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('author', 'name avatarUrl');
    res.json(questions);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Admin: Get pending (unapproved) questions
exports.getPendingQuestions = async (req, res) => {
  try {
    const { tag, page = 1, limit = 10 } = req.query;
    const filter = { isApproved: false };
    if (tag) filter.tags = tag;
    const questions = await Question.find(filter)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('author', 'name avatarUrl');
    res.json(questions);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Get single question (with answers)
exports.getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('author', 'name avatarUrl')
      .populate('answers.author', 'name avatarUrl')
      .populate('answers.replies.author', 'name avatarUrl');
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Not found' });

    // Remove hidden answers from public view
    question.answers = question.answers.filter((a) => !a.isHidden);

    // Sort answers by upvotes (most voted first)
    question.answers.sort((a, b) => b.upvotes.length - a.upvotes.length);

    res.json(question);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Create question
exports.createQuestion = async (req, res) => {
  try {
    console.log('=== CREATE QUESTION ===');
    console.log('Body:', req.body);
    console.log('User:', req.user);
    const { title, content, tags } = req.body;
    
    // ✅ VALIDATION: Check required fields
    if (!title || !title.trim()) {
      return res.status(400).json({ msg: 'Title is required' });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ msg: 'Content is required' });
    }
    if (!tags || !Array.isArray(tags) || tags.length === 0) {
      return res.status(400).json({ msg: 'At least one tag is required' });
    }
    
    // ✅ VALIDATION: Check length limits
    if (title.length < 5) {
      return res.status(400).json({ msg: 'Title must be at least 5 characters' });
    }
    if (title.length > 200) {
      return res.status(400).json({ msg: 'Title cannot exceed 200 characters' });
    }
    if (content.length < 10) {
      return res.status(400).json({ msg: 'Content must be at least 10 characters' });
    }
    if (content.length > 5000) {
      return res.status(400).json({ msg: 'Content cannot exceed 5000 characters' });
    }
    
    const question = new Question({
      title: title.trim(),
      content: content.trim(),
      tags,
      author: req.user.id,
      isApproved: false // moderation required
    });
    await question.save();
    emitAdminNotification('new_pending_qa', {
      questionId: question._id,
      title: question.title,
      author: req.user?.name || 'User'
    });
    console.log('Question saved:', question._id);
    res.status(201).json(question);
  } catch (err) {
    console.error('Error creating question:', err);
    res.status(400).json({ msg: 'Invalid data', error: err.message });
  }
};

// Answer a question
exports.answerQuestion = async (req, res) => {
  try {
    console.log('=== ANSWER QUESTION ===');
    console.log('Body:', req.body);
    console.log('User:', req.user);
    console.log('Question ID:', req.params.id);
    const { content, subscribeEmail } = req.body;
    
    // ✅ VALIDATION: Check required fields
    if (!content || !content.trim()) {
      return res.status(400).json({ msg: 'Answer content is required' });
    }
    
    // ✅ VALIDATION: Check length limits
    if (content.length < 10) {
      return res.status(400).json({ msg: 'Answer must be at least 10 characters' });
    }
    if (content.length > 3000) {
      return res.status(400).json({ msg: 'Answer cannot exceed 3000 characters' });
    }
    
    const question = await Question.findById(req.params.id);
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Not found' });
    const answer = {
      content: content.trim(),
      author: req.user.id,
      isApproved: true // auto-approved
    };
    question.answers.push(answer);
    
    // Add user to subscribers if they checked the box and not already subscribed
    if (subscribeEmail && !question.subscribers.includes(req.user.id)) {
      question.subscribers.push(req.user.id);
    }
    
    await question.save();
    
    // Send email notifications to subscribers
    if (question.subscribers.length > 0) {
      const populatedQuestion = await Question.findById(req.params.id)
        .populate('author', 'name email')
        .populate('subscribers', 'name email');
      const answerAuthor = { _id: req.user.id, name: req.user.name, email: req.user.email };
      sendNewAnswerNotification(populatedQuestion, answerAuthor, populatedQuestion.subscribers);
    }
    
    console.log('Answer added successfully, total answers:', question.answers.length);
    res.status(201).json(question);
  } catch (err) {
    console.error('Error answering question:', err);
    res.status(400).json({ msg: 'Invalid data', error: err.message });
  }
};

// Reply to an answer
exports.replyToAnswer = async (req, res) => {
  try {
    const { content } = req.body;
    const question = await Question.findById(req.params.id);
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Question not found' });
    
    const answer = question.answers.id(req.params.aid);
    if (!answer) return res.status(404).json({ msg: 'Answer not found' });
    
    const reply = {
      content,
      author: req.user.id,
      createdAt: new Date()
    };
    
    answer.replies.push(reply);
    await question.save();
    
    // Re-populate to return proper data
    const updatedQuestion = await Question.findById(req.params.id)
      .populate('author', 'name avatarUrl')
      .populate('answers.author', 'name avatarUrl email')
      .populate('answers.replies.author', 'name avatarUrl');
    
    // Send email notification to answer author
    const replyWithAuthor = {
      content,
      author: { _id: req.user.id, name: req.user.name }
    };
    const answerAuthorData = updatedQuestion.answers.id(req.params.aid).author;
    sendNewReplyNotification(updatedQuestion, replyWithAuthor, answerAuthorData);
    
    res.status(201).json(updatedQuestion);
  } catch (err) {
    console.error('Error replying to answer:', err);
    res.status(400).json({ msg: 'Invalid data', error: err.message });
  }
};



// Upvote answer
exports.upvoteAnswer = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Not found' });
    const answer = question.answers.id(req.params.aid);
    if (!answer) return res.status(404).json({ msg: 'Answer not found' });
    if (!answer.upvotes.includes(req.user.id)) {
      answer.upvotes.push(req.user.id);
      await question.save();
    }
    res.json({ upvotes: answer.upvotes.length });
  } catch (err) {
    res.status(400).json({ msg: 'Invalid data' });
  }
};



// Edit answer
exports.editAnswer = async (req, res) => {
  try {
    const { content } = req.body;
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ msg: 'Question not found' });
    
    const answer = question.answers.id(req.params.aid);
    if (!answer) return res.status(404).json({ msg: 'Answer not found' });
    
    // Check if user is the author
    if (answer.author.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized' });
    }
    
    answer.content = content;
    await question.save();
    res.json(question);
  } catch (err) {
    res.status(400).json({ msg: 'Invalid data' });
  }
};

// Delete answer
exports.deleteAnswer = async (req, res) => {
  try {
    const questionId = req.params.id;
    const answerId = req.params.aid;

    // Ensure question exists first (lightweight projection)
    const question = await Question.findById(questionId).select('_id answers author');
    if (!question) return res.status(404).json({ msg: 'Question not found' });

    const answer = question.answers.id(answerId);
    if (!answer) return res.status(404).json({ msg: 'Answer not found' });

    // Check if user is the author
    if (answer.author.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized' });
    }

    // Use atomic pull to avoid validation on entire document
    const result = await Question.updateOne(
      { _id: questionId },
      { $pull: { answers: { _id: answerId } } }
    );

    if (result.modifiedCount === 0) {
      return res.status(400).json({ msg: 'Failed to delete answer' });
    }

    res.json({ msg: 'Answer deleted' });
  } catch (err) {
    console.error('Error deleting answer:', err);
    res.status(400).json({ msg: 'Invalid data', error: err.message });
  }
};

// Report answer
exports.reportAnswer = async (req, res) => {
  try {
    const { reason } = req.body;
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ msg: 'Question not found' });
    
    const answer = question.answers.id(req.params.aid);
    if (!answer) return res.status(404).json({ msg: 'Answer not found' });
    
    // Don't allow question author to report answers
    if (question.author.toString() === req.user.id) {
      return res.status(403).json({ msg: 'Question author cannot report answers' });
    }
    
    // Save report to database
    const report = new Report({
      type: 'answer',
      targetId: answer._id,
      questionId: question._id,
      reporter: req.user.id,
      reason,
      status: 'pending'
    });
    
    await report.save();
    emitAdminNotification('new_report', {
      reportId: report._id,
      reason: report.reason,
      reporter: req.user?.name || 'User',
      questionId: question._id
    });
    
    res.json({ msg: 'Report submitted successfully' });
  } catch (err) {
    console.error('Error reporting answer:', err);
    res.status(400).json({ msg: 'Invalid data' });
  }
};

// Moderation: Approve question/answer
exports.approveQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    res.json(question);
  } catch (err) {
    res.status(400).json({ msg: 'Invalid data' });
  }
};

// Admin: Get all reports
exports.getReports = async (req, res) => {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    
    const reports = await Report.find(filter)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('reporter', 'name email')
      .populate({
        path: 'questionId',
        select: 'title answers',
        populate: {
          path: 'answers.author',
          select: 'name'
        }
      });
    
    // Add answer content to each report
    const reportsWithAnswers = reports.map(report => {
      const reportObj = report.toObject();
      if (report.type === 'answer' && report.questionId) {
        const answer = report.questionId.answers.find(
          a => a._id.toString() === report.targetId.toString()
        );
        if (answer) {
          reportObj.answerContent = answer.content;
          reportObj.answerAuthor = answer.author;
        }
      }
      return reportObj;
    });
    
    res.json(reportsWithAnswers);
  } catch (err) {
    console.error('Error getting reports:', err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Admin: Update report status
exports.updateReportStatus = async (req, res) => {
  try {
    const { status, isViolation } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, isViolation },
      { new: true }
    ).populate('reporter', 'name email').populate('questionId', 'title answers');

    // If marking as violation, add isViolation flag to answer
    if (isViolation && report && report.type === 'answer') {
      const question = await Question.findById(report.questionId._id);
      if (question) {
        const answer = question.answers.id(report.targetId);
        if (answer) {
          answer.isViolation = true;
          await question.save();
        }
      }
    }

    res.json(report);
  } catch (err) {
    console.error('Error updating report:', err);
    res.status(400).json({ msg: 'Invalid data' });
  }
};
