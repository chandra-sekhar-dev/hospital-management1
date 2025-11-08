import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Users, Calendar, FileText, LogOut, Plus, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DoctorDashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    patient_id: '',
    medications: '',
    dosage: '',
    instructions: '',
    diagnosis: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [appointmentsRes, patientsRes, prescriptionsRes] = await Promise.all([
        axios.get(`${API}/appointments`, config),
        axios.get(`${API}/patients`, config),
        axios.get(`${API}/prescriptions`, config)
      ]);

      setAppointments(appointmentsRes.data);
      setPatients(patientsRes.data);
      setPrescriptions(prescriptionsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/prescriptions`, prescriptionForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Prescription created successfully');
      setShowPrescriptionModal(false);
      setPrescriptionForm({
        patient_id: '',
        medications: '',
        dosage: '',
        instructions: '',
        diagnosis: '',
        date: new Date().toISOString().split('T')[0]
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to create prescription');
    }
  };

  const handleUpdateAppointment = async (appointmentId, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API}/appointments/${appointmentId}?status=${status}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Appointment updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update appointment');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <div className="dashboard-container" data-testid="doctor-dashboard">
      <div className="navbar">
        <div className="navbar-brand">CareFlow - Doctor Dashboard</div>
        <div className="navbar-user">
          <span className="font-semibold" data-testid="doctor-name">{user.name}</span>
          <button onClick={handleLogout} className="btn-secondary" data-testid="logout-btn">
            <LogOut className="inline w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="stat-card" data-testid="stat-appointments">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">My Appointments</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{appointments.length}</p>
            </div>
            <Calendar className="w-12 h-12 text-blue-500" />
          </div>
        </div>

        <div className="stat-card" data-testid="stat-patients">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Patients</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{patients.length}</p>
            </div>
            <Users className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="stat-card" data-testid="stat-prescriptions">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Prescriptions</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{prescriptions.length}</p>
            </div>
            <FileText className="w-12 h-12 text-purple-500" />
          </div>
        </div>
      </div>

      <div className="mb-6">
        <button
          onClick={() => setShowPrescriptionModal(true)}
          className="btn-primary"
          data-testid="create-prescription-btn"
        >
          <Plus className="inline w-4 h-4 mr-2" />
          Create Prescription
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        <div className="data-table" data-testid="appointments-table">
          <h2 className="text-xl font-bold text-gray-800 mb-4">My Appointments</h2>
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt.id}>
                  <td>{appt.patient_name}</td>
                  <td>{appt.appointment_date}</td>
                  <td>{appt.appointment_time}</td>
                  <td>
                    <span className={`status-badge status-${appt.status}`}>
                      {appt.status}
                    </span>
                  </td>
                  <td>
                    {appt.status === 'scheduled' && (
                      <button
                        onClick={() => handleUpdateAppointment(appt.id, 'completed')}
                        className="text-green-600 hover:text-green-700 text-sm font-semibold"
                        data-testid="complete-appointment-btn"
                      >
                        Complete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="data-table" data-testid="prescriptions-table">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Prescriptions</h2>
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Diagnosis</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {prescriptions.slice(0, 10).map((presc) => (
                <tr key={presc.id}>
                  <td>{presc.patient_name}</td>
                  <td>{presc.diagnosis}</td>
                  <td>{presc.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showPrescriptionModal && (
        <div className="modal-overlay" data-testid="prescription-modal">
          <div className="modal-content">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Create Prescription</h2>
              <button onClick={() => setShowPrescriptionModal(false)} data-testid="close-modal-btn">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreatePrescription}>
              <div className="form-group">
                <label className="form-label">Patient</label>
                <select
                  className="form-select"
                  value={prescriptionForm.patient_id}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, patient_id: e.target.value })}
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
                <label className="form-label">Diagnosis</label>
                <input
                  type="text"
                  className="form-input"
                  value={prescriptionForm.diagnosis}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, diagnosis: e.target.value })}
                  required
                  data-testid="input-diagnosis"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Medications</label>
                <textarea
                  className="form-textarea"
                  value={prescriptionForm.medications}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, medications: e.target.value })}
                  required
                  data-testid="input-medications"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Dosage</label>
                <input
                  type="text"
                  className="form-input"
                  value={prescriptionForm.dosage}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, dosage: e.target.value })}
                  required
                  data-testid="input-dosage"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Instructions</label>
                <textarea
                  className="form-textarea"
                  value={prescriptionForm.instructions}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, instructions: e.target.value })}
                  required
                  data-testid="input-instructions"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={prescriptionForm.date}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, date: e.target.value })}
                  required
                  data-testid="input-date"
                />
              </div>

              <button type="submit" className="btn-primary w-full" data-testid="submit-prescription-btn">
                Create Prescription
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;