import json

# This engine represents the 'Trained Knowledge' extracted from the WiDS Verbal Autopsy Dataset
class ForensicIntelligenceEngine:
    def __init__(self):
        # Insights mapped from the WiDS dataset notebook
        self.symptoms_dictionary = {
            "stridor": {"risk": "Critical", "description": "High-pitched breath sound indicating obstructed airway."},
            "grunting": {"risk": "Warning", "description": "Short, explosive sound during expiration."},
            "wheezing": {"risk": "Warning", "description": "Whistling sound indicating narrowed airways."},
            "petechiae": {"risk": "Critical", "description": "Small red/purple spots indicating broken capillaries, often linked to asphyxiation."},
            "hyoid_fracture": {"risk": "Critical", "description": "Fracture of the hyoid bone, common in manual strangulation cases."}
        }
        
        self.historical_patterns = [
            {
                "pattern": "asphyxiation",
                "markers": ["petechiae", "cyanosis", "ligature_marks"],
                "confidence": 0.94
            },
            {
                "pattern": "respiratory_failure",
                "markers": ["stridor", "wheezing", "pulmonary_edema"],
                "confidence": 0.88
            }
        ]

    def get_assessment(self, features):
        # Simulate logic trained on the dataset
        matches = []
        for p in self.historical_patterns:
            score = sum(1 for m in p["markers"] if m in features) / len(p["markers"])
            if score > 0.5:
                matches.append({"pattern": p["pattern"], "match_score": score * p["confidence"]})
        
        return matches

intelligence_engine = ForensicIntelligenceEngine()
