import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Calendar, FileText, Users, Shield, Clock } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <div className="landing-hero">
        <div className="container mx-auto px-4 z-10 relative">
          <div className="text-center text-white">
            <div className="flex justify-center mb-6">
              <Activity className="w-20 h-20" strokeWidth={2} />
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6" data-testid="landing-title">
              CareFlow System
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-50 max-w-2xl mx-auto">
              Complete Hospital Management Solution for Modern Healthcare
            </p>
            <button
              onClick={() => navigate('/login')}
              className="btn-primary text-lg px-8 py-4"
              data-testid="get-started-btn"
            >
              Get Started
            </button>
          </div>
        </div>
      </div>

      <div className="py-20 px-4" style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)' }}>
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-gray-800">
            Powerful Features for Every Role
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="glass-card text-center" data-testid="feature-patients">
              <Users className="w-12 h-12 mx-auto mb-4 text-sky-600" />
              <h3 className="text-xl font-bold mb-3 text-gray-800">Patient Management</h3>
              <p className="text-gray-600">
                Comprehensive patient records, medical history, and real-time data access
              </p>
            </div>

            <div className="glass-card text-center" data-testid="feature-appointments">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-sky-600" />
              <h3 className="text-xl font-bold mb-3 text-gray-800">Smart Scheduling</h3>
              <p className="text-gray-600">
                Efficient appointment booking with doctor availability tracking
              </p>
            </div>

            <div className="glass-card text-center" data-testid="feature-records">
              <FileText className="w-12 h-12 mx-auto mb-4 text-sky-600" />
              <h3 className="text-xl font-bold mb-3 text-gray-800">Digital Records</h3>
              <p className="text-gray-600">
                Secure prescriptions, lab reports, and medical documentation
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-card text-center" data-testid="feature-security">
              <Shield className="w-12 h-12 mx-auto mb-4 text-sky-600" />
              <h3 className="text-xl font-bold mb-3 text-gray-800">Role-Based Access</h3>
              <p className="text-gray-600">
                Secure authentication for Admins, Doctors, Receptionists, Lab Technicians
              </p>
            </div>

            <div className="glass-card text-center" data-testid="feature-billing">
              <Activity className="w-12 h-12 mx-auto mb-4 text-sky-600" />
              <h3 className="text-xl font-bold mb-3 text-gray-800">Billing System</h3>
              <p className="text-gray-600">
                Automated billing, payment tracking, and financial management
              </p>
            </div>

            <div className="glass-card text-center" data-testid="feature-realtime">
              <Clock className="w-12 h-12 mx-auto mb-4 text-sky-600" />
              <h3 className="text-xl font-bold mb-3 text-gray-800">Real-Time Updates</h3>
              <p className="text-gray-600">
                Instant notifications and live dashboard analytics
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-sky-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-lg">&copy; 2025 CareFlow System. Modern Hospital Management.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;