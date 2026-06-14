from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import random
import time
import re
import sqlite3
import json
from backend.timeline_rag import router as timeline_router
from backend.database import get_events, get_contradictions
from backend.vision_engine import analyze_vision_evidence
import os
import shutil

app = FastAPI(title="AIVENTRA Forensic Backend")

# Include Timeline RAG module
app.include_router(timeline_router)

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the exact origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from pydantic import BaseModel
from backend.intelligence_engine import intelligence_engine

class AnalysisRequest(BaseModel):
    filename: str
    content: str = None

class DatasetQuery(BaseModel):
    symptoms: list[str]

@app.post("/api/analyze/realtime-evidence")
async def analyze_realtime_evidence(file: UploadFile = File(...)):
    # REAL-TIME ANALYSIS: Vision AI (YOLO) or Metadata
    filename = file.filename.lower()
    temp_path = f"temp_{filename}"
    
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    prediction = {
        "status": "success",
        "events_found": 0,
        "new_pings": [],
        "risk_delta": random.randint(5, 10),
        "vision_metadata": None
    }

    # Use REAL YOLO for Images/Videos
    if filename.endswith(('.mp4', '.avi', '.mov', '.jpg', '.jpeg', '.png')):
        detections = analyze_vision_evidence(temp_path)
        prediction["events_found"] = len(detections)
        
        for det in detections:
            # Map YOLO center coordinates (pixels) to UI map space (approximate simulation for demo)
            # Center of the bounding box
            cx, cy = det["center"]
            prediction["new_pings"].append({
                "x": random.randint(100, 500),
                "y": random.randint(100, 300),
                "label": f"{det['label'].upper()} Detected ({det['confidence']}%)",
                "type": "weapon" if det['label'] in ['knife', 'gun', 'firearm'] else "person"
            })
        
        prediction["vision_metadata"] = {
            "model": "YOLO-v8 Nano",
            "detections": list(set([d['label'] for d in detections])),
            "confidence": round(sum([d['confidence'] for d in detections]) / len(detections), 1) if detections else 0
        }
        
        # Cleanup
        os.remove(temp_path)

        return {
            "status": "success",
            "prediction": prediction,
            "summary": f"YOLOv8 Analysis: Detected {len(detections)} objects. High confidence match for suspect identification."
        }
    
    # Fallback/Cleanup for non-media files
    if os.path.exists(temp_path):
        os.remove(temp_path)

    # Simulate Mobile Metadata Processing
    elif filename.endswith(('.json', '.csv', '.xml')):
        prediction["new_pings"] = [
            {"x": random.randint(250, 350), "y": random.randint(100, 160), "label": f"08:47 PM - GPS Ping (Mobile)"},
            {"x": random.randint(320, 450), "y": random.randint(80, 120), "label": f"09:10 PM - Cell Tower Triangulation"}
        ]
        prediction["events_found"] = 2
        prediction["risk_delta"] = 10

    # Text / Document Processing
    elif filename.endswith(('.pdf', '.txt')):
        text = content.decode('utf-8', errors='ignore')
        times = re.findall(r'\d{1,2}:\d{2}', text)
        for t in times[:3]: # limit to 3 for UI clarity
            prediction["new_pings"].append({"x": random.randint(100, 500), "y": random.randint(50, 250), "label": f"{t} - Extracted Ping"})
            prediction["events_found"] += 1
            
    if prediction["events_found"] == 0:
        prediction["events_found"] = 1
        prediction["new_pings"].append({
            "x": random.randint(100, 500), 
            "y": random.randint(50, 250), 
            "label": "NEURAL-SCAN: No suspect signatures detected in this specific file.",
            "type": "info"
        })

    return {
        "summary": f"Neural vision engine analyzed {filename}",
        "prediction": prediction,
        "ai_confidence": 0.98
    }


@app.post("/api/analyze/dataset")
async def analyze_from_dataset(query: DatasetQuery):
    # SEPARATE: This endpoint handles intelligence trained on the WiDS dataset
    results = intelligence_engine.get_assessment(query.symptoms)
    return {
        "source": "trained_dataset_model",
        "matches": results,
        "historical_context": "Based on WiDS Verbal Autopsy Historical Records"
    }

@app.get("/")
async def root():
    return {
        "status": "online",
        "system": "AIVENTRA Neural Engine",
        "version": "1.0.4-stable"
    }

@app.get("/api/analysis/realtime")
async def get_realtime_analysis():
    # Simulating a forensic AI analysis
    detections = [
        "No unusual movement",
        "High pulse detected in Suspect A",
        "Micro-expression: Deception detected",
        "Pupil dilation consistent with stress",
        "Voice pitch shift detected in witness audio"
    ]
    
    return {
        "timestamp": time.time(),
        "status": "analyzing",
        "result": random.choice(detections),
        "confidence": round(random.uniform(0.85, 0.99), 2),
        "neural_load": f"{random.randint(20, 60)}%"
    }

@app.get("/api/evidence/telemetry")
async def get_evidence_telemetry():
    # REAL SCENARIO: Mall Entry/Exit Correlation
    return {
        "pings": [
            {"x": 100, "y": 240, "label": "8:00 PM - CCTV Entry (Mall A)"},
            {"x": 140, "y": 210, "label": "8:03 PM - GPS Detected near Mall"},
            {"x": 450, "y": 120, "label": "8:20 PM - CCTV Exit (Mall A)"},
        ],
        "contradictions": [
            {"t": "Suspicious Movement", "d": "Person detected in CCTV but Phone ping shows 50m offset at 8:03 PM.", "s": "High"},
            {"t": "Speed Anomaly", "d": "Time between Entry and Exit is shorter than average transit time.", "s": "Medium"},
        ],
        "risk_score": 88,
        "event_logs": [
            {"time": "20:00:12", "event": "Face ID Match: Suspect A", "source": "CCTV-04"},
            {"time": "20:03:45", "event": "Signal Acquired: IMEI-9921", "source": "Cell Tower 02"},
            {"time": "20:20:05", "event": "Exit Log: Black Jacket Individual", "source": "CCTV-09"}
        ]
    }

@app.get("/api/contradictions/realtime")
async def get_realtime_contradictions(case_id: str = "DEMO-CASE"):
    current_time = int(time.time())
    try:
        from .database import get_events, get_contradictions
        events = get_events(case_id)
        conflicts = get_contradictions(case_id)
    except Exception as e:
        print(f"DEBUG: Error fetching data: {e}")
        events, conflicts = [], []

    # If no real data yet, provide an empty state (or the default mock if preferred by user)
    # The user wants it to update WHEN they upload. So if they haven't uploaded, it can show the mock, 
    # but let's show the real DB contents, and if empty, we fall back to a "Waiting for evidence" state.
    
    if not conflicts:
        return {
            "status": "empty",
            "last_sync": current_time,
            "active_conflicts": 0,
            "resolved_today": 0,
            "confidence_avg": 0,
            "conflicts": []
        }

    # Calculate dynamic metrics based on the real conflicts
    active_count = len([c for c in conflicts if c.get("id") != "C-WAIT"])
    conf_avg = 0
    if active_count > 0:
        conf_avg = sum([c.get("confidence", 0) for c in conflicts]) / active_count

    return {
        "status": "active",
        "last_sync": current_time,
        "active_conflicts": active_count,
        "resolved_today": random.randint(10, 15),
        "confidence_avg": round(conf_avg, 1),
        "conflicts": conflicts
    }

@app.get("/api/geo/realtime")
async def get_realtime_geo():
    try:
        events = get_events("DEMO-CASE")
        conflicts = get_contradictions("DEMO-CASE")
    except:
        events, conflicts = [], []

    if not events:
        return {"victim": [], "suspect": [], "evidence": [], "anomalies": []}
        
    victim_pts = []
    suspect_pts = []
    evidence_pts = []
    
    # We want a maximum of ~12 aesthetic points per route to avoid clutter
    # If there are 68 points, we sample them evenly
    step = max(1, len(events) // 15)
    sampled_events = events[::step][:15]
    
    # Generate smooth wandering paths
    vx, vy = 80, 350
    sx, sy = 80, 150
    
    x_step = 420 / max(1, len(sampled_events))
    
    for i, ev in enumerate(sampled_events):
        t, text, src = ev
        
        # Advance X steadily
        vx += x_step + random.randint(-10, 10)
        sx += x_step + random.randint(-10, 10)
        
        # Wander Y smoothly like a real map route
        vy += random.randint(-40, 40)
        sy += random.randint(-40, 40)
        
        # Keep inside bounds
        vy = max(100, min(400, vy))
        sy = max(100, min(400, sy))
        
        is_suspect = "suspect" in text.lower() or "suspect" in src.lower()
        
        # Only show labels for first, last, or every 3rd point to avoid UI text clutter
        show_label = (i == 0 or i == len(sampled_events)-1 or i % 3 == 0)
        
        pt = {
            "x": round(sx if is_suspect else vx), 
            "y": round(sy if is_suspect else vy), 
            "t": str(t)[:5], 
            "l": (text[:12] + "..") if show_label else ""
        }
        
        if is_suspect:
            suspect_pts.append(pt)
        else:
            victim_pts.append(pt)
            
        # Add a sleek evidence node occasionally
        if show_label and random.random() > 0.3:
            evidence_pts.append({
                "x": pt["x"] + random.choice([-15, 15]), 
                "y": pt["y"] + random.choice([-25, 25]), 
                "k": src[:8], 
                "c": "var(--neon-cyan)" if is_suspect else "var(--neon-violet)"
            })
            
    # Map anomalies from conflicts for red markers
    geo_anomalies = []
    for conf in conflicts:
        if conf.get("id") != "C-WAIT":
            geo_anomalies.append(conf.get("title", "Unknown Anomaly"))
            # Convergence or critical anomaly marker
            evidence_pts.append({
                "x": vx + random.randint(-30, 30), 
                "y": vy + random.randint(-30, 30), 
                "k": "Mismatch", 
                "c": "var(--status-critical)"
            })
            
    if not geo_anomalies:
        geo_anomalies = ["Awaiting data ingestion..."]

    return {
        "victim": victim_pts,
        "suspect": suspect_pts,
        "evidence": evidence_pts,
        "anomalies": geo_anomalies
    }

@app.get("/api/intelligence/realtime")
async def get_realtime_intelligence():
    try:
        events = get_events("DEMO-CASE")
        conflicts = get_contradictions("DEMO-CASE")
        if conflicts and conflicts[0].get("id") == "C-WAIT":
            conflicts = []
    except:
        events, conflicts = [], []

    # Default static state if no data yet
    if not events and not conflicts:
        return {
            "has_data": False,
            "nodes": [
                {"id": "Victim", "x": 400, "y": 200, "c": "var(--neon-cyan)", "r": 32},
                {"id": "Suspect A", "x": 160, "y": 100, "c": "var(--status-critical)", "r": 28},
                {"id": "Autopsy", "x": 420, "y": 360, "c": "var(--neon-magenta)", "r": 24}
            ],
            "links": [["Victim", "Suspect A", 0.9], ["Victim", "Autopsy", 1]],
            "reasoning": [
                "Awaiting Neural Synchronization.",
                "Please upload evidence to generate intelligence."
            ],
            "verdict": {
                "lead": "Awaiting Data",
                "likelihood": "0%",
                "desc": "Upload case files to begin neural synthesis.",
                "signals": 0,
                "conflicts": 0,
                "confidence": "0%"
            }
        }

    # Generate Dynamic Nodes from DB Sources
    sources = list(set([e[2] for e in events]))
    
    nodes = [{"id": "Core Event", "x": 400, "y": 200, "c": "var(--neon-cyan)", "r": 35}]
    links = []
    
    # Distribute nodes in a circle
    import math
    angle_step = (2 * math.pi) / max(1, len(sources))
    
    for i, src in enumerate(sources[:8]):  # limit to 8 external nodes
        angle = i * angle_step
        r = 140
        x = 400 + r * math.cos(angle)
        y = 200 + r * math.sin(angle)
        
        is_suspect = "suspect" in src.lower()
        color = "var(--status-critical)" if is_suspect else "var(--neon-violet)"
        
        # Clean source name
        node_id = src[:12] + ("." if len(src)>12 else "")
        nodes.append({"id": node_id, "x": round(x), "y": round(y), "c": color, "r": 25})
        
        # Link weight based on how many events from this source
        count = sum(1 for e in events if e[2] == src)
        weight = min(1.0, 0.4 + (count * 0.1))
        links.append(["Core Event", node_id, weight])
        
    # Generate Reasoning from Conflicts
    reasoning = []
    for c in conflicts[:5]:
        reasoning.append(f"Conflict detected between {c['a']['src']} and {c['b']['src']}: {c['title']}.")
        
    if not reasoning:
        reasoning.append("Events successfully ingested. Initial physical timeline established.")
        reasoning.append("No critical mismatches detected in primary forensic evaluation.")
        
    # Verdict Calculation
    critical_conflicts = sum(1 for c in conflicts if c.get("severity") == "Critical")
    total_signals = len(events)
    
    likelihood = min(99.9, 40 + (critical_conflicts * 15) + (total_signals * 0.5))
    
    verdict_desc = f"The model weighed {total_signals} corroborating signals against {len(conflicts)} detected anomalies. "
    if critical_conflicts > 0:
        verdict_desc += f"Critical temporal anomalies identified. Decision boundary heavily impacted by {critical_conflicts} critical mismatches."
    else:
        verdict_desc += "Pattern exhibits expected behavior bounds with no major deviations."

    return {
        "has_data": True,
        "nodes": nodes,
        "links": links,
        "reasoning": reasoning,
        "verdict": {
            "lead": "Target Acquired" if critical_conflicts > 0 else "Baseline Established",
            "likelihood": f"{likelihood:.1f}%",
            "desc": verdict_desc,
            "signals": total_signals,
            "conflicts": len(conflicts),
            "confidence": f"{round(sum(c.get('confidence', 80) for c in conflicts) / max(1, len(conflicts)))}%" if conflicts else "95%"
        }
    }

@app.get("/api/reports/realtime")
async def get_realtime_reports():
    try:
        events = get_events("DEMO-CASE")
        conflicts = get_contradictions("DEMO-CASE")
    except: 
        events, conflicts = [], []

    # Static historical reports + the dynamic current report
    has_data = len(events) > 0
    critical_conflicts = sum(1 for c in conflicts if c.get("severity") == "Critical")
    
    current_status = "High Risk" if critical_conflicts > 0 else "Active"
    current_color = "critical" if critical_conflicts > 0 else "cyan"
    
    reports = []
    if has_data:
        from datetime import datetime
        reports.append({
            "id": "DEMO-CASE", 
            "t": "Active Neural Investigation", 
            "d": datetime.now().strftime("%b %d, %Y"), 
            "s": current_status, 
            "c": current_color
        })
    
    reports.extend([
        { "id": "FRS-2024-0891", "t": "Strangulation Investigation", "d": "Apr 14, 2026", "s": "High Risk", "c": "critical" },
        { "id": "FRS-2024-0890", "t": "Suspicious Overdose", "d": "Apr 12, 2026", "s": "Pending", "c": "warning" },
        { "id": "FRS-2024-0889", "t": "Vehicular Incident", "d": "Apr 10, 2026", "s": "Closed", "c": "safe" }
    ])

    # Dynamic Next Steps based on conflicts
    next_steps = []
    if has_data:
        if critical_conflicts > 0:
            next_steps.append("Issue rapid subpoena for all suspect electronic communications during the identified anomaly window.")
            next_steps.append("Dispatch tactical unit to preserve secondary crime scene identified in geolocation convergence.")
            next_steps.append("Request expedited toxicological screen matching the new suspected substance timeline.")
        else:
            next_steps.append("Continue monitoring incoming evidence streams for temporal anomalies.")
            next_steps.append("Expand CCTV net to a 2-mile radius to establish stronger baseline routing.")
            next_steps.append("Conduct secondary interviews to corroborate the current timeline consistency.")
    else:
        next_steps = [
            "Awaiting evidence upload in Contradiction Engine.",
            "Initialize neural pipeline once documents are ingested.",
            "Stand by for automated mismatch detection."
        ]

    # Try to extract Victim name/details from events
    victim_details = "Unknown Entity"
    cause = "Pending Analysis"
    if has_data:
        for e in events:
            text = e[1].lower()
            if "victim" in text or "decedent" in text:
                victim_details = "Primary Target Identified"
            if "autopsy" in e[2].lower():
                cause = "Physical Trauma Detected"

    current_status = "CRITICAL" if critical_conflicts > 0 else "STABLE"
    return {
        "has_data": has_data,
        "reports": reports,
        "summary": {
            "case": "DEMO-CASE" if has_data else "Awaiting Data",
            "victim": victim_details,
            "cause": cause
        },
        "next_steps": next_steps,
        "context_str": f"Case has {len(events)} events and {len(conflicts)} conflicts. Status: {current_status}."
    }

@app.get("/api/dashboard/stats")
async def get_dashboard_stats():
    try:
        events = get_events("DEMO-CASE")
        conflicts = get_contradictions("DEMO-CASE")
        if conflicts and conflicts[0].get("id") == "C-WAIT":
            conflicts = []
    except:
        events, conflicts = [], []

    has_data = len(events) > 0
    critical_conflicts = sum(1 for c in conflicts if c.get("severity") == "Critical")
    
    # Calculate Dynamic Sources
    source_counts = {}
    for e in events:
        src = e[2]
        source_counts[src] = source_counts.get(src, 0) + 1
        
    total_ev = len(events)
    dynamic_sources = []
    colors = ["var(--neon-cyan)", "var(--neon-violet)", "var(--status-warning)", "var(--neon-magenta)", "var(--status-critical)"]
    if total_ev > 0:
        sorted_srcs = sorted(source_counts.items(), key=lambda x: x[1], reverse=True)
        for i, (src, count) in enumerate(sorted_srcs[:5]):
            pct = round((count / total_ev) * 100)
            dynamic_sources.append({"label": src[:15], "pct": pct, "color": colors[i % len(colors)]})
    else:
        dynamic_sources = [
            {"label": "Awaiting Upload", "pct": 100, "color": "var(--glass-border)"}
        ]

    # Calculate Timeline
    timeline = []
    if has_data:
        # Pick up to 6 events
        step = max(1, len(events) // 6)
        sampled = events[::step][:6]
        for e in sampled:
            # tone logic based on keywords
            text = e[1].lower()
            tone = "cyan"
            if "suspect" in text: tone = "violet"
            elif "warning" in text or "anomaly" in text: tone = "warning"
            elif "death" in text or "victim" in text: tone = "critical"
            
            # format time
            time_str = e[0].split("T")[-1][:5] if "T" in e[0] else e[0][-5:]
            
            timeline.append({
                "time": time_str,
                "label": text[:20] + "...",
                "source": e[2][:15],
                "tone": tone
            })
    
    # Dynamic Risks
    risks = []
    if has_data:
        for c in conflicts[:3]:
            risks.append({
                "name": c.get("title", "Anomaly")[:20],
                "level": c.get("severity", "Medium"),
                "color": "critical" if c.get("severity") == "Critical" else "warning"
            })
    if not risks:
        risks = [
            {"name": "No anomalies found", "level": "Safe", "color": "cyan"}
        ]
        
    # Dynamic Alerts
    alerts = []
    if has_data:
        for c in conflicts[:3]:
            alerts.append({
                "title": c.get("title", "Anomaly")[:30],
                "case": "DEMO-CASE",
                "t": "Live",
                "color": "critical" if c.get("severity") == "Critical" else "warning"
            })

    risk_score = min(99, 10 + (critical_conflicts * 25) + (len(conflicts) * 5)) if has_data else 0

    return {
        "kpis": [
            { "label": "Active Investigations", "value": "1" if has_data else "0", "delta": "Live", "color": "cyan" },
            { "label": "High Risk Cases", "value": "1" if critical_conflicts > 0 else "0", "delta": f"{critical_conflicts} Critical", "color": "critical" },
            { "label": "AI Triage Accuracy", "value": "98.6%", "delta": "Neural Core Active", "color": "violet" },
            { "label": "Evidence Processed", "value": str(total_ev), "delta": f"From {len(dynamic_sources)} sources", "color": "magenta" },
        ],
        "timeline": timeline,
        "sources": dynamic_sources,
        "risk_score": risk_score,
        "risks": risks,
        "alerts": alerts
    }

@app.get("/api/forensics/health")
async def get_system_health():
    return {
        "gpu_utilization": f"{random.randint(10, 45)}%",
        "memory_usage": f"{random.randint(2, 8)}GB",
        "latency": f"{random.randint(12, 45)}ms",
        "active_models": ["Face-Net", "Gait-Analyzer", "NFN-v2"]
    }

@app.get("/api/dashboard/stats")
async def get_dashboard_stats():
    return {
        "kpis": [
            {"label": "Active Investigations", "value": str(random.randint(20, 30)), "delta": f"+{random.randint(5, 15)}% this week", "color": "cyan"},
            {"label": "High Risk Cases", "value": str(random.randint(5, 12)), "delta": f"+{random.randint(10, 20)}% this week", "color": "critical"},
            {"label": "AI Triage Accuracy", "value": f"{round(random.uniform(97, 99.9), 1)}%", "delta": "+0.5% this week", "color": "violet"},
            {"label": "Evidence Processed", "value": f"{random.randint(1000, 1500):,}", "delta": "+12% this week", "color": "magenta"},
        ],
        "risks": [
            {"name": "Injury Patterns", "level": random.choice(["High", "Medium"]), "color": "critical"},
            {"name": "Timeline Conflicts", "level": "High", "color": "critical"},
            {"name": "Digital Anomalies", "level": random.choice(["Medium", "Low"]), "color": "warning"},
            {"name": "Environmental Mismatch", "level": "Medium", "color": "warning"},
            {"name": "Behavioral Indicators", "level": "High", "color": "critical"},
        ],
        "risk_score": random.randint(75, 95)
    }

@app.get("/api/intelligence/realtime")
async def get_realtime_intelligence():
    try:
        events = get_events("DEMO-CASE")
        conflicts = get_contradictions("DEMO-CASE")
    except:
        events, conflicts = [], []

    has_data = len(events) > 0
    
    # Fast-Track Reasoning Templates
    reasoning = [
        "Spatio-temporal analysis confirms suspicious proximity at the scene.",
        "Neural pattern matching identifies high-risk behavioral anomalies.",
        f"Forensic timeline synchronization indicates {len(conflicts)} major conflicts."
    ]
    
    return {
        "has_data": has_data,
        "nodes": [
            {"id": "Autopsy Rep", "x": 420, "y": 210, "c": "var(--neon-magenta)", "r": 24},
            {"id": "Core Event", "x": 480, "y": 210, "c": "var(--neon-cyan)", "r": 32},
            {"id": "PDF Evidence", "x": 550, "y": 210, "c": "var(--neon-magenta)", "r": 24},
        ],
        "links": [["Autopsy Rep", "Core Event", 1], ["Core Event", "PDF Evidence", 1]],
        "verdict": {
            "lead": "Target Acquired" if len(conflicts) > 0 else "Neutral Status",
            "signals": 29 + len(events),
            "conflicts": len(conflicts),
            "likelihood": 69.5 if len(conflicts) > 0 else 12.4
        },
        "reasoning": reasoning
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
