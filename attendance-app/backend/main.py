from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import uvicorn

from database import SessionLocal, engine, Base
from models import Employee, Attendance
from schemas import EmployeeCreate, EmployeeResponse, AttendanceCreate, AttendanceResponse, UserLogin, Token
from auth import authenticate_user, create_access_token, get_current_user, get_password_hash

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Office Attendance App", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Dependency to get database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/token", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=30)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/employees", response_model=EmployeeResponse)
async def create_employee(employee: EmployeeCreate, db: Session = Depends(get_db)):
    # Check if employee already exists
    db_employee = db.query(Employee).filter(Employee.email == employee.email).first()
    if db_employee:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Hash password and create employee
    hashed_password = get_password_hash(employee.password)
    db_employee = Employee(
        name=employee.name,
        email=employee.email,
        employee_id=employee.employee_id,
        department=employee.department,
        role=employee.role,
        hashed_password=hashed_password
    )
    db.add(db_employee)
    db.commit()
    db.refresh(db_employee)
    return db_employee

@app.get("/employees", response_model=list[EmployeeResponse])
async def get_employees(current_user: Employee = Depends(get_current_user), db: Session = Depends(get_db)):
    # Only admins can view all employees
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return db.query(Employee).all()

@app.get("/employees/me", response_model=EmployeeResponse)
async def get_current_employee(current_user: Employee = Depends(get_current_user)):
    return current_user

@app.post("/attendance/checkin")
async def check_in(current_user: Employee = Depends(get_current_user), db: Session = Depends(get_db)):
    # Check if already checked in today
    today = datetime.now().date()
    existing_attendance = db.query(Attendance).filter(
        Attendance.employee_id == current_user.id,
        Attendance.date == today
    ).first()
    
    if existing_attendance and existing_attendance.check_in_time:
        raise HTTPException(status_code=400, detail="Already checked in today")
    
    if existing_attendance:
        existing_attendance.check_in_time = datetime.now().time()
    else:
        attendance = Attendance(
            employee_id=current_user.id,
            date=today,
            check_in_time=datetime.now().time()
        )
        db.add(attendance)
    
    db.commit()
    return {"message": "Checked in successfully", "time": datetime.now().time()}

@app.post("/attendance/checkout")
async def check_out(current_user: Employee = Depends(get_current_user), db: Session = Depends(get_db)):
    today = datetime.now().date()
    attendance = db.query(Attendance).filter(
        Attendance.employee_id == current_user.id,
        Attendance.date == today
    ).first()
    
    if not attendance or not attendance.check_in_time:
        raise HTTPException(status_code=400, detail="Must check in first")
    
    if attendance.check_out_time:
        raise HTTPException(status_code=400, detail="Already checked out today")
    
    attendance.check_out_time = datetime.now().time()
    
    # Calculate hours worked
    check_in_datetime = datetime.combine(today, attendance.check_in_time)
    check_out_datetime = datetime.combine(today, attendance.check_out_time)
    hours_worked = (check_out_datetime - check_in_datetime).total_seconds() / 3600
    attendance.hours_worked = round(hours_worked, 2)
    
    db.commit()
    return {"message": "Checked out successfully", "time": datetime.now().time(), "hours_worked": attendance.hours_worked}

@app.get("/attendance/my-records")
async def get_my_attendance(current_user: Employee = Depends(get_current_user), db: Session = Depends(get_db)):
    records = db.query(Attendance).filter(Attendance.employee_id == current_user.id).order_by(Attendance.date.desc()).limit(30).all()
    return records

@app.get("/attendance/all-records")
async def get_all_attendance(current_user: Employee = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    records = db.query(Attendance).join(Employee).order_by(Attendance.date.desc()).all()
    return records

@app.get("/attendance/today")
async def get_today_attendance(current_user: Employee = Depends(get_current_user), db: Session = Depends(get_db)):
    today = datetime.now().date()
    record = db.query(Attendance).filter(
        Attendance.employee_id == current_user.id,
        Attendance.date == today
    ).first()
    return record

@app.get("/")
async def root():
    return {"message": "Office Attendance App API", "version": "1.0.0"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)