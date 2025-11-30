const { Question } = require('../models/QA');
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
      .populate('author', 'name');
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
      .populate('author', 'name');
    res.json(questions);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Get single question (with answers)
exports.getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('author', 'name')
      .populate('answers.author', 'name');
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Not found' });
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
    const { content } = req.body;
    const question = await Question.findById(req.params.id);
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Not found' });
    const answer = {
      content,
      author: req.user.id,
      isApproved: false // moderation required
    };
    question.answers.push(answer);
    await question.save();
    res.status(201).json(question);
  } catch (err) {
    res.status(400).json({ msg: 'Invalid data' });
  }
};

// Upvote question
exports.upvoteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Not found' });
    if (!question.upvotes.includes(req.user.id)) {
      question.upvotes.push(req.user.id);
      await question.save();
    }
    res.json({ upvotes: question.upvotes.length });
  } catch (err) {
    res.status(400).json({ msg: 'Invalid data' });
  }
};

// Upvote answer
exports.upvoteAnswer = async (req, res) => {
  try {
    const question = await Question.findById(req.params.qid);
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Not found' });
    const answer = question.answers.id(req.params.aid);
    if (!answer || !answer.isApproved) return res.status(404).json({ msg: 'Answer not found' });
    if (!answer.upvotes.includes(req.user.id)) {
      answer.upvotes.push(req.user.id);
      await question.save();
    }
    res.json({ upvotes: answer.upvotes.length });
  } catch (err) {
    res.status(400).json({ msg: 'Invalid data' });
  }
};

// Mark best answer
exports.markBestAnswer = async (req, res) => {
  try {
    const question = await Question.findById(req.params.qid);
    if (!question || !question.isApproved) return res.status(404).json({ msg: 'Not found' });
    const answer = question.answers.id(req.params.aid);
    if (!answer || !answer.isApproved) return res.status(404).json({ msg: 'Answer not found' });
    question.bestAnswer = answer._id;
    answer.isBest = true;
    await question.save();
    res.json({ bestAnswer: answer._id });
  } catch (err) {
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
exports.approveAnswer = async (req, res) => {
  try {
    const question = await Question.findById(req.params.qid);
    if (!question) return res.status(404).json({ msg: 'Not found' });
    const answer = question.answers.id(req.params.aid);
    if (!answer) return res.status(404).json({ msg: 'Answer not found' });
    answer.isApproved = true;
    await question.save();
    res.json(answer);
  } catch (err) {
    res.status(400).json({ msg: 'Invalid data' });
  }
};
