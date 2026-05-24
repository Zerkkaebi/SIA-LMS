import { useState, useEffect } from 'react';
import api from '../../services/api';

function normalizeCourseId(enrollment) {
  if (!enrollment) return null;
  if (typeof enrollment.courseId === 'object' && enrollment.courseId !== null) {
    return enrollment.courseId._id || enrollment.courseId;
  }
  return enrollment.courseId;
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalInstructors: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    activeAnnouncements: 0
  });
  const [subjectEnrollmentCounts, setSubjectEnrollmentCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const results = await Promise.allSettled([
        api.getStudents(),
        api.getInstructors(),
        api.getCourses(),
        api.getEnrollments(),
        api.getAnnouncements({ isActive: true })
      ]);

      const [studentsRes, instructorsRes, coursesRes, enrollmentsRes, announcementsRes] = results;
      const students = (studentsRes.status === 'fulfilled' && studentsRes.value?.data) || [];
      const instructors = (instructorsRes.status === 'fulfilled' && instructorsRes.value?.data) || [];
      const courses = (coursesRes.status === 'fulfilled' && coursesRes.value?.data) || [];
      const enrollments = (enrollmentsRes.status === 'fulfilled' && enrollmentsRes.value?.data) || [];
      const announcements = (announcementsRes.status === 'fulfilled' && announcementsRes.value?.data) || [];

      setStats({
        totalStudents: students.length,
        totalInstructors: instructors.length,
        totalCourses: courses.length,
        totalEnrollments: enrollments.length,
        activeAnnouncements: announcements.length
      });

      const countsByCourse = courses.map(course => ({
        label: course.courseName || course.courseCode || 'Unnamed Subject',
        count: enrollments.filter(enrollment => normalizeCourseId(enrollment) === course._id).length
      }));

      const sortedCounts = countsByCourse
        .filter(course => course.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setSubjectEnrollmentCounts(sortedCounts.length ? sortedCounts : courses.slice(0, 5).map(course => ({
        label: course.courseName || course.courseCode || 'Unnamed Subject',
        count: 0
      })));

      const failures = results.filter(r => r.status === 'rejected');
      if (failures.length > 0) {
        console.warn('Some dashboard data failed to load:', failures);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(`Failed to load dashboard statistics: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const renderBar = (label, value, max, color) => {
    const width = max > 0 ? `${Math.max(8, (value / max) * 100)}%` : '8%';
    return (
      <div style={{ display: 'grid', gap: '8px', alignItems: 'center' }} key={label}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
        <div style={{ background: '#e5e7eb', borderRadius: '999px', overflow: 'hidden', height: '16px' }}>
          <div style={{ width, background: color, height: '100%', borderRadius: '999px' }} />
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="card">
        <h2>Dashboard Overview</h2>
        <p className="muted small">Loading statistics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <h2>Dashboard Overview</h2>
        <p style={{ color: 'red' }}>{error}</p>
        <button className="btn small" onClick={fetchDashboardData}>Retry</button>
      </div>
    );
  }

  const graphItems = [
    { label: 'Total Enrolled in Subjects', value: stats.totalEnrollments, color: '#4338ca' },
    { label: 'Total Students', value: stats.totalStudents, color: '#16a34a' },
    { label: 'Total Instructors', value: stats.totalInstructors, color: '#0ea5e9' }
  ];

  const maxGraphValue = Math.max(...graphItems.map(item => item.value), 1);

  return (
    <div className="card">
      <h2>Dashboard Overview</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '16px' }}>
        <div className="card small" style={{ background: '#f0f9ff', border: '1px solid #0ea5e9' }}>
          <h3 style={{ margin: 0, fontSize: '2rem', color: '#0284c7' }}>{stats.totalStudents}</h3>
          <p className="muted small" style={{ margin: '4px 0 0' }}>Total Students</p>
        </div>
        <div className="card small" style={{ background: '#f0fdf4', border: '1px solid #22c55e' }}>
          <h3 style={{ margin: 0, fontSize: '2rem', color: '#16a34a' }}>{stats.totalInstructors}</h3>
          <p className="muted small" style={{ margin: '4px 0 0' }}>Total Instructors</p>
        </div>
        <div className="card small" style={{ background: '#fefce8', border: '1px solid #eab308' }}>
          <h3 style={{ margin: 0, fontSize: '2rem', color: '#ca8a04' }}>{stats.totalCourses}</h3>
          <p className="muted small" style={{ margin: '4px 0 0' }}>Total Courses</p>
        </div>
        <div className="card small" style={{ background: '#fdf4ff', border: '1px solid #a855f7' }}>
          <h3 style={{ margin: 0, fontSize: '2rem', color: '#9333ea' }}>{stats.totalEnrollments}</h3>
          <p className="muted small" style={{ margin: '4px 0 0' }}>Total Enrollments</p>
        </div>
        <div className="card small" style={{ background: '#fef2f2', border: '1px solid #ef4444' }}>
          <h3 style={{ margin: 0, fontSize: '2rem', color: '#dc2626' }}>{stats.activeAnnouncements}</h3>
          <p className="muted small" style={{ margin: '4px 0 0' }}>Active Announcements</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: '20px', padding: '20px', background: '#ffffff', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ margin: 0 }}>Smart Dashboard Graph</h3>
            <p className="muted small" style={{ marginTop: '8px' }}>
              Tracking total enrolled subjects, instructor count, and student count.
            </p>
          </div>
          <button className="btn ghost small" onClick={fetchDashboardData}>Refresh</button>
        </div>

        <div style={{ display: 'grid', gap: '16px', marginTop: '18px' }}>
          {graphItems.map(item => renderBar(item.label, item.value, maxGraphValue, item.color))}
        </div>

        <div style={{ marginTop: '24px' }}>
          <h4 style={{ margin: '0 0 12px 0' }}>Top Subjects by Enrollment</h4>
          {subjectEnrollmentCounts.length > 0 ? (
            <div style={{ display: 'grid', gap: '12px' }}>
              {subjectEnrollmentCounts.map(subject => (
                <div key={subject.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <span>{subject.label}</span>
                  <span style={{ fontWeight: 700 }}>{subject.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted small">No subject enrollment data available yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
  