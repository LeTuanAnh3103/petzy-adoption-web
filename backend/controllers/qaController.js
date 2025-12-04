const { Question } = require('../models/QA');
const Report = require('../models/Report');
const mongoose = require('mongoose');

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
      .populate('answers.author', 'name avatarUrl');
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Not found' });
    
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
    const question = new Question({
      title,
      content,
      tags,
      author: req.user.id,
      isApproved: false // moderation required
    });
    await question.save();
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
    const { content } = req.body;
    const question = await Question.findById(req.params.id);
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Not found' });
    const answer = {
      content,
      author: req.user.id,
      isApproved: true // auto-approved
    };
    question.answers.push(answer);
    await question.save();
    console.log('Answer added successfully, total answers:', question.answers.length);
    res.status(201).json(question);
  } catch (err) {
    console.error('Error answering question:', err);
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
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ msg: 'Question not found' });
    
    const answer = question.answers.id(req.params.aid);
    if (!answer) return res.status(404).json({ msg: 'Answer not found' });
    
    // Check if user is the author
    if (answer.author.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized' });
    }
    
    answer.remove();
    await question.save();
    res.json({ msg: 'Answer deleted' });
  } catch (err) {
    res.status(400).json({ msg: 'Invalid data' });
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
    const { status, adminNote } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, adminNote },
      { new: true }
    ).populate('reporter', 'name email').populate('questionId', 'title');
    
    res.json(report);
  } catch (err) {
    res.status(400).json({ msg: 'Invalid data' });
  }
};
