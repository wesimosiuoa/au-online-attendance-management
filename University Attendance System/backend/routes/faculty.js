const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const Attendance = require('../models/attendance');
const Marks = require('../models/marks');
const Section = require('../models/section');
const User = require('../models/user');
const Assignment = require('../models/assignment');

// Mark attendance
router.post('/attendance', authenticate, authorize('faculty'), async (req, res) => {
  try {
    const { sectionId, subjectId, date, period, attendance } = req.body;

    const attendanceRecords = await Promise.all(
      attendance.map(async (record) => {
        const attendanceRecord = new Attendance({
          student: record.studentId,
          subject: subjectId,
          section: sectionId,
          faculty: req.user._id,
          date: new Date(date),
          period,
          status: record.status
        });

        return attendanceRecord.save();
      })
    );

    res.json(attendanceRecords);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Submit internal marks
router.post('/marks', authenticate, authorize('faculty'), async (req, res) => {
  try {
    const { studentId, subjectId, sectionId, internalMarks, assignments, examType } = req.body;

    const marks = new Marks({
      student: studentId,
      subject: subjectId,
      section: sectionId,
      faculty: req.user._id,
      internalMarks,
      assignments,
      examType,
      semester: req.body.semester
    });

    await marks.save();
    res.status(201).json(marks);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get faculty's sections
router.get('/my-sections', authenticate, authorize('faculty'), async (req, res) => {
  try {
    const sections = await Section.find({
      'subjects.faculty': req.user._id
    })
    .populate('subjects.subject')
    .populate('students');

    res.json(sections);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get attendance records for a section and subject
router.get('/attendance/:sectionId/:subjectId', authenticate, authorize('faculty'), async (req, res) => {
  try {
    const attendance = await Attendance.find({
      section: req.params.sectionId,
      subject: req.params.subjectId,
      faculty: req.user._id
    })
    .populate('student')
    .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get marks submitted by faculty
router.get('/marks/:sectionId/:subjectId', authenticate, authorize('faculty'), async (req, res) => {
  try {
    const marks = await Marks.find({
      section: req.params.sectionId,
      subject: req.params.subjectId,
      faculty: req.user._id
    })
    .populate('student')
    .sort({ createdAt: -1 });

    res.json(marks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create assignment
router.post('/assignments', authenticate, authorize('faculty'), async (req, res) => {
  try {
    const { title, description, subjectId, sectionId, dueDate, maxMarks } = req.body;

    const assignment = new Assignment({
      title,
      description,
      subject: subjectId,
      section: sectionId,
      faculty: req.user._id,
      dueDate: new Date(dueDate),
      maxMarks
    });

    await assignment.save();
    res.json(assignment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get assignments created by faculty
router.get('/assignments/:sectionId/:subjectId', authenticate, authorize('faculty'), async (req, res) => {
  try {
    const assignments = await Assignment.find({
      section: req.params.sectionId,
      subject: req.params.subjectId,
      faculty: req.user._id
    })
    .populate('subject')
    .populate('section')
    .sort({ createdAt: -1 });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit assignment marks
router.post('/assignments/:assignmentId/submit', authenticate, authorize('faculty'), async (req, res) => {
  try {
    const { studentId, marks, feedback } = req.body;

    const assignment = await Assignment.findById(req.params.assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    // Check if submission already exists
    const existingSubmission = assignment.submissions.find(sub => sub.student.toString() === studentId);
    if (existingSubmission) {
      existingSubmission.marks = marks;
      existingSubmission.feedback = feedback;
      existingSubmission.submittedAt = new Date();
    } else {
      assignment.submissions.push({
        student: studentId,
        marks,
        feedback,
        submittedAt: new Date()
      });
    }

    await assignment.save();
    res.json(assignment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;