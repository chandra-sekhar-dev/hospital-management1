# 🏥 CareFlow Hospital Management System

A comprehensive, full-stack hospital management system built for modern healthcare facilities. This system streamlines patient management, appointment scheduling, medical records, lab reports, and billing processes with role-based access control.

## 🎯 Features

### 🔐 **Role-Based Access Control**
- **Admin**: System overview, analytics, user management
- **Doctor**: Patient records, appointments, prescriptions
- **Receptionist**: Patient registration, appointment scheduling, billing
- **Lab Technician**: Lab reports, test management

### 💡 **Core Modules**

#### 👥 Patient Management
- Complete patient registration with medical history
- Blood group, allergies, and contact information
- Secure patient data storage
- Search and filter capabilities

#### 📅 Appointment Scheduling
- Real-time appointment booking
- Doctor availability tracking
- Appointment status management (scheduled, completed, cancelled)
- Date and time slot selection

#### 💊 Prescription Management
- Digital prescription creation by doctors
- Medication details with dosage and instructions
- Diagnosis recording
- Patient prescription history

#### 🔬 Lab Reports
- Digital lab report creation
- Multiple test types (Blood, Urine, X-Ray, MRI, CT Scan, Ultrasound)
- Test results and findings documentation
- Patient lab history tracking

#### 💰 Billing System
- Invoice generation
- Payment tracking (Cash, Card, Insurance, Online)
- Bill status management (Pending, Paid, Partial)
- Financial overview

#### 📊 Dashboard Analytics
- Real-time statistics
- Patient count, appointment tracking
- Pending bills overview
- Today's appointments view

## 🚀 Tech Stack

### **Backend**
- **FastAPI** - Modern, fast Python web framework
- **MongoDB** - NoSQL database for flexible data storage
- **Motor** - Async MongoDB driver
- **PyJWT** - JSON Web Token authentication
- **Passlib + Bcrypt** - Secure password hashing
- **Pydantic** - Data validation

### **Frontend**
- **React 19** - Modern UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn/UI** - Beautiful component library
- **Lucide React** - Icon library
- **Sonner** - Toast notifications

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- MongoDB running locally or remote connection
- Yarn package manager

## 🛠️ Installation & Setup

### **1. Clone the Repository**
```bash
git clone <repository-url>
cd careflow-hospital-management
```

### **2. Backend Setup**

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Configure environment variables
# Edit backend/.env file with your settings:
# MONGO_URL="mongodb://localhost:27017"
# DB_NAME="hospital_db"
# SECRET_KEY="your-secret-key-here"
# CORS_ORIGINS="*"

# Start the backend server
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

Backend will be running at: `http://localhost:8001`

### **3. Frontend Setup**

```bash
cd frontend

# Install dependencies using Yarn
yarn install

# Configure environment variables
# Edit frontend/.env file:
# REACT_APP_BACKEND_URL=http://localhost:8001

# Start the development server
yarn start
```

Frontend will be running at: `http://localhost:3000`

## 📖 Usage Guide

### **Step 1: Register Users**
1. Navigate to the landing page
2. Click "Get Started"
3. Register users with different roles:
   - Admin
   - Doctor (with specialization)
   - Receptionist
   - Lab Technician

### **Step 2: Login**
1. Use registered credentials to login
2. System redirects to role-specific dashboard

### **Step 3: Receptionist Workflow**
1. **Register Patients**: Add new patients with complete information
2. **Schedule Appointments**: Book appointments with available doctors
3. **Create Bills**: Generate invoices for services

### **Step 4: Doctor Workflow**
1. **View Appointments**: Check scheduled appointments
2. **Create Prescriptions**: Write prescriptions for patients
3. **Update Status**: Mark appointments as completed

### **Step 5: Lab Technician Workflow**
1. **Create Lab Reports**: Add test results for patients
2. **Manage Tests**: Track different test types
3. **View History**: Access previous lab reports

### **Step 6: Admin Workflow**
1. **System Overview**: Monitor overall hospital statistics
2. **View Reports**: Access patient and appointment data
3. **Track Metrics**: Monitor pending bills and appointments

