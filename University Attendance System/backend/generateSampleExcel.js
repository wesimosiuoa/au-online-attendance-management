require('dotenv').config();
const XLSX = require('xlsx');
const path = require('path');
const mongoose = require('mongoose');
const College = require('./models/college');
const Department = require('./models/department');

const generateSampleExcel = async () => {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/university-attendance';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Fetch colleges and departments
    const colleges = await College.find().limit(2);
    const departments = await Department.find().limit(3);

    if (colleges.length === 0 || departments.length === 0) {
      throw new Error('❌ No colleges or departments found in database. Run seed.js first!');
    }

    console.log(`✅ Found ${colleges.length} colleges and ${departments.length} departments`);

    // Create sample data with real IDs
    const sampleData = [
      {
        name: 'John Smith',
        email: 'john.smith@college1.com',
        password: 'password123',
        role: 'faculty',
        collegeId: colleges[0]._id.toString(),
        departmentId: departments[0]._id.toString(),
        employeeId: 'EMP001'
      },
      {
        name: 'Jane Doe',
        email: 'jane.doe@college1.com',
        password: 'password123',
        role: 'faculty',
        collegeId: colleges[0]._id.toString(),
        departmentId: departments[1]._id.toString(),
        employeeId: 'EMP002'
      },
      {
        name: 'Student One',
        email: 'student1@college1.com',
        password: 'password123',
        role: 'student',
        collegeId: colleges[0]._id.toString(),
        departmentId: departments[0]._id.toString(),
        employeeId: ''
      },
      {
        name: 'Student Two',
        email: 'student2@college1.com',
        password: 'password123',
        role: 'student',
        collegeId: colleges[0]._id.toString(),
        departmentId: departments[0]._id.toString(),
        employeeId: ''
      },
      {
        name: 'Student Three',
        email: 'student3@college1.com',
        password: 'password123',
        role: 'student',
        collegeId: colleges[0]._id.toString(),
        departmentId: departments[1]._id.toString(),
        employeeId: ''
      },
      {
        name: 'Department Admin One',
        email: 'deptadmin1@college1.com',
        password: 'password123',
        role: 'dept-admin',
        collegeId: colleges[0]._id.toString(),
        departmentId: departments[0]._id.toString(),
        employeeId: ''
      },
      {
        name: 'Alex Johnson',
        email: 'alex.johnson@college2.com',
        password: 'password123',
        role: 'faculty',
        collegeId: colleges[1]._id.toString(),
        departmentId: departments[2]._id.toString(),
        employeeId: 'EMP003'
      },
      {
        name: 'Student Four',
        email: 'student4@college2.com',
        password: 'password123',
        role: 'student',
        collegeId: colleges[1]._id.toString(),
        departmentId: departments[2]._id.toString(),
        employeeId: ''
      }
    ];

    // Create a new workbook
    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Users');

    // Set column widths
    ws['!cols'] = [
      { wch: 20 }, // name
      { wch: 30 }, // email
      { wch: 15 }, // password
      { wch: 12 }, // role
      { wch: 25 }, // collegeId (MongoDB ObjectId)
      { wch: 25 }, // departmentId (MongoDB ObjectId)
      { wch: 12 }  // employeeId
    ];

    // Write file
    const filePath = path.join(__dirname, 'sample_users.xlsx');
    XLSX.writeFile(wb, filePath);

    console.log(`\n✅ Sample Excel file created successfully!`);
    console.log(`📁 Location: ${filePath}`);
    console.log(`\n📋 File contains ${sampleData.length} sample users with real database IDs:`);
    console.log(`   - Using College IDs: ${colleges.map(c => c._id).join(', ')}`);
    console.log(`   - Using Department IDs: ${departments.map(d => d._id).join(', ')}`);
    console.log(`\n✨ The file uses ACTUAL database IDs - no foreign key errors!`);
    console.log(`\n📖 Users included:`);
    console.log('   - 2 Faculty members (with employeeId)');
    console.log('   - 4 Students');
    console.log('   - 1 Department Admin');
    console.log(`\n🚀 Ready to upload via the dashboard!`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

generateSampleExcel();
