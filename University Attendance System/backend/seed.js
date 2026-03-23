require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/user');
const College = require('./models/college');
const Department = require('./models/department');
const Section = require('./models/section');
const Subject = require('./models/subject');
const Attendance = require('./models/attendance');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/university-attendance';
    await mongoose.connect(mongoUri);
    console.log('✓ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await College.deleteMany({});
    await Department.deleteMany({});
    await Section.deleteMany({});
    await Subject.deleteMany({});
    await Attendance.deleteMany({});
    console.log('✓ Cleared existing data');

    // Create 10 colleges
    const colleges = [];
    for (let i = 1; i <= 10; i++) {
      colleges.push(new College({
        name: `College ${i}`,
        code: `COL${i.toString().padStart(3, '0')}`,
        address: `${i} University Street, City ${i}`,
        contactEmail: `info@college${i}.edu`,
        contactPhone: `123-456-78${i.toString().padStart(2, '0')}`
      }));
    }
    await College.insertMany(colleges);
    console.log('✓ Created 10 colleges');

    // Create 20 departments (2 per college)
    const departments = [];
    const deptNames = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Biotechnology'];
    for (let i = 0; i < colleges.length; i++) {
      for (let j = 0; j < 2; j++) {
        const deptIndex = (i * 2 + j) % deptNames.length;
        departments.push(new Department({
          name: deptNames[deptIndex],
          code: `${deptNames[deptIndex].substring(0, 3).toUpperCase()}${(i * 2 + j + 1).toString().padStart(2, '0')}`,
          college: colleges[i]._id
        }));
      }
    }
    await Department.insertMany(departments);
    console.log('✓ Created 20 departments');

    // Update colleges with their departments
    for (let i = 0; i < colleges.length; i++) {
      const collegeDepts = departments.filter(dept => dept.college.toString() === colleges[i]._id.toString());
      await College.findByIdAndUpdate(colleges[i]._id, {
        departments: collegeDepts.map(dept => dept._id)
      });
    }
    console.log('✓ Updated colleges with department references');

    // Create 40 sections (2 per department)
    const sections = [];
    for (let i = 0; i < departments.length; i++) {
      for (let j = 1; j <= 2; j++) {
        sections.push(new Section({
          name: `Section ${String.fromCharCode(65 + (i % 26))}${j}`,
          code: `SEC${(i + 1).toString().padStart(2, '0')}-${j}`,
          semester: Math.floor(Math.random() * 8) + 1,
          college: departments[i].college,
          department: departments[i]._id
        }));
      }
    }
    await Section.insertMany(sections);
    console.log('✓ Created 40 sections');

    // Create 50 subjects
    const subjects = [];
    const subjectNames = [
      'Data Structures', 'Algorithms', 'Database Management', 'Web Development', 'Software Engineering',
      'Computer Networks', 'Operating Systems', 'Machine Learning', 'Artificial Intelligence', 'Cyber Security',
      'Digital Electronics', 'Microprocessors', 'Control Systems', 'Power Systems', 'Thermodynamics',
      'Fluid Mechanics', 'Structural Analysis', 'Geotechnical Engineering', 'Organic Chemistry', 'Biochemistry',
      'Mathematics', 'Physics', 'Chemistry', 'English', 'Business Management', 'Economics',
      'Statistics', 'Discrete Mathematics', 'Linear Algebra', 'Calculus', 'Probability',
      'Data Mining', 'Cloud Computing', 'Mobile Computing', 'Internet of Things', 'Blockchain',
      'Computer Graphics', 'Human Computer Interaction', 'Software Testing', 'DevOps',
      'Embedded Systems', 'VLSI Design', 'Signal Processing', 'Communication Systems', 'Robotics',
      'Renewable Energy', 'Environmental Engineering', 'Transportation Engineering', 'Construction Management', 'Project Management'
    ];

    for (let i = 0; i < 50; i++) {
      subjects.push(new Subject({
        name: subjectNames[i],
        code: `SUB${(i + 1).toString().padStart(3, '0')}`,
        credits: Math.floor(Math.random() * 4) + 2,
        semester: Math.floor(Math.random() * 8) + 1,
        department: departments[i % departments.length]._id
      }));
    }
    await Subject.insertMany(subjects);
    console.log('✓ Created 50 subjects');

    // Hash passwords
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);
    const hashedFacultyPassword = await bcrypt.hash('faculty123', 10);
    const hashedStudentPassword = await bcrypt.hash('student123', 10);

    // Create 1 super admin
    const superAdmin = new User({
      name: 'Super Administrator',
      email: 'admin@university.edu',
      password: hashedAdminPassword,
      role: 'super-admin'
    });

    // Create 10 department admins (1 per department)
    const deptAdmins = [];
    for (let i = 0; i < 10; i++) {
      deptAdmins.push(new User({
        name: `Department Admin ${i + 1}`,
        email: `deptadmin${i + 1}@university.edu`,
        password: hashedAdminPassword,
        role: 'dept-admin',
        college: departments[i * 2].college,
        department: departments[i * 2]._id
      }));
    }

    // Create 30 faculty members
    const faculties = [];
    for (let i = 0; i < 30; i++) {
      const deptIndex = i % departments.length;
      faculties.push(new User({
        name: `Dr. Faculty ${i + 1}`,
        email: `faculty${i + 1}@university.edu`,
        password: hashedFacultyPassword,
        role: 'faculty',
        college: departments[deptIndex].college,
        department: departments[deptIndex]._id,
        facultyDetails: {
          employeeId: `FAC${(i + 1).toString().padStart(3, '0')}`,
          subjects: [subjects[i % subjects.length]._id, subjects[(i + 1) % subjects.length]._id],
          sections: [sections[i % sections.length]._id]
        }
      }));
    }

    // Create 100 students
    const students = [];
    for (let i = 0; i < 100; i++) {
      const sectionIndex = i % sections.length;
      students.push(new User({
        name: `Student ${i + 1}`,
        email: `student${i + 1}@university.edu`,
        password: hashedStudentPassword,
        role: 'student',
        college: sections[sectionIndex].college,
        department: sections[sectionIndex].department,
        studentDetails: {
          rollNo: `STU${(i + 1).toString().padStart(3, '0')}`,
          semester: sections[sectionIndex].semester,
          section: sections[sectionIndex]._id
        }
      }));
    }

    const allUsers = [superAdmin, ...deptAdmins, ...faculties, ...students];
    await User.insertMany(allUsers);
    console.log('✓ Created 1 super admin, 10 dept admins, 30 faculties, and 100 students');

    // Create 500 attendance records (5 days x 100 students)
    const attendanceRecords = [];
    const today = new Date();

    for (let day = 0; day < 5; day++) {
      const attendanceDate = new Date(today);
      attendanceDate.setDate(attendanceDate.getDate() - day);

      for (let studentIdx = 0; studentIdx < students.length; studentIdx++) {
        const student = students[studentIdx];
        const faculty = faculties[studentIdx % faculties.length];
        const subject = subjects[studentIdx % subjects.length];

        attendanceRecords.push(new Attendance({
          student: student._id,
          subject: subject._id,
          section: student.studentDetails.section,
          faculty: faculty._id,
          date: attendanceDate,
          period: {
            periodNumber: Math.floor(Math.random() * 8) + 1,
            startTime: `${(Math.floor(Math.random() * 8) + 9).toString().padStart(2, '0')}:00 AM`,
            endTime: `${(Math.floor(Math.random() * 8) + 10).toString().padStart(2, '0')}:00 AM`
          },
          status: Math.random() > 0.15 ? 'present' : Math.random() > 0.5 ? 'absent' : 'late'
        }));
      }
    }

    await Attendance.insertMany(attendanceRecords);
    console.log('✓ Created 500 sample attendance records');

    console.log('\n' + '='.repeat(60));
    console.log('🎉 DATABASE SEEDED SUCCESSFULLY WITH COMPREHENSIVE DATA!');
    console.log('='.repeat(60));
    console.log('\n📊 DATA SUMMARY:');
    console.log('• 10 Colleges');
    console.log('• 20 Departments');
    console.log('• 40 Sections');
    console.log('• 50 Subjects');
    console.log('• 141 Users (1 super admin, 10 dept admins, 30 faculties, 100 students)');
    console.log('• 500 Attendance Records');
    console.log('\n📋 DEMO CREDENTIALS:\n');
    console.log('Super Admin:');
    console.log('  Email: admin@university.edu');
    console.log('  Password: admin123\n');
    console.log('Department Admin:');
    console.log('  Email: deptadmin1@university.edu (deptadmin2@, etc.)');
    console.log('  Password: admin123\n');
    console.log('Faculty:');
    console.log('  Email: faculty1@university.edu (faculty2@, etc.)');
    console.log('  Password: faculty123\n');
    console.log('Student:');
    console.log('  Email: student1@university.edu (student2@, etc.)');
    console.log('  Password: student123\n');
    console.log('='.repeat(60) + '\n');

    process.exit(0);

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error(error);
    process.exit(1);
  }
};

seedDatabase();