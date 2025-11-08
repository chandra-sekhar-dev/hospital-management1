import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { FileText, Users, LogOut, Plus, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LabTechnicianDashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [labReports, setLabReports] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showReportModal, setShowReportModal] = useState(false);
  
  const [reportForm, setReportForm] = useState({
    patient_id: '',
    test_name: '',
    test_type: '',
    result: '',
    notes: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [reportsRes, patientsRes] = await Promise.all([
        axios.get(`${API}/lab-reports`, config),
        axios.get(`${API}/patients`, config)
      ]);

      setLabReports(reportsRes.data);
      setPatients(patientsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  const handleCreateReport = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/lab-reports`, reportForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Lab report created successfully');
      setShowReportModal(false);
      setReportForm({
        patient_id: '',
        test_name: '',
        test_type: '',
        result: '',
        notes: '',
        date: new Date().toISOString().split('T')[0]
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to create lab report');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <div className="dashboard-container" data-testid="lab-dashboard">
      <div className="navbar">
        <div className="navbar-brand">CareFlow - Lab Department</div>
        <div className="navbar-user">
          <span className="font-semibold" data-testid="lab-tech-name">{user.name}</span>
          <button onClick={handleLogout} className="btn-secondary" data-testid="logout-btn">
            <LogOut className="inline w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="stat-card" data-testid="stat-reports">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Lab Reports</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{labReports.length}</p>
            </div>
            <FileText className="w-12 h-12 text-purple-500" />
          </div>
        </div>

        <div className="stat-card" data-testid="stat-patients">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Patients</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{patients.length}</p>
            </div>
            <Users className="w-12 h-12 text-sky-500" />
          </div>
        </div>
      </div>

      <div className="mb-6">
        <button
          onClick={() => setShowReportModal(true)}
          className="btn-primary"
          data-testid="create-report-btn"
        >
          <Plus className="inline w-4 h-4 mr-2" />
          Create Lab Report
        </button>
      </div>

      <div className="data-table" data-testid="reports-table">
        <h2 className="text-xl font-bold text-gray-800 mb-4">All Lab Reports</h2>
        <table>
          <thead>
            <tr>
              <th>Patient Name</th>
              <th>Test Name</th>
              <th>Test Type</th>
              <th>Result</th>
              <th>Date</th>
              <th>Technician</th>
            </tr>
          </thead>
          <tbody>
            {labReports.map((report) => (
              <tr key={report.id}>
                <td>{report.patient_name}</td>
                <td>{report.test_name}</td>
                <td>{report.test_type}</td>
                <td>{report.result}</td>
                <td>{report.date}</td>
                <td>{report.technician_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showReportModal && (
        <div className="modal-overlay" data-testid="report-modal">
          <div className="modal-content">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Create Lab Report</h2>
              <button onClick={() => setShowReportModal(false)} data-testid="close-modal-btn">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateReport}>
              <div className="form-group">
                <label className="form-label">Patient *</label>
                <select
                  className="form-select"
                  value={reportForm.patient_id}
                  onChange={(e) => setReportForm({ ...reportForm, patient_id: e.target.value })}
                  required
                  data-testid="select-patient"
                >
                  <option value="">Select Patient</option>
                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Test Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Complete Blood Count"
                  value={reportForm.test_name}
                  onChange={(e) => setReportForm({ ...reportForm, test_name: e.target.value })}
                  required
                  data-testid="input-test-name"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Test Type *</label>
                <select
                  className="form-select"
                  value={reportForm.test_type}
                  onChange={(e) => setReportForm({ ...reportForm, test_type: e.target.value })}
                  required
                  data-testid="select-test-type"
                >
                  <option value="">Select Test Type</option>
                  <option value="blood">Blood Test</option>
                  <option value="urine">Urine Test</option>
                  <option value="xray">X-Ray</option>
                  <option value="mri">MRI</option>
                  <option value="ct_scan">CT Scan</option>
                  <option value="ultrasound">Ultrasound</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Result *</label>
                <textarea
                  className="form-textarea"
                  placeholder="Enter test results and findings"
                  value={reportForm.result}
                  onChange={(e) => setReportForm({ ...reportForm, result: e.target.value })}
                  required
                  data-testid="input-result"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea
                  className="form-textarea"
                  placeholder="Additional notes or observations"
                  value={reportForm.notes}
                  onChange={(e) => setReportForm({ ...reportForm, notes: e.target.value })}
                  data-testid="input-notes"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date *</label>
                <input
                  type="date"
                  className="form-input"
                  value={reportForm.date}
                  onChange={(e) => setReportForm({ ...reportForm, date: e.target.value })}
                  required
                  data-testid="input-date"
                />
              </div>

              <button type="submit" className="btn-primary w-full" data-testid="submit-report-btn">
                Create Report
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LabTechnicianDashboard;