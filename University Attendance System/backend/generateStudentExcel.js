require('dotenv').config();
const XLSX = require('xlsx');
const path = require('path');
const mongoose = require('mongoose');
const Section = require('./models/section');
const Department = require('./models/department');

const generateStudentExcel = async () => {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/university-attendance';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Get the first department and its sections
    const department = await Department.findOne();
    if (!department) {
      throw new Error('❌ No departments found in database. Run seed.js first!');
    }

    const sections = await Section.find({ department: department._id }).limit(4);
    if (sections.length === 0) {
      throw new Error('❌ No sections found for the department. Run seed.js first!');
    }

    console.log(`✅ Found department: ${department.name}`);
    console.log(`✅ Found ${sections.length} sections for this department`);

    // Create sample student data with proper semester matching
    const sampleStudents = [];

    // For each section, create 2-3 students
    sections.forEach((section, sectionIndex) => {
      const studentCount = sectionIndex === 0 ? 3 : 2; // First section gets 3 students, others get 2

      for (let i = 0; i < studentCount; i++) {
        const rollNo = `${section.name.replace(/\s+/g, '').substring(0, 2).toUpperCase()}${(i + 1).toString().padStart(3, '0')}`;
        const studentNames = [
          'Alice Johnson', 'Bob Smith', 'Carol Davis', 'David Wilson', 'Eva Brown',
          'Frank Miller', 'Grace Lee', 'Henry Taylor', 'Ivy Chen', 'Jack Anderson'
        ];

        sampleStudents.push({
          name: studentNames[(sectionIndex * studentCount + i) % studentNames.length],
          rollNo: rollNo,
          email: `${rollNo.toLowerCase()}@university.edu`,
          semester: section.semester, // Use the section's semester
          sectionId: section._id.toString(),
          batch: `202${section.semester % 4 + 1}-202${section.semester % 4 + 5}` // Dynamic batch based on semester
        });
      }
    });

    // Create a new workbook
    const ws = XLSX.utils.json_to_sheet(sampleStudents);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');

    // Set column widths
    ws['!cols'] = [
      { wch: 20 }, // name
      { wch: 10 }, // rollNo
      { wch: 30 }, // email
      { wch: 10 }, // semester
      { wch: 25 }, // sectionId (MongoDB ObjectId)
      { wch: 12 }  // batch
    ];

    // Write file
    const filePath = path.join(__dirname, 'sample_students.xlsx');
    XLSX.writeFile(wb, filePath);

    console.log(`\n✅ Sample students Excel file created successfully!`);
    console.log(`📁 Location: ${filePath}`);
    console.log(`\n📋 File contains ${sampleStudents.length} sample students:`);

    // Group by section for better display
    const sectionGroups = {};
    sampleStudents.forEach(student => {
      const section = sections.find(s => s._id.toString() === student.sectionId);
      if (!sectionGroups[student.sectionId]) {
        sectionGroups[student.sectionId] = {
          sectionName: section.name,
          semester: section.semester,
          students: []
        };
      }
      sectionGroups[student.sectionId].students.push(student);
    });

    Object.values(sectionGroups).forEach(group => {
      console.log(`   - ${group.sectionName} (Semester ${group.semester}): ${group.students.length} students`);
    });

    console.log(`\n✨ All data uses REAL database IDs - no foreign key violations!`);
    console.log(`\n📝 Columns in Excel:`);
    console.log(`   - name: Student full name`);
    console.log(`   - rollNo: Unique roll number`);
    console.log(`   - email: Student email`);
    console.log(`   - semester: Matches section semester`);
    console.log(`   - sectionId: Real MongoDB ObjectId`);
    console.log(`   - batch: Academic batch year range`);
    console.log(`\n🚀 Ready to upload via Department Admin dashboard!`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

generateStudentExcel();