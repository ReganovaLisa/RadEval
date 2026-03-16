import os
import json
from .database import engine, SessionLocal
from .models import Task, User, Base

def seed_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Seed users if not already present
    ALLOWED_USERS = [
        {"username": "apple",    "is_admin": False},
        {"username": "kapibara", "is_admin": False},
        {"username": "capybara", "is_admin": False},
        {"username": "new_user", "is_admin": False},
        {"username": "admin",   "is_admin": True},
    ]
    for u in ALLOWED_USERS:
        if not db.query(User).filter(User.username == u["username"]).first():
            db.add(User(username=u["username"], is_admin=u["is_admin"]))
    db.commit()
    print("Users seeded.")


    sample_dir = "/app/sample_data"
    if not os.path.exists(sample_dir):
        # Fallback for local testing outside docker
        sample_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "sample_data")

    if not os.path.exists(sample_dir):
        print(f"Sample data directory not found at {sample_dir}")
        db.close()
        return

    if db.query(Task).first():
        print("Database already seeded with tasks.")
        db.close()
        return

    print("Seeding database with Tasks...")
    
    for case_folder in sorted(os.listdir(sample_dir)):
        case_path = os.path.join(sample_dir, case_folder)
        if not os.path.isdir(case_path):
            continue
            
        desc_path = os.path.join(case_path, "description.json")
        if not os.path.exists(desc_path):
            continue
            
        with open(desc_path, 'r') as f:
            data = json.load(f)
            
        demos = data.get("patient_demographics", {})
        clinical = data.get("clinical_presentation", {})
        clinical_history = "\n".join(clinical.get("clinical_history", []))
        images = data.get("images", [])
        diagnosis_desc = data.get("diagnosis_description", {})
        
        # We need the actual image files
        image_files = {}
        for file in os.listdir(case_path):
            if file != "description.json":
                image_files[file.split('.')[0].lower()] = file

        # Type 2 and 4 are Per-Case
        all_images_context = []
        for img in images:
            img_id = img.get("image_id", "")
            img_file = None
            for key, val in image_files.items():
                if key in img_id.lower() or img_id.lower() in key:
                    img_file = val
                    break
            
            real_img_desc = img.get("image_description", {}).get("real", "") if isinstance(img.get("image_description"), dict) else ""
            
            all_images_context.append({
                "path": f"/sample_data/{case_folder}/{img_file}" if img_file else "",
                "real_description": real_img_desc
            })

        # Base case context
        case_context = {
            "case_folder": case_folder,
            "demographics": demos,
            "clinical_history": clinical_history,
        }

        # Create Type 2 Task
        db.add(Task(
            id=f"{case_folder}_type2",
            task_type=2,
            context_data={**case_context, "images": all_images_context},
            question_data={
                "evaluate_text": diagnosis_desc.get("real", "No real diagnosis description found.")
            }
        ))

        # Create Type 4 Task
        db.add(Task(
            id=f"{case_folder}_type4",
            task_type=4,
            context_data={**case_context, "images": all_images_context},
            question_data={
                "options": diagnosis_desc.get("generated", [])
            }
        ))

        # Type 1 and 3 are Per-Image
        for idx, img in enumerate(images):
            img_id = img.get("image_id", str(idx))
            img_file = None
            for key, val in image_files.items():
                if key in img_id.lower() or img_id.lower() in key:
                    img_file = val
                    break
            
            image_url = f"/sample_data/{case_folder}/{img_file}" if img_file else ""
            img_desc = img.get("image_description", {})

            # Type 1 Task
            db.add(Task(
                id=f"{case_folder}_{img_id}_type1",
                task_type=1,
                context_data={**case_context, "image": image_url},
                question_data={
                    "evaluate_text": img_desc.get("real", "No description") if isinstance(img_desc, dict) else img_desc
                }
            ))

            # Type 3 Task
            db.add(Task(
                id=f"{case_folder}_{img_id}_type3",
                task_type=3,
                context_data={**case_context, "image": image_url},
                question_data={
                    "options": img_desc.get("generated", []) if isinstance(img_desc, dict) else []
                }
            ))

    db.commit()
    db.close()
    print("Tasks seeding complete.")
