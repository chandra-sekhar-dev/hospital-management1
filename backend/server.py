from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.environ.get('SECRET_KEY', 'hospital-secret-key-change-in-production')
ALGORITHM = "HS256"
security = HTTPBearer()

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Enums
class UserRole(str, Enum):
    ADMIN = "admin"
    DOCTOR = "doctor"
    RECEPTIONIST = "receptionist"
    LAB_TECHNICIAN = "lab_technician"

class AppointmentStatus(str, Enum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class BillingStatus(str, Enum):
    PENDING = "pending"
    PAID = "paid"
    PARTIAL = "partial"

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    role: UserRole
    phone: Optional[str] = None
    specialization: Optional[str] = None  # For doctors
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: UserRole
    phone: Optional[str] = None
    specialization: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Patient(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    address: str
    date_of_birth: str
    gender: str
    blood_group: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_by: str

class PatientCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    address: str
    date_of_birth: str
    gender: str
    blood_group: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[str] = None

class Appointment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    patient_name: str
    doctor_id: str
    doctor_name: str
    appointment_date: str
    appointment_time: str
    reason: str
    status: AppointmentStatus = AppointmentStatus.SCHEDULED
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AppointmentCreate(BaseModel):
    patient_id: str
    doctor_id: str
    appointment_date: str
    appointment_time: str
    reason: str
    notes: Optional[str] = None

class Prescription(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    patient_name: str
    doctor_id: str
    doctor_name: str
    medications: str
    dosage: str
    instructions: str
    diagnosis: str
    date: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PrescriptionCreate(BaseModel):
    patient_id: str
    medications: str
    dosage: str
    instructions: str
    diagnosis: str
    date: str

class LabReport(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    patient_name: str
    test_name: str
    test_type: str
    result: str
    notes: Optional[str] = None
    technician_id: str
    technician_name: str
    date: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LabReportCreate(BaseModel):
    patient_id: str
    test_name: str
    test_type: str
    result: str
    notes: Optional[str] = None
    date: str

class Billing(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    patient_name: str
    items: str
    total_amount: float
    paid_amount: float
    status: BillingStatus
    payment_method: Optional[str] = None
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BillingCreate(BaseModel):
    patient_id: str
    items: str
    total_amount: float
    paid_amount: float
    payment_method: Optional[str] = None

# Helper functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=24)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

# Routes
@api_router.get("/")
async def root():
    return {"message": "Hospital Management System API"}

# Auth routes
@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_dict = user_data.model_dump(exclude={"password"})
    user_obj = User(**user_dict)
    doc = user_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['password'] = hash_password(user_data.password)
    
    await db.users.insert_one(doc)
    token = create_access_token({"user_id": user_obj.id, "role": user_obj.role})
    
    return {"token": token, "user": user_obj}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"user_id": user['id'], "role": user['role']})
    user.pop('password', None)
    
    return {"token": token, "user": user}

# Patient routes
@api_router.post("/patients", response_model=Patient)
async def create_patient(patient_data: PatientCreate, current_user: dict = Depends(get_current_user)):
    patient_dict = patient_data.model_dump()
    patient_dict['created_by'] = current_user['id']
    patient_obj = Patient(**patient_dict)
    doc = patient_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.patients.insert_one(doc)
    return patient_obj

@api_router.get("/patients", response_model=List[Patient])
async def get_patients(current_user: dict = Depends(get_current_user)):
    patients = await db.patients.find({}, {"_id": 0}).to_list(1000)
    for p in patients:
        if isinstance(p['created_at'], str):
            p['created_at'] = datetime.fromisoformat(p['created_at'])
    return patients

@api_router.get("/patients/{patient_id}", response_model=Patient)
async def get_patient(patient_id: str, current_user: dict = Depends(get_current_user)):
    patient = await db.patients.find_one({"id": patient_id}, {"_id": 0})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    if isinstance(patient['created_at'], str):
        patient['created_at'] = datetime.fromisoformat(patient['created_at'])
    return patient

@api_router.put("/patients/{patient_id}")
async def update_patient(patient_id: str, patient_data: PatientCreate, current_user: dict = Depends(get_current_user)):
    result = await db.patients.update_one({"id": patient_id}, {"$set": patient_data.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"message": "Patient updated successfully"}

# Appointment routes
@api_router.post("/appointments", response_model=Appointment)
async def create_appointment(appt_data: AppointmentCreate, current_user: dict = Depends(get_current_user)):
    patient = await db.patients.find_one({"id": appt_data.patient_id}, {"_id": 0})
    doctor = await db.users.find_one({"id": appt_data.doctor_id}, {"_id": 0})
    
    if not patient or not doctor:
        raise HTTPException(status_code=404, detail="Patient or Doctor not found")
    
    appt_dict = appt_data.model_dump()
    appt_dict['patient_name'] = patient['name']
    appt_dict['doctor_name'] = doctor['name']
    appt_obj = Appointment(**appt_dict)
    doc = appt_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.appointments.insert_one(doc)
    return appt_obj

@api_router.get("/appointments", response_model=List[Appointment])
async def get_appointments(current_user: dict = Depends(get_current_user)):
    query = {}
    if current_user['role'] == UserRole.DOCTOR:
        query['doctor_id'] = current_user['id']
    
    appointments = await db.appointments.find(query, {"_id": 0}).to_list(1000)
    for a in appointments:
        if isinstance(a['created_at'], str):
            a['created_at'] = datetime.fromisoformat(a['created_at'])
    return appointments

@api_router.put("/appointments/{appointment_id}")
async def update_appointment(appointment_id: str, status: AppointmentStatus, notes: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    update_data = {"status": status}
    if notes:
        update_data["notes"] = notes
    
    result = await db.appointments.update_one({"id": appointment_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Appointment updated successfully"}

# Prescription routes
@api_router.post("/prescriptions", response_model=Prescription)
async def create_prescription(presc_data: PrescriptionCreate, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != UserRole.DOCTOR:
        raise HTTPException(status_code=403, detail="Only doctors can create prescriptions")
    
    patient = await db.patients.find_one({"id": presc_data.patient_id}, {"_id": 0})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    presc_dict = presc_data.model_dump()
    presc_dict['doctor_id'] = current_user['id']
    presc_dict['doctor_name'] = current_user['name']
    presc_dict['patient_name'] = patient['name']
    presc_obj = Prescription(**presc_dict)
    doc = presc_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.prescriptions.insert_one(doc)
    return presc_obj

@api_router.get("/prescriptions", response_model=List[Prescription])
async def get_prescriptions(patient_id: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if patient_id:
        query['patient_id'] = patient_id
    if current_user['role'] == UserRole.DOCTOR:
        query['doctor_id'] = current_user['id']
    
    prescriptions = await db.prescriptions.find(query, {"_id": 0}).to_list(1000)
    for p in prescriptions:
        if isinstance(p['created_at'], str):
            p['created_at'] = datetime.fromisoformat(p['created_at'])
    return prescriptions

# Lab Report routes
@api_router.post("/lab-reports", response_model=LabReport)
async def create_lab_report(report_data: LabReportCreate, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != UserRole.LAB_TECHNICIAN:
        raise HTTPException(status_code=403, detail="Only lab technicians can create reports")
    
    patient = await db.patients.find_one({"id": report_data.patient_id}, {"_id": 0})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    report_dict = report_data.model_dump()
    report_dict['technician_id'] = current_user['id']
    report_dict['technician_name'] = current_user['name']
    report_dict['patient_name'] = patient['name']
    report_obj = LabReport(**report_dict)
    doc = report_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.lab_reports.insert_one(doc)
    return report_obj

@api_router.get("/lab-reports", response_model=List[LabReport])
async def get_lab_reports(patient_id: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if patient_id:
        query['patient_id'] = patient_id
    
    reports = await db.lab_reports.find(query, {"_id": 0}).to_list(1000)
    for r in reports:
        if isinstance(r['created_at'], str):
            r['created_at'] = datetime.fromisoformat(r['created_at'])
    return reports

# Billing routes
@api_router.post("/billing", response_model=Billing)
async def create_billing(billing_data: BillingCreate, current_user: dict = Depends(get_current_user)):
    patient = await db.patients.find_one({"id": billing_data.patient_id}, {"_id": 0})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    billing_dict = billing_data.model_dump()
    billing_dict['patient_name'] = patient['name']
    billing_dict['created_by'] = current_user['id']
    
    if billing_dict['paid_amount'] >= billing_dict['total_amount']:
        billing_dict['status'] = BillingStatus.PAID
    elif billing_dict['paid_amount'] > 0:
        billing_dict['status'] = BillingStatus.PARTIAL
    else:
        billing_dict['status'] = BillingStatus.PENDING
    
    billing_obj = Billing(**billing_dict)
    doc = billing_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.billing.insert_one(doc)
    return billing_obj

@api_router.get("/billing", response_model=List[Billing])
async def get_billing(current_user: dict = Depends(get_current_user)):
    billings = await db.billing.find({}, {"_id": 0}).to_list(1000)
    for b in billings:
        if isinstance(b['created_at'], str):
            b['created_at'] = datetime.fromisoformat(b['created_at'])
    return billings

# Dashboard stats
@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    total_patients = await db.patients.count_documents({})
    total_appointments = await db.appointments.count_documents({})
    total_doctors = await db.users.count_documents({"role": UserRole.DOCTOR})
    pending_bills = await db.billing.count_documents({"status": BillingStatus.PENDING})
    
    today = datetime.now(timezone.utc).date().isoformat()
    today_appointments = await db.appointments.count_documents({"appointment_date": today})
    
    return {
        "total_patients": total_patients,
        "total_appointments": total_appointments,
        "total_doctors": total_doctors,
        "pending_bills": pending_bills,
        "today_appointments": today_appointments
    }

# Doctors list
@api_router.get("/doctors")
async def get_doctors(current_user: dict = Depends(get_current_user)):
    doctors = await db.users.find({"role": UserRole.DOCTOR}, {"_id": 0, "password": 0}).to_list(1000)
    return doctors

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()