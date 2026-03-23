const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const XLSX = require('xlsx');
const multer = require('multer');
const { authenticate, authorize } = require('../middleware/auth');
const User = require('../models/user');
const Department = require('../models/department');
const Section = require('../models/section');
const Subject = require('../models/subject');

const upload = multer({ dest: 'uploads/' });

// Get sections for department admin
router.get('/sections', authenticate, authorize('dept-admin'), async (req, res) => {
  try {
    const sections = await Section.find({
      department: req.user.department
    })
      .populate('students')
      .populate('subjects.subject')
      .populate('subjects.faculty');

    res.json(sections);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get faculties for department admin
router.get('/faculties', authenticate, authorize('dept-admin'), async (req, res) => {
  try {
    const faculties = await User.find({
      role: 'faculty',
      department: req.user.department
    });

    res.json(faculties);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get subjects for department admin
router.get('/subjects', authenticate, authorize('dept-admin'), async (req, res) => {
  try {
    const subjects = await Subject.find();
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk upload students
router.post(
  '/students/upload',
  authenticate,
  authorize('dept-admin'),
  upload.single('file'),
  async (req, res) => {
    try {
      const workbook = XLSX.readFile(req.file.path);
      const sheetName = workbook.SheetNames[0];
      const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

      const results = {
        created: [],
        errors: []
      };

      for (const row of data) {
        try {
          const existingStudent = await User.findOne({
            'studentDetails.rollNo': row.rollNo
          });

          if (existingStudent) {
            results.errors.push({ row, error: 'Student already exists' });
            continue;
          }

          const hashedPassword = await bcrypt.hash(row.rollNo, 10);

          const student = new User({
            name: row.name,
            email: row.email || `${row.rollNo}@university.edu`,
            password: hashedPassword,
            role: 'student',
            department: req.user.department,
            college: req.user.college,
            studentDetails: {
              rollNo: row.rollNo,
              semester: row.semester,
              section: row.sectionId,
              batch: row.batch
            }
          });

          await student.save();

          await Section.findByIdAndUpdate(row.sectionId, {
            $push: { students: student._id }
          });

          results.created.push(student);
        } catch (error) {
          results.errors.push({ row, error: error.message });
        }
      }

      res.json(results);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Get students
router.get('/students', authenticate, authorize('dept-admin'), async (req, res) => {
  try {
    const query = {
      role: 'student',
      department: req.user.department
    };

    if (req.query.sectionId) {
      query['studentDetails.section'] = req.query.sectionId;
    }

    const students = await User.find(query)
      .select('name email password studentDetails')
      .populate('studentDetails.subjects')
      .lean();

    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export students
router.get('/students/export', authenticate, authorize('dept-admin'), async (req, res) => {
  try {
    const query = {
      role: 'student',
      department: req.user.department
    };

    if (req.query.sectionId) {
      query['studentDetails.section'] = req.query.sectionId;
    }

    const students = await User.find(query)
      .select('name email studentDetails')
      .lean();

    const data = students.map(student => ({
      Name: student.name,
      Email: student.email,
      RollNo: student.studentDetails?.rollNo || '',
      Semester: student.studentDetails?.semester || '',
      SectionId: student.studentDetails?.section || '',
      Batch: student.studentDetails?.batch || ''
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', 'attachment; filename="students_list.xlsx"');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    res.send(buffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Allocate faculty
router.post('/allocate-faculty', authenticate, authorize('dept-admin'), async (req, res) => {
  try {
    const { sectionId, subjectId, facultyId } = req.body;

    const section = await Section.findById(sectionId);
    if (!section) return res.status(404).json({ error: 'Section not found' });

    const subjectIndex = section.subjects.findIndex(
      s => s.subject.toString() === subjectId
    );

    if (subjectIndex > -1) {
      section.subjects[subjectIndex].faculty = facultyId;
    } else {
      section.subjects.push({ subject: subjectId, faculty: facultyId });
    }

    await section.save();

    await User.findByIdAndUpdate(facultyId, {
      $addToSet: {
        'facultyDetails.subjects': subjectId,
        'facultyDetails.sections': sectionId
      }
    });

    res.json(section);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Allocate student subject
router.post('/allocate-student-subject', authenticate, authorize('dept-admin'), async (req, res) => {
  try {
    const { studentId, subjectId } = req.body;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ error: 'Student not found' });
    }

    if (student.studentDetails.section) {
      const section = await Section.findById(student.studentDetails.section);
      if (section) {
        const exists = section.subjects.some(
          s => s.subject.toString() === subjectId
        );
        if (!exists) {
          section.subjects.push({ subject: subjectId });
          await section.save();
        }
      }
    }

    await User.findByIdAndUpdate(studentId, {
      $addToSet: { 'studentDetails.subjects': subjectId }
    });

    const updatedStudent = await User.findById(studentId)
      .populate('studentDetails.subjects');

    res.json(updatedStudent);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ✅ FIXED: Update semester dates (only once)
router.put('/semester-dates/:sectionId', authenticate, authorize('dept-admin'), async (req, res) => {
  try {
    const { startDate, endDate } = req.body;

    const section = await Section.findByIdAndUpdate(
      req.params.sectionId,
      {
        semesterStartDate: startDate,
        semesterEndDate: endDate
      },
      { new: true }
    );

    res.json(section);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get timetable
router.get('/timetable/:sectionId', authenticate, authorize('dept-admin'), async (req, res) => {
  try {
    const section = await Section.findById(req.params.sectionId)
      .populate('subjects.subject')
      .populate('subjects.faculty')
      .populate('timetable.periods.subject')
      .populate('timetable.periods.faculty');

    res.json(section.timetable);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;