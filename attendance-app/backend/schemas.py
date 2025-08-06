from pydantic import BaseModel, EmailStr
from datetime import date, time, datetime
from typing import Optional

# Employee schemas
class EmployeeBase(BaseModel):
    name: str
    email: EmailStr
    employee_id: str
    department: str
    role: str = "employee"

class EmployeeCreate(EmployeeBase):
    password: str

class EmployeeResponse(EmployeeBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

# Attendance schemas
class AttendanceBase(BaseModel):
    date: date
    notes: Optional[str] = None

class AttendanceCreate(AttendanceBase):
    pass

class AttendanceResponse(AttendanceBase):
    id: int
    employee_id: int
    check_in_time: Optional[time] = None
    check_out_time: Optional[time] = None
    hours_worked: Optional[float] = None
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class AttendanceWithEmployee(AttendanceResponse):
    employee: EmployeeResponse

# Authentication schemas
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None