import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import authService from '../services/auth';
import api from '../services/api';
import './Dashboard.css';

const DeptAdminDashboard = () => {
  const [sections, setSections] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [showAllocationForm, setShowAllocationForm] = useState(false);
  const [showStudentUpload, setShowStudentUpload] = useState(false);
  const [showTimetable, setShowTimetable] = useState(false);
  const [showReports, setShowReports] = useState(false);
  const [showStudents, setShowStudents] = useState(false);
  const [students, setStudents] = useState([]);
  const [selectedAssignSection, setSelectedAssignSection] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedSection, setSelectedSection] = useState(null);
  const [allocationData, setAllocationData] = useState({
    sectionId: '',
    subjectId: '',
    facultyId: ''
  });
  const [studentFile, setStudentFile] = useState(null);
  const [timetable, setTimetable] = useState([]);

  useEffect(() => {
    fetchSections();
    fetchFaculties();
    fetchSubjects();
  }, []);

  const fetchSections = async () => {
    try {
      const response = await api.get('/dept-admin/sections');
      setSections(response.data);
    } catch (error) {
      toast.error('Failed to fetch sections');
    }
  };

  const fetchFaculties = async () => {
    try {
      const response = await api.get('/dept-admin/faculties');
      setFaculties(response.data);
    } catch (error) {
      toast.error('Failed to fetch faculties');
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await api.get('/dept-admin/subjects');
      setSubjects(response.data);
    } catch (error) {
      toast.error('Failed to fetch subjects');
    }
  };

  const handleAllocation = async (e) => {
    e.preventDefault();
    try {
      await api.post('/dept-admin/allocate-faculty', allocationData);
      toast.success('Faculty allocated successfully');
      setShowAllocationForm(false);
      fetchSections();
    } catch (error) {
      toast.error('Allocation failed');
    }
  };

  const handleStudentUpload = async (e) => {
    e.preventDefault();
    if (!studentFile) {
      toast.error('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('file', studentFile);

    try {
      const response = await api.post('/dept-admin/students/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(`Uploaded ${response.data.created.length} students`);
      setShowStudentUpload(false);
    } catch (error) {
      toast.error('Upload failed');
    }
  };

  const viewTimetable = async (sectionId) => {
    try {
      const response = await api.get(`/dept-admin/timetable/${sectionId}`);
      setTimetable(response.data);
      setSelectedSection(sectionId);
      setShowTimetable(true);
    } catch (error) {
      toast.error('Failed to fetch timetable');
    }
  };

  const updateSemesterDates = async (sectionId, startDate, endDate) => {
    try {
      await api.put(`/dept-admin/semester-dates/${sectionId}`, { startDate, endDate });
      toast.success('Semester dates updated');
      fetchSections();
    } catch (error) {
      toast.error('Update failed');
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await api.get('/dept-admin/students');
      setStudents(response.data);
      setShowStudents(true);
      setShowReports(false);
      setShowTimetable(false);
      setShowAllocationForm(false);
      setShowStudentUpload(false);
    } catch (error) {
      toast.error('Failed to fetch students');
    }
  };

  const handleAllocateStudentSubject = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !selectedSubject) {
      toast.error('Please select student and subject');
      return;
    }

    try {
      await api.post('/dept-admin/allocate-student-subject', {
        studentId: selectedStudent,
        subjectId: selectedSubject
      });
      toast.success('Subject assigned to student successfully');
      setSelectedStudent('');
      setSelectedSubject('');
      fetchStudents();
    } catch (error) {
      toast.error('Failed to assign subject to student');
    }
  };

  const handleExportStudents = async () => {
    try {
      const response = await api.get('/dept-admin/students/export', {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students_list.xlsx');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success('Excel file downloaded');
    } catch (error) {
      toast.error('Failed to export students');
    }
  };

  return (
    <div className="dashboard">
      <div className="sidebar">
        <h2>Department Admin</h2>
        <ul>
          <li className="active">Dashboard</li>
          <li onClick={() => setShowStudentUpload(true)}>Upload Students</li>
          <li onClick={() => setShowAllocationForm(true)}>Allocate Faculty</li>
          <li onClick={handleExportStudents}>Export Students Excel</li>
          <li onClick={fetchStudents}>View Students</li>
          <li onClick={() => setShowTimetable(true)}>View Timetable</li>
          <li onClick={() => setShowReports(true)}>Reports</li>
        </ul>
      </div>

      <div className="main-content">
        <div className="header">
          <h1>Department Admin Dashboard</h1>
          <p>Welcome, {authService.getCurrentUser()?.name}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Sections</h3>
            <p>{sections.length}</p>
          </div>
          <div className="stat-card">
            <h3>Total Faculties</h3>
            <p>{faculties.length}</p>
          </div>
        </div>

        {/* Sections List */}
        <div className="sections-list">
          <h2>Sections</h2>
          <table>
            <thead>
              <tr>
                <th>Section</th>
                <th>Semester</th>
                <th>Students</th>
                <th>Subjects</th>
                <th>Semester Dates</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sections.map(section => (
                <tr key={section._id}>
                  <td>{section.name}</td>
                  <td>{section.semester}</td>
                  <td>{section.students?.length || 0}</td>
                  <td>{section.subjects?.length || 0}</td>
                  <td>
                    {section.semesterStartDate ? 
                      new Date(section.semesterStartDate).toLocaleDateString() : 'Not set'} - 
                    {section.semesterEndDate ? 
                      new Date(section.semesterEndDate).toLocaleDateString() : 'Not set'}
                  </td>
                  <td>
                    <button onClick={() => viewTimetable(section._id)}>View Timetable</button>
                    <button onClick={() => {
                      const startDate = prompt('Enter start date (YYYY-MM-DD)');
                      const endDate = prompt('Enter end date (YYYY-MM-DD)');
                      if (startDate && endDate) {
                        updateSemesterDates(section._id, startDate, endDate);
                      }
                    }}>Update Dates</button>
                    <button
                      onClick={() => {
                        setSelectedAssignSection(section._id);
                        setShowStudents(true);
                        fetchStudents();
                      }}
                    >
                      Manage Students
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showStudents && (
          <div className="students-section" style={{marginTop: '30px'}}>
            <h2>Students and Subject Allocation</h2>
            <div className="allocate-section" style={{marginBottom: '20px', border: '1px solid #eee', padding: '15px', borderRadius: '5px'}}>
              <select value={selectedAssignSection} onChange={(e) => setSelectedAssignSection(e.target.value)}>
                <option value="">Select Section</option>
                {sections.map(section => (
                  <option key={section._id} value={section._id}>{section.name}</option>
                ))}
              </select>

              <select value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)}>
                <option value="">Select Student</option>
                {students
                  .filter(student => !selectedAssignSection || student.studentDetails?.section === selectedAssignSection)
                  .map(student => (
                    <option key={student._id} value={student._id}>{student.name} ({student.studentDetails?.rollNo || 'N/A'})</option>
                  ))}
              </select>

              <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
                <option value="">Select Subject</option>
                {(sections.find(s => s._id === selectedAssignSection)?.subjects || []).map(subject => (
                  <option key={subject.subject?._id} value={subject.subject?._id}>{subject.subject?.name}</option>
                ))}
              </select>

              <button onClick={handleAllocateStudentSubject}>Assign Subject</button>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Roll No</th>
                  <th>Section</th>
                  <th>Subjects</th>
                </tr>
              </thead>
              <tbody>
                {students
                  .filter(student => !selectedAssignSection || student.studentDetails?.section === selectedAssignSection)
                  .map(student => (
                    <tr key={student._id}>
                      <td>{student.name}</td>
                      <td>{student.studentDetails?.rollNo}</td>
                      <td>{sections.find(sec => sec._id === student.studentDetails?.section)?.name || 'N/A'}</td>
                      <td>{(student.studentDetails?.subjects || []).map(sub => sub.name).join(', ')}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Reports Section */}
        {showReports && (
          <div className="reports-section">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2 style={{margin: 0}}>Department Reports</h2>
              <button onClick={() => setShowReports(false)} style={{padding: '8px 16px'}}>Close Reports</button>
            </div>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Sections</h3>
                <p>{sections.length}</p>
              </div>
              <div className="stat-card">
                <h3>Total Faculties</h3>
                <p>{faculties.length}</p>
              </div>
              <div className="stat-card">
                <h3>Total Students</h3>
                <p>{sections.reduce((acc, section) => acc + (section.students?.length || 0), 0)}</p>
              </div>
            </div>

            <div className="college-details">
              <h3>Section Details</h3>
              <table>
                <thead>
                  <tr>
                    <th>Section</th>
                    <th>Semester</th>
                    <th>Students</th>
                    <th>Subjects</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sections.map(section => (
                    <tr key={section._id}>
                      <td>{section.name}</td>
                      <td>{section.semester}</td>
                      <td>{section.students?.length || 0}</td>
                      <td>{section.subjects?.length || 0}</td>
                      <td>{section.semesterStartDate && section.semesterEndDate ? 'Active' : 'Pending Setup'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Faculty Allocation Modal */}
        {showAllocationForm && (
          <div className="modal">
            <div className="modal-content">
              <h2>Allocate Faculty to Section</h2>
              <form onSubmit={handleAllocation}>
                <select
                  value={allocationData.sectionId}
                  onChange={(e) => setAllocationData({...allocationData, sectionId: e.target.value})}
                  required
                >
                  <option value="">Select Section</option>
                  {sections.map(section => (
                    <option key={section._id} value={section._id}>
                      {section.name} - Semester {section.semester}
                    </option>
                  ))}
                </select>
                
                <select
                  value={allocationData.subjectId}
                  onChange={(e) => setAllocationData({...allocationData, subjectId: e.target.value})}
                  required
                >
                  <option value="">Select Subject</option>
                  {subjects.map(subject => (
                    <option key={subject._id} value={subject._id}>
                      {subject.name} ({subject.code})
                    </option>
                  ))}
                </select>
                
                <select
                  value={allocationData.facultyId}
                  onChange={(e) => setAllocationData({...allocationData, facultyId: e.target.value})}
                  required
                >
                  <option value="">Select Faculty</option>
                  {faculties.map(faculty => (
                    <option key={faculty._id} value={faculty._id}>
                      {faculty.name}
                    </option>
                  ))}
                </select>
                
                <div className="modal-actions">
                  <button type="submit">Allocate</button>
                  <button type="button" onClick={() => setShowAllocationForm(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Student Upload Modal */}
        {showStudentUpload && (
          <div className="modal">
            <div className="modal-content">
              <h2>Upload Students</h2>
              <form onSubmit={handleStudentUpload}>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => setStudentFile(e.target.files[0])}
                  required
                />
                <div className="modal-actions">
                  <button type="submit">Upload</button>
                  <button type="button" onClick={() => setShowStudentUpload(false)}>Cancel</button>
                </div>
              </form>
              <p className="info">Excel file columns: name, rollNo, email, semester, sectionId, batch</p>
            </div>
          </div>
        )}

        {/* Timetable Modal */}
        {showTimetable && (
          <div className="modal large">
            <div className="modal-content">
              <h2>Section Timetable</h2>
              {!selectedSection ? (
                <div>
                  <p>Select a section to view its timetable:</p>
                  <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginTop: '20px'}}>
                    {sections.map(section => (
                      <button 
                        key={section._id} 
                        onClick={() => viewTimetable(section._id)}
                        style={{padding: '10px', background: '#3498db', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer'}}
                      >
                        {section.name} - Semester {section.semester}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                    <h3>Timetable for {sections.find(s => s._id === selectedSection)?.name}</h3>
                    <button onClick={() => {setSelectedSection(null); setTimetable([]);}}>Select Different Section</button>
                  </div>
                  <div className="timetable">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                      <div key={day} className="timetable-day">
                        <h3>{day}</h3>
                        {timetable.find(t => t.day === day)?.periods?.map((period, index) => (
                          <div key={index} className="period">
                            <span className="period-number">Period {period.periodNumber}</span>
                            <span className="period-time">{period.startTime} - {period.endTime}</span>
                            <span className="period-subject">{period.subject?.name}</span>
                            <span className="period-faculty">{period.faculty?.name}</span>
                          </div>
                        )) || <p>No periods scheduled</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div style={{textAlign: 'center', marginTop: '20px'}}>
                <button onClick={() => {setShowTimetable(false); setSelectedSection(null); setTimetable([]);}}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeptAdminDashboard;