import os
import json
import uuid

def process_sample_data(base_dir):
    for case_folder in sorted(os.listdir(base_dir)):
        case_path = os.path.join(base_dir, case_folder)
        if not os.path.isdir(case_path):
            continue
            
        desc_path = os.path.join(case_path, "description.json")
        if not os.path.exists(desc_path):
            continue
            
        with open(desc_path, 'r') as f:
            data = json.load(f)
            
        # Update images
        if "images" in data:
            for img in data["images"]:
                if "image_description" in img and isinstance(img["image_description"], list):
                    v = img["image_description"]
                    original_text = v[0] if v else "No description"
                    new_desc = {
                        "real": original_text,
                        "generated": [
                            f"Generated description 1 for {img.get('image_id', 'image')}: The image demonstrates typical features consistent with the given condition.",
                            f"Generated description 2 for {img.get('image_id', 'image')}: The findings are non-specific but may indicate mild abnormalities."
                        ]
                    }
                    img["image_description"] = new_desc

        # Add diagnosis description if not present
        if "diagnosis_description" not in data:
            data["diagnosis_description"] = {
                "real": f"Real diagnosis description for {case_folder}.",
                "generated": [
                    f"Generated diagnosis 1 for {case_folder}: Based on the provided clinical history and imaging, the most likely diagnosis is consistent with the patient's symptoms.",
                    f"Generated diagnosis 2 for {case_folder}: Differential diagnosis includes several possibilities, requires further clinical correlation."
                ]
            }

        with open(desc_path, 'w') as f:
            json.dump(data, f, indent=4)
        print(f"Updated {desc_path}")

if __name__ == "__main__":
    current_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.dirname(current_dir)
    sample_dir = os.path.join(project_root, "sample_data")
    
    if os.path.exists(sample_dir):
        process_sample_data(sample_dir)
        print("Sample data updated successfully.")
    else:
        print(f"Sample data directory not found at {sample_dir}")
