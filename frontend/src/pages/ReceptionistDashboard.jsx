import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Users, Calendar, DollarSign, LogOut, Plus, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ReceptionistDashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [billings, setBillings] = useState([]);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showBillingModal, setShowBillingModal] = useState(false);
  
  const [patientForm, setPatientForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    date_of_birth: '',
    gender: 'male',
    blood_group: '',
    medical_history: '',
    allergies: ''
  });

  const [appointmentForm, setAppointmentForm] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    reason: '',
    notes: ''
  });

  const [billingForm, setBillingForm] = useState({
    patient_id: '',
    items: '',
    total_amount: 0,
    paid_amount: 0,
    payment_method: 'cash'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [patientsRes, appointmentsRes, doctorsRes, billingsRes] = await Promise.all([
        axios.get(`${API}/patients`, config),
        axios.get(`${API}/appointments`, config),
        axios.get(`${API}/doctors`, config),
        axios.get(`${API}/billing`, config)
      ]);

      setPatients(patientsRes.data);
      setAppointments(appointmentsRes.data);
      setDoctors(doctorsRes.data);
      setBillings(billingsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  const handleCreatePatient = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/patients`, patientForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Patient registered successfully');
      setShowPatientModal(false);
      setPatientForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        date_of_birth: '',
        gender: 'male',
        blood_group: '',
        medical_history: '',
        allergies: ''
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to register patient');
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/appointments`, appointmentForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Appointment scheduled successfully');
      setShowAppointmentModal(false);
      setAppointmentForm({
        patient_id: '',
        doctor_id: '',
        appointment_date: '',
        appointment_time: '',
        reason: '',
        notes: ''
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to schedule appointment');
    }
  };

  const handleCreateBilling = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/billing`, billingForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Bill created successfully');
      setShowBillingModal(false);
      setBillingForm({
        patient_id: '',
        items: '',
        total_amount: 0,
        paid_amount: 0,
        payment_method: 'cash'
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to create bill');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <div className="dashboard-container" data-testid="receptionist-dashboard">
      <div className="navbar">
        <div className="navbar-brand">CareFlow - Reception Desk</div>
        <div className="navbar-user">
          <span className="font-semibold" data-testid="receptionist-name">{user.name}</span>
          <button onClick={handleLogout} className="btn-secondary" data-testid="logout-btn">
            <LogOut className="inline w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="stat-card" data-testid="stat-patients">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Patients</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{patients.length}</p>
            </div>
            <Users className="w-12 h-12 text-sky-500" />
          </div>
        </div>

        <div className="stat-card" data-testid="stat-appointments">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Appointments</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{appointments.length}</p>
            </div>
            <Calendar className="w-12 h-12 text-blue-500" />
          </div>
        </div>

        <div className="stat-card" data-testid="stat-billing">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Bills</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{billings.length}</p>
            </div>
            <DollarSign className="w-12 h-12 text-green-500" />
          </div>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setShowPatientModal(true)}
          className="btn-primary"
          data-testid="register-patient-btn"
        >
          <Plus className="inline w-4 h-4 mr-2" />
          Register Patient
        </button>
        <button
          onClick={() => setShowAppointmentModal(true)}
          className="btn-primary"
          data-testid="schedule-appointment-btn"
        >
          <Plus className="inline w-4 h-4 mr-2" />
          Schedule Appointment
        </button>
        <button
          onClick={() => setShowBillingModal(true)}
          className="btn-primary"
          data-testid="create-bill-btn"
        >
          <Plus className="inline w-4 h-4 mr-2" />
          Create Bill
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="data-table" data-testid="patients-table">
          <h2 className="text-xl font-bold text-gray-800 mb-4">All Patients</h2>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Blood Group</th>
                <th>Gender</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id}>
                  <td>{patient.name}</td>
                  <td>{patient.phone}</td>
                  <td>{patient.blood_group || 'N/A'}</td>
                  <td className="capitalize">{patient.gender}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="data-table" data-testid="appointments-table">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Today's Appointments</h2>
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.slice(0, 10).map((appt) => (
                <tr key={appt.id}>
                  <td>{appt.patient_name}</td>
                  <td>{appt.doctor_name}</td>
                  <td>{appt.appointment_time}</td>
                  <td>
                    <span className={`status-badge status-${appt.status}`}>
                      {appt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Modal */}
      {showPatientModal && (
        <div className="modal-overlay" data-testid="patient-modal">
          <div className="modal-content">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Register New Patient</h2>
              <button onClick={() => setShowPatientModal(false)} data-testid="close-modal-btn">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreatePatient}>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={patientForm.name}
                    onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                    required
                    data-testid="input-name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className="form-input"
                    value={patientForm.email}
                    onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })}
                    required
                    data-testid="input-email"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone *</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={patientForm.phone}
                    onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                    required
                    data-testid="input-phone"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date of Birth *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={patientForm.date_of_birth}
                    onChange={(e) => setPatientForm({ ...patientForm, date_of_birth: e.target.value })}
                    required
                    data-testid="input-dob"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Gender *</label>
                  <select
                    className="form-select"
                    value={patientForm.gender}
                    onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                    data-testid="select-gender"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Blood Group</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., A+"
                    value={patientForm.blood_group}
                    onChange={(e) => setPatientForm({ ...patientForm, blood_group: e.target.value })}
                    data-testid="input-blood-group"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Address *</label>
                <textarea
                  className="form-textarea"
                  value={patientForm.address}
                  onChange={(e) => setPatientForm({ ...patientForm, address: e.target.value })}
                  required
                  data-testid="input-address"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Medical History</label>
                <textarea
                  className="form-textarea"
                  value={patientForm.medical_history}
                  onChange={(e) => setPatientForm({ ...patientForm, medical_history: e.target.value })}
                  data-testid="input-medical-history"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Allergies</label>
                <input
                  type="text"
                  className="form-input"
                  value={patientForm.allergies}
                  onChange={(e) => setPatientForm({ ...patientForm, allergies: e.target.value })}
                  data-testid="input-allergies"
                />
              </div>
              <button type="submit" className="btn-primary w-full" data-testid="submit-patient-btn">
                Register Patient
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Appointment Modal */}
      {showAppointmentModal && (
        <div className="modal-overlay" data-testid="appointment-modal">
          <div className="modal-content">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Schedule Appointment</h2>
              <button onClick={() => setShowAppointmentModal(false)} data-testid="close-appointment-modal-btn">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateAppointment}>
              <div className="form-group">
                <label className="form-label">Patient *</label>
                <select
                  className="form-select"
                  value={appointmentForm.patient_id}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, patient_id: e.target.value })}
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
                <label className="form-label">Doctor *</label>
                <select
                  className="form-select"
                  value={appointmentForm.doctor_id}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, doctor_id: e.target.value })}
                  required
                  data-testid="select-doctor"
                >
                  <option value="">Select Doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.specialization || 'General'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={appointmentForm.appointment_date}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, appointment_date: e.target.value })}
                    required
                    data-testid="input-date"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Time *</label>
                  <input
                    type="time"
                    className="form-input"
                    value={appointmentForm.appointment_time}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, appointment_time: e.target.value })}
                    required
                    data-testid="input-time"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Reason *</label>
                <textarea
                  className="form-textarea"
                  value={appointmentForm.reason}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, reason: e.target.value })}
                  required
                  data-testid="input-reason"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea
                  className="form-textarea"
                  value={appointmentForm.notes}
                  onChange={(e) => setAppointmentForm({ ...appointmentForm, notes: e.target.value })}
                  data-testid="input-notes"
                />
              </div>
              <button type="submit" className="btn-primary w-full" data-testid="submit-appointment-btn">
                Schedule Appointment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Billing Modal */}
      {showBillingModal && (
        <div className="modal-overlay" data-testid="billing-modal">
          <div className="modal-content">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Create Bill</h2>
              <button onClick={() => setShowBillingModal(false)} data-testid="close-billing-modal-btn">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateBilling}>
              <div className="form-group">
                <label className="form-label">Patient *</label>
                <select
                  className="form-select"
                  value={billingForm.patient_id}
                  onChange={(e) => setBillingForm({ ...billingForm, patient_id: e.target.value })}
                  required
                  data-testid="select-billing-patient"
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
                <label className="form-label">Items/Services *</label>
                <textarea
                  className="form-textarea"
                  placeholder="Consultation, Lab Tests, Medicines, etc."
                  value={billingForm.items}
                  onChange={(e) => setBillingForm({ ...billingForm, items: e.target.value })}
                  required
                  data-testid="input-items"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Total Amount *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={billingForm.total_amount}
                    onChange={(e) => setBillingForm({ ...billingForm, total_amount: parseFloat(e.target.value) })}
                    required
                    data-testid="input-total-amount"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Paid Amount *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={billingForm.paid_amount}
                    onChange={(e) => setBillingForm({ ...billingForm, paid_amount: parseFloat(e.target.value) })}
                    required
                    data-testid="input-paid-amount"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Payment Method *</label>
                <select
                  className="form-select"
                  value={billingForm.payment_method}
                  onChange={(e) => setBillingForm({ ...billingForm, payment_method: e.target.value })}
                  data-testid="select-payment-method"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="insurance">Insurance</option>
                  <option value="online">Online</option>
                </select>
              </div>
              <button type="submit" className="btn-primary w-full" data-testid="submit-billing-btn">
                Create Bill
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReceptionistDashboard;