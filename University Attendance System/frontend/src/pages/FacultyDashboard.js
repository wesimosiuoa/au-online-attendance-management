import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import authService from '../services/auth';
import api from '../services/api';
import './Dashboard.css';

const FacultyDashboard = () => {
  const [mySections, setMySections] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [attendanceData, setAttendanceData] = useState([]);
  const [marksData, setMarksData] = useState([]);
  const [showAttendanceForm, setShowAttendanceForm] = useState(false);
  const [showMarksForm, setShowMarksForm] = useState(false);
  const [showAttendanceOverview, setShowAttendanceOverview] = useState(false);
  const [showMarksOverview, setShowMarksOverview] = useState(false);
  const [showTimetable, setShowTimetable] = useState(false);
  const [showAttendanceRecords, setShowAttendanceRecords] = useState(false);
  const [showMarksRecords, setShowMarksRecords] = useState(false);
  const [showAssignments, setShowAssignments] = useState(false);
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [timetable, setTimetable] = useState([]);

  useEffect(() => {
    fetchMySections();
  }, []);

  const fetchMySections = async () => {
    try {
      const response = await api.get('/faculty/my-sections');
      setMySections(response.data);
    } catch (error) {
      toast.error('Failed to fetch sections');
    }
  };

  const viewAttendanceOverview = () => {
    setShowAttendanceOverview(true);
    setShowMarksOverview(false);
    setShowTimetable(false);
  };

  const viewMarksOverview = () => {
    setShowMarksOverview(true);
    setShowAttendanceOverview(false);
    setShowTimetable(false);
  };

  const viewTimetable = () => {
    setShowTimetable(true);
    setShowAttendanceOverview(false);
    setShowMarksOverview(false);
    setShowAssignments(false);
  };

  const viewAssignments = () => {
    setShowAssignments(true);
    setShowAttendanceOverview(false);
    setShowMarksOverview(false);
    setShowTimetable(false);
  };

  const handleAttendanceMarking = async (e) => {
    e.preventDefault();
    
    const attendancePayload = {
      sectionId: selectedSection._id,
      subjectId: selectedSubject,
      date: e.target.date.value,
      period: {
        periodNumber: e.target.periodNumber.value,
        startTime: e.target.startTime.value,
        endTime: e.target.endTime.value
      },
      attendance: attendanceRecords
    };

    try {
      await api.post('/faculty/attendance', attendancePayload);
      toast.success('Attendance marked successfully');
      setShowAttendanceForm(false);
    } catch (error) {
      toast.error('Failed to mark attendance');
    }
  };

  const handleMarksSubmission = async (e) => {
    e.preventDefault();
    
    const marksPayload = {
      studentId: e.target.studentId.value,
      subjectId: selectedSubject,
      sectionId: selectedSection._id,
      internalMarks: e.target.internalMarks.value,
      examType: 'internal',
      semester: selectedSection.semester
    };

    try {
      await api.post('/faculty/marks', marksPayload);
      toast.success('Marks submitted successfully');
      setShowMarksForm(false);
    } catch (error) {
      toast.error('Failed to submit marks');
    }
  };

  const fetchAttendanceRecords = async (sectionId, subjectId) => {
    try {
      const response = await api.get(`/faculty/attendance/${sectionId}/${subjectId}`);
      setAttendanceRecords(response.data);
      setShowAttendanceRecords(true);
    } catch (error) {
      toast.error('Failed to fetch attendance records');
    }
  };

  const fetchMarksRecords = async (sectionId, subjectId) => {
    try {
      const response = await api.get(`/faculty/marks/${sectionId}/${subjectId}`);
      setMarksData(response.data);
      setShowMarksRecords(true);
    } catch (error) {
      toast.error('Failed to fetch marks records');
    }
  };

  const fetchAssignments = async (sectionId, subjectId) => {
    try {
      const response = await api.get(`/faculty/assignments/${sectionId}/${subjectId}`);
      setAssignments(response.data);
    } catch (error) {
      toast.error('Failed to fetch assignments');
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    
    const assignmentData = {
      title: e.target.title.value,
      description: e.target.description.value,
      subjectId: selectedSubject,
      sectionId: selectedSection._id,
      dueDate: e.target.dueDate.value,
      maxMarks: e.target.maxMarks.value
    };

    try {
      await api.post('/faculty/assignments', assignmentData);
      toast.success('Assignment created successfully');
      setShowCreateAssignment(false);
      fetchAssignments(selectedSection._id, selectedSubject);
    } catch (error) {
      toast.error('Failed to create assignment');
    }
  };

  const handleSubmitAssignmentMarks = async (assignmentId, studentId, marks, feedback) => {
    try {
      await api.post(`/faculty/assignments/${assignmentId}/submit`, {
        studentId,
        marks,
        feedback
      });
      toast.success('Assignment marks submitted successfully');
      fetchAssignments(selectedSection._id, selectedSubject);
    } catch (error) {
      toast.error('Failed to submit assignment marks');
    }
  };

  return (
    <div className="dashboard">
      <div className="sidebar">
        <h2>Faculty Dashboard</h2>
        <ul>
          <li className="active">My Sections</li>
          <li onClick={viewAttendanceOverview}>Attendance</li>
          <li onClick={viewMarksOverview}>Internal Marks</li>
          <li onClick={viewAssignments}>Assignments</li>
          <li onClick={viewTimetable}>Timetable</li>
        </ul>
      </div>

      <div className="main-content">
        <div className="header">
          <h1>Faculty Dashboard</h1>
          <p>Welcome, {authService.getCurrentUser()?.name}</p>
        </div>

        <div className="sections-grid">
          {mySections.map(section => (
            <div key={section._id} className="section-card">
              <h3>{section.name}</h3>
              <p>Semester: {section.semester}</p>
              <p>Students: {section.students?.length || 0}</p>
              
              <div className="subjects-list">
                <h4>Subjects:</h4>
                {section.subjects?.map(subject => (
                  <div key={subject.subject?._id} className="subject-item">
                    <span>{subject.subject?.name}</span>
                    <div className="subject-actions">
                      <button onClick={() => {
                        setSelectedSection(section);
                        setSelectedSubject(subject.subject?._id);
                        setStudents(section.students);
                        setAttendanceRecords([]); // Reset attendance records
                        setShowAttendanceForm(true);
                      }}>Mark Attendance</button>
                      <button onClick={() => {
                        setSelectedSection(section);
                        setSelectedSubject(subject.subject?._id);
                        setShowMarksForm(true);
                      }}>Submit Marks</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Attendance Overview */}
        {showAttendanceOverview && (
          <div className="attendance-overview">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2>Attendance Overview</h2>
              <button onClick={() => setShowAttendanceOverview(false)} style={{padding: '8px 16px'}}>Close</button>
            </div>
            <div className="sections-grid">
              {mySections.map(section => (
                <div key={section._id} className="section-card">
                  <h3>{section.name} - Attendance</h3>
                  <p>Semester: {section.semester}</p>
                  <p>Total Students: {section.students?.length || 0}</p>
                  
                  <div className="subjects-list">
                    <h4>Mark Attendance for Subjects:</h4>
                    {section.subjects?.map(subject => (
                      <div key={subject.subject?._id} className="subject-item">
                        <span>{subject.subject?.name}</span>
                        <div className="subject-actions">
                          <button onClick={() => {
                            setSelectedSection(section);
                            setSelectedSubject(subject.subject?._id);
                            setStudents(section.students);
                            setShowAttendanceForm(true);
                            setShowAttendanceOverview(false);
                          }}>Mark Attendance</button>
                          <button onClick={() => {
                            fetchAttendanceRecords(section._id, subject.subject?._id);
                            setShowAttendanceOverview(false);
                          }}>View Records</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Marks Overview */}
        {showMarksOverview && (
          <div className="marks-overview">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2>Internal Marks Overview</h2>
              <button onClick={() => setShowMarksOverview(false)} style={{padding: '8px 16px'}}>Close</button>
            </div>
            <div className="sections-grid">
              {mySections.map(section => (
                <div key={section._id} className="section-card">
                  <h3>{section.name} - Internal Marks</h3>
                  <p>Semester: {section.semester}</p>
                  <p>Total Students: {section.students?.length || 0}</p>
                  
                  <div className="subjects-list">
                    <h4>Submit Marks for Subjects:</h4>
                    {section.subjects?.map(subject => (
                      <div key={subject.subject?._id} className="subject-item">
                        <span>{subject.subject?.name}</span>
                        <div className="subject-actions">
                          <button onClick={() => {
                            setSelectedSection(section);
                            setSelectedSubject(subject.subject?._id);
                            setStudents(section.students);
                            setShowMarksForm(true);
                            setShowMarksOverview(false);
                          }}>Submit Marks</button>
                          <button onClick={() => {
                            fetchMarksRecords(section._id, subject.subject?._id);
                            setShowMarksOverview(false);
                          }}>View Records</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Assignments Overview */}
        {showAssignments && (
          <div className="assignments-overview">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2>Assignments Management</h2>
              <button onClick={() => setShowAssignments(false)} style={{padding: '8px 16px'}}>Close</button>
            </div>
            <div className="sections-grid">
              {mySections.map(section => (
                <div key={section._id} className="section-card">
                  <h3>{section.name} - Assignments</h3>
                  <p>Semester: {section.semester}</p>
                  <p>Total Students: {section.students?.length || 0}</p>
                  
                  <div className="subjects-list">
                    <h4>Manage Assignments for Subjects:</h4>
                    {section.subjects?.map(subject => (
                      <div key={subject.subject?._id} className="subject-item">
                        <span>{subject.subject?.name}</span>
                        <div className="subject-actions">
                          <button onClick={() => {
                            setSelectedSection(section);
                            setSelectedSubject(subject.subject?._id);
                            setStudents(section.students);
                            fetchAssignments(section._id, subject.subject?._id);
                            setShowCreateAssignment(true);
                          }}>Create Assignment</button>
                          <button onClick={() => {
                            setSelectedSection(section);
                            setSelectedSubject(subject.subject?._id);
                            setStudents(section.students);
                            fetchAssignments(section._id, subject.subject?._id);
                          }}>View Assignments</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Display Assignments */}
            {assignments.length > 0 && (
              <div className="assignments-list" style={{marginTop: '30px'}}>
                <h3>Current Assignments</h3>
                {assignments.map(assignment => (
                  <div key={assignment._id} className="assignment-card" style={{border: '1px solid #ddd', padding: '15px', marginBottom: '15px', borderRadius: '5px'}}>
                    <h4>{assignment.title}</h4>
                    <p>{assignment.description}</p>
                    <p><strong>Due Date:</strong> {new Date(assignment.dueDate).toLocaleDateString()}</p>
                    <p><strong>Max Marks:</strong> {assignment.maxMarks}</p>
                    <p><strong>Submissions:</strong> {assignment.submissions?.length || 0}</p>
                    
                    <details>
                      <summary>View Submissions & Grade</summary>
                      <div className="submissions-list" style={{marginTop: '10px'}}>
                        {students.map(student => {
                          const submission = assignment.submissions?.find(sub => sub.student === student._id);
                          return (
                            <div key={student._id} className="submission-item" style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px'}}>
                              <span style={{minWidth: '150px'}}>{student.name} ({student.studentDetails?.rollNo})</span>
                              {submission ? (
                                <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                                  <span>Submitted: {new Date(submission.submittedAt).toLocaleDateString()}</span>
                                  <input
                                    type="number"
                                    placeholder="Marks"
                                    defaultValue={submission.marks || ''}
                                    min="0"
                                    max={assignment.maxMarks}
                                    style={{width: '80px'}}
                                    onChange={(e) => {
                                      const marks = e.target.value;
                                      const feedback = submission.feedback || '';
                                      handleSubmitAssignmentMarks(assignment._id, student._id, marks, feedback);
                                    }}
                                  />
                                  <input
                                    type="text"
                                    placeholder="Feedback"
                                    defaultValue={submission.feedback || ''}
                                    style={{width: '200px'}}
                                    onChange={(e) => {
                                      const feedback = e.target.value;
                                      const marks = submission.marks || '';
                                      handleSubmitAssignmentMarks(assignment._id, student._id, marks, feedback);
                                    }}
                                  />
                                </div>
                              ) : (
                                <span style={{color: 'red'}}>Not submitted</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </details>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Timetable View */}
        {showTimetable && (
          <div className="timetable-view">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2>My Timetable</h2>
              <button onClick={() => setShowTimetable(false)} style={{padding: '8px 16px'}}>Close</button>
            </div>
            <div className="sections-grid">
              {mySections.map(section => (
                <div key={section._id} className="section-card">
                  <h3>{section.name} Timetable</h3>
                  <p>Semester: {section.semester}</p>
                  
                  <div className="timetable">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                      <div key={day} className="timetable-day">
                        <h4>{day}</h4>
                        {section.timetable?.find(t => t.day === day)?.periods?.map((period, index) => (
                          <div key={index} className="period">
                            <span className="period-number">Period {period.periodNumber}</span>
                            <span className="period-time">{period.startTime} - {period.endTime}</span>
                            <span className="period-subject">{period.subject?.name}</span>
                          </div>
                        )) || <p>No periods scheduled</p>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Attendance Records View */}
        {showAttendanceRecords && (
          <div className="attendance-records">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2>Attendance Records</h2>
              <button onClick={() => setShowAttendanceRecords(false)} style={{padding: '8px 16px'}}>Close</button>
            </div>
            <div className="records-list">
              {attendanceRecords.length > 0 ? (
                attendanceRecords.map(record => (
                  <div key={record._id} className="record-card">
                    <h3>Date: {new Date(record.date).toLocaleDateString()}</h3>
                    <p>Period: {record.period?.periodNumber} ({record.period?.startTime} - {record.period?.endTime})</p>
                    <p>Subject: {record.subject?.name}</p>
                    <p>Section: {record.section?.name}</p>
                    <div className="attendance-summary">
                      <p>Total Students: {record.attendance?.length || 0}</p>
                      <p>Present: {record.attendance?.filter(a => a.status === 'present').length || 0}</p>
                      <p>Absent: {record.attendance?.filter(a => a.status === 'absent').length || 0}</p>
                      <p>Late: {record.attendance?.filter(a => a.status === 'late').length || 0}</p>
                    </div>
                    <details>
                      <summary>View Student Details</summary>
                      <div className="student-attendance-list">
                        {record.attendance?.map(att => (
                          <div key={att.studentId} className="student-attendance-item">
                            <span>{att.student?.name} ({att.student?.studentDetails?.rollNo})</span>
                            <span className={`status ${att.status}`}>{att.status}</span>
                          </div>
                        ))}
                      </div>
                    </details>
                  </div>
                ))
              ) : (
                <p>No attendance records found for this section and subject.</p>
              )}
            </div>
          </div>
        )}

        {/* Marks Records View */}
        {showMarksRecords && (
          <div className="marks-records">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2>Marks Records</h2>
              <button onClick={() => setShowMarksRecords(false)} style={{padding: '8px 16px'}}>Close</button>
            </div>
            <div className="records-list">
              {marksData.length > 0 ? (
                marksData.map(record => (
                  <div key={record._id} className="record-card">
                    <h3>Student: {record.student?.name} ({record.student?.studentDetails?.rollNo})</h3>
                    <p>Subject: {record.subject?.name}</p>
                    <p>Section: {record.section?.name}</p>
                    <p>Semester: {record.semester}</p>
                    <p>Internal Marks: {record.internalMarks}/100</p>
                    <p>Exam Type: {record.examType}</p>
                    <p>Submitted: {new Date(record.createdAt).toLocaleDateString()}</p>
                  </div>
                ))
              ) : (
                <p>No marks records found for this section and subject.</p>
              )}
            </div>
          </div>
        )}

        {/* Create Assignment Modal */}
        {showCreateAssignment && (
          <div className="modal">
            <div className="modal-content">
              <h2>Create Assignment</h2>
              <form onSubmit={handleCreateAssignment}>
                <input
                  type="text"
                  name="title"
                  placeholder="Assignment Title"
                  required
                />
                
                <textarea
                  name="description"
                  placeholder="Assignment Description"
                  rows="4"
                  required
                />
                
                <input
                  type="datetime-local"
                  name="dueDate"
                  required
                />
                
                <input
                  type="number"
                  name="maxMarks"
                  placeholder="Maximum Marks"
                  min="1"
                  required
                />
                
                <div className="modal-actions">
                  <button type="submit">Create Assignment</button>
                  <button type="button" onClick={() => setShowCreateAssignment(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Attendance Form Modal */}
        {showAttendanceForm && (
          <div className="modal large">
            <div className="modal-content">
              <h2>Mark Attendance - {selectedSection?.name}</h2>
              <form onSubmit={handleAttendanceMarking}>
                <div className="form-row">
                  <input
                    type="date"
                    name="date"
                    required
                  />
                  <input
                    type="number"
                    name="periodNumber"
                    placeholder="Period Number"
                    required
                  />
                </div>
                <div className="form-row">
                  <input
                    type="time"
                    name="startTime"
                    placeholder="Start Time"
                    required
                  />
                  <input
                    type="time"
                    name="endTime"
                    placeholder="End Time"
                    required
                  />
                </div>

                <h3>Student Attendance</h3>
                <div className="attendance-list">
                  {students.map(student => (
                    <div key={student._id} className="attendance-item">
                      <span>{student.name} ({student.studentDetails?.rollNo})</span>
                      <select
                        value={attendanceRecords.find(r => r.studentId === student._id)?.status || ''}
                        onChange={(e) => {
                          const studentId = student._id;
                          const status = e.target.value;
                          setAttendanceRecords(prev => {
                            const existing = prev.findIndex(r => r.studentId === studentId);
                            if (existing > -1) {
                              const updated = [...prev];
                              updated[existing] = { studentId, status };
                              return updated;
                            } else {
                              return [...prev, { studentId, status }];
                            }
                          });
                        }}
                        required
                      >
                        <option value="">Select Status</option>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="late">Late</option>
                      </select>
                    </div>
                  ))}
                </div>

                <div className="modal-actions">
                  <button type="submit">Submit Attendance</button>
                  <button type="button" onClick={() => setShowAttendanceForm(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Marks Form Modal */}
        {showMarksForm && (
          <div className="modal">
            <div className="modal-content">
              <h2>Submit Internal Marks</h2>
              <form onSubmit={handleMarksSubmission}>
                <select name="studentId" required>
                  <option value="">Select Student</option>
                  {students.map(student => (
                    <option key={student._id} value={student._id}>
                      {student.name} ({student.studentDetails?.rollNo})
                    </option>
                  ))}
                </select>
                
                <input
                  type="number"
                  name="internalMarks"
                  placeholder="Internal Marks (0-100)"
                  min="0"
                  max="100"
                  required
                />
                
                <div className="modal-actions">
                  <button type="submit">Submit Marks</button>
                  <button type="button" onClick={() => setShowMarksForm(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FacultyDashboard;