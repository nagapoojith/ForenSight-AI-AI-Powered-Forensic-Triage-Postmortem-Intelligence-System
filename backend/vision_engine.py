import cv2
import numpy as np
import os
from ultralytics import YOLO

# Load a tiny YOLOv8 model (efficient for CPU/Hackathons)
# It will automatically download 'yolov8n.pt' on first run
model = None

def get_model():
    global model
    if model is None:
        model = YOLO('yolov8n.pt')
    return model

def analyze_vision_evidence(file_path):
    """
    Analyzes an image or video using YOLOv8
    """
    try:
        yolo = get_model()
        
        # Check if it's a video
        ext = os.path.splitext(file_path)[1].lower()
        if ext in ['.mp4', '.avi', '.mov', '.mkv']:
            # For videos, we extract a frame to analyze quickly
            cap = cv2.VideoCapture(file_path)
            success, frame = cap.read()
            if success:
                results = yolo(frame, conf=0.25, verbose=False)
            else:
                results = []
            cap.release()
        else:
            # For images, analyze directly
            results = yolo(file_path, conf=0.25, verbose=False)
        
        detections = []
        # Forensic Category Mapping for Hackathon Impact
        FORENSIC_MAP = {
            'knife': 'WEAPON (KNIFE)',
            'scissors': 'WEAPON (SHARP OBJECT)',
            'cell phone': 'ELECTRONIC EVIDENCE (MOBILE)',
            'car': 'SUSPECT VEHICLE (CAR)',
            'motorcycle': 'SUSPECT VEHICLE (BIKE)',
            'backpack': 'SUSPICIOUS BAGGAGE',
            'handbag': 'SUSPICIOUS BAGGAGE',
            'suitcase': 'SUSPICIOUS BAGGAGE',
            'person': 'SUSPECT/PERSON'
        }

        for r in results:
            boxes = r.boxes
            for box in boxes:
                cls_id = int(box.cls[0])
                raw_label = yolo.names[cls_id]
                
                # Use forensic label if exists, otherwise capitalize raw label
                label = FORENSIC_MAP.get(raw_label, raw_label.upper())
                
                coords = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                
                detections.append({
                    "label": label,
                    "confidence": round(conf * 100, 1),
                    "bbox": coords,
                    "center": [int((coords[0] + coords[2]) / 2), int((coords[1] + coords[3]) / 2)]
                })
        
        return detections
    except Exception as e:
        print(f"Vision Analysis Error: {e}")
        return []