## 🔑 Default Test Credentials

After registration, you can use these example credentials:

**Doctor:**
- Email: `doctor@careflow.com`
- Password: `doctor123`

**Receptionist:**
- Email: `receptionist@careflow.com`
- Password: `reception123`

**Lab Technician:**
- Email: `lab@careflow.com`
- Password: `lab123`

**Admin:**
- Email: `admin@careflow.com`
- Password: `admin123`

## 🌐 API Endpoints

### **Authentication**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### **Patients**
- `GET /api/patients` - List all patients
- `POST /api/patients` - Register new patient
- `GET /api/patients/{id}` - Get patient details
- `PUT /api/patients/{id}` - Update patient

### **Appointments**
- `GET /api/appointments` - List appointments
- `POST /api/appointments` - Schedule appointment
- `PUT /api/appointments/{id}` - Update appointment

### **Prescriptions**
- `GET /api/prescriptions` - List prescriptions
- `POST /api/prescriptions` - Create prescription

### **Lab Reports**
- `GET /api/lab-reports` - List lab reports
- `POST /api/lab-reports` - Create lab report

### **Billing**
- `GET /api/billing` - List bills
- `POST /api/billing` - Create bill

### **Dashboard**
- `GET /api/dashboard/stats` - Get statistics
- `GET /api/doctors` - List all doctors

## 🎨 Design Features

- **Modern UI/UX**: Clean, professional healthcare design
- **Responsive**: Works on desktop, tablet, and mobile
- **Glassmorphism**: Beautiful glass-card effects
- **Smooth Animations**: Hover effects and transitions
- **Professional Color Scheme**: Medical-themed blue palette
- **Accessible Forms**: Easy-to-use input fields and selectors
- **Real-time Feedback**: Toast notifications for actions

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: Bcrypt encryption
- **Role-Based Access**: Protected routes per user role
- **CORS Configuration**: Controlled cross-origin requests
- **Input Validation**: Pydantic models for data validation

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 🐛 Troubleshooting

### **Backend not starting:**
- Check MongoDB is running
- Verify environment variables in `.env`
- Check port 8001 is available

### **Frontend not loading:**
- Ensure backend is running first
- Check `REACT_APP_BACKEND_URL` in frontend `.env`
- Clear browser cache
- Run `yarn install` again

### **Authentication errors:**
- Clear localStorage in browser
- Re-register user
- Check SECRET_KEY in backend `.env`

## 📊 Database Schema

### **Collections:**
- `users` - All system users (admin, doctor, receptionist, lab_technician)
- `patients` - Patient records
- `appointments` - Appointment schedules
- `prescriptions` - Medical prescriptions
- `lab_reports` - Laboratory test reports
- `billing` - Financial records

## 🚢 Deployment

### **Backend Deployment:**
1. Set up MongoDB Atlas or hosted MongoDB
2. Configure production environment variables
3. Deploy to services like:
   - Heroku
   - AWS EC2
   - DigitalOcean
   - Google Cloud Run

### **Frontend Deployment:**
1. Build production bundle: `yarn build`
2. Deploy to:
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - GitHub Pages

## 🤝 Contributing

This is a hackathon project. Feel free to fork and improve!

## 📄 License

MIT License - Feel free to use this project for your hackathon or learning purposes.

## 🎯 Hackathon Winning Features

1. **Complete Solution**: All core features implemented
2. **Role-Based System**: 4 distinct user roles
3. **Modern Tech Stack**: Latest frameworks and libraries
4. **Beautiful UI**: Professional, medical-themed design
5. **Real Functionality**: Fully working backend and frontend
6. **Security**: JWT auth, password hashing
7. **Scalable**: MongoDB for flexible data storage
8. **Professional Code**: Clean, well-structured codebase

## 📞 Support

For questions or issues, please create an issue in the repository.

---

**Built with ❤️ for Modern Healthcare**
#   h o s p i t a l - m a n a g e m e n t  
 #   h o s p i t a l - m a n a g e m e n t 1  
 