#!/usr/bin/env python3
"""
Seed script to create initial admin user and sample employees
"""

from database import SessionLocal, engine
from models import Employee, Base
from auth import get_password_hash
from sqlalchemy.orm import Session

def create_admin_user(db: Session):
    """Create default admin user"""
    admin_email = "admin@company.com"
    existing_admin = db.query(Employee).filter(Employee.email == admin_email).first()
    
    if not existing_admin:
        admin_user = Employee(
            name="System Administrator",
            email=admin_email,
            employee_id="ADMIN001",
            department="IT",
            role="admin",
            hashed_password=get_password_hash("admin123"),
            is_active=True
        )
        db.add(admin_user)
        print(f"Created admin user: {admin_email} / admin123")
    else:
        print("Admin user already exists")

def create_sample_employees(db: Session):
    """Create sample employees for testing"""
    sample_employees = [
        {
            "name": "John Doe",
            "email": "john.doe@company.com",
            "employee_id": "EMP001",
            "department": "Engineering",
            "role": "employee",
            "password": "password123"
        },
        {
            "name": "Jane Smith",
            "email": "jane.smith@company.com",
            "employee_id": "EMP002",
            "department": "Marketing",
            "role": "employee",
            "password": "password123"
        },
        {
            "name": "Bob Johnson",
            "email": "bob.johnson@company.com",
            "employee_id": "EMP003",
            "department": "HR",
            "role": "employee",
            "password": "password123"
        }
    ]
    
    for emp_data in sample_employees:
        existing = db.query(Employee).filter(Employee.email == emp_data["email"]).first()
        if not existing:
            employee = Employee(
                name=emp_data["name"],
                email=emp_data["email"],
                employee_id=emp_data["employee_id"],
                department=emp_data["department"],
                role=emp_data["role"],
                hashed_password=get_password_hash(emp_data["password"]),
                is_active=True
            )
            db.add(employee)
            print(f"Created employee: {emp_data['email']} / {emp_data['password']}")
        else:
            print(f"Employee {emp_data['email']} already exists")

def main():
    """Main function to seed the database"""
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    # Create database session
    db = SessionLocal()
    
    try:
        print("Seeding database...")
        create_admin_user(db)
        create_sample_employees(db)
        db.commit()
        print("Database seeding completed!")
        
        print("\n--- Login Credentials ---")
        print("Admin: admin@company.com / admin123")
        print("Employee 1: john.doe@company.com / password123")
        print("Employee 2: jane.smith@company.com / password123")
        print("Employee 3: bob.johnson@company.com / password123")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    main()