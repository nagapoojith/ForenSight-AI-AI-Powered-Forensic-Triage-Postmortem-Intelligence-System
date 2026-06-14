from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import List
from pypdf import PdfReader
from sentence_transformers import SentenceTransformer
import faiss
import numpy as np
import csv
import io
import json
import re
from datetime import datetime

router = APIRouter(prefix="/timeline", tags=["Timeline RAG"])

embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
vector_indexes = {}
case_documents = {}
case_events = {}

class TimelineRequest(BaseModel):
    case_id: str
    query: str = "timeline reconstruction"

TIME_PATTERNS = [
    r'(\d{1,2}:\d{2}\s?(?:AM|PM|am|pm))',
    r'(\d{1,2}:\d{2})'
]

def extract_text_from_pdf(file_bytes):
    reader = PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        t = page.extract_text()
        if t:
            text += t + "\n"
    return text

def extract_text_from_txt(file_bytes):
    return file_bytes.decode('utf-8', errors='ignore')

def parse_csv_events(file_bytes):
    events = []
    content = file_bytes.decode('utf-8', errors='ignore')
    reader = csv.DictReader(io.StringIO(content))
    for row in reader:
        time_val = row.get('time') or row.get('timestamp') or ''
        desc = ' | '.join([f"{k}:{v}" for k, v in row.items()])
        events.append({
            "time": time_val,
            "event": desc,
            "source": "Call Logs",
            "confidence": 95
        })
    return events

def parse_json_events(file_bytes):
    events = []
    data = json.loads(file_bytes.decode('utf-8'))
    if isinstance(data, list):
        for item in data:
            time_val = item.get('time') or item.get('timestamp') or ''
            events.append({
                "time": time_val,
                "event": str(item),
                "source": "GPS",
                "confidence": 90
            })
    return events

def split_text(text, chunk_size=120):
    words = text.split()
    return [' '.join(words[i:i + chunk_size]) for i in range(0, len(words), chunk_size)]

def normalize_time(time_str):
    formats = ['%I:%M %p', '%H:%M']
    for fmt in formats:
        try:
            return datetime.strptime(time_str.strip(), fmt)
        except:
            pass
    return None

def extract_events_from_chunks(chunks, source):
    events = []
    for chunk in chunks:
        found = []
        for pattern in TIME_PATTERNS:
            found.extend(re.findall(pattern, chunk))
        for match in found:
            t = match if isinstance(match, str) else match[0]
            events.append({
                "time": t,
                "event": chunk[:300],
                "source": source,
                "confidence": 80
            })
    return events

def build_index(case_id, docs):
    embeddings = embedding_model.encode(docs)
    dim = embeddings.shape[1]
    index = faiss.IndexFlatL2(dim)
    index.add(np.array(embeddings, dtype=np.float32))
    vector_indexes[case_id] = index
    case_documents[case_id] = docs

def retrieve_relevant_docs(case_id, query, top_k=5):
    if case_id not in vector_indexes:
        return []
    query_vector = embedding_model.encode([query]).astype(np.float32)
    distances, indices = vector_indexes[case_id].search(query_vector, top_k)
    docs = case_documents[case_id]
    return [docs[i] for i in indices[0] if i < len(docs)]

def detect_contradictions(events):
    contradictions = []
    sorted_events = []
    for e in events:
        dt = normalize_time(e['time']) if e['time'] else None
        if dt:
            sorted_events.append((dt, e))
    sorted_events.sort(key=lambda x: x[0])
    for i in range(len(sorted_events) - 1):
        curr = sorted_events[i][1]
        nxt = sorted_events[i + 1][1]
        if 'home' in curr['event'].lower() and ('cctv' in nxt['source'].lower() or 'gps' in nxt['source'].lower()):
            contradictions.append(f"Potential contradiction between {curr['source']} and {nxt['source']}")
    return contradictions

@router.post('/upload-timeline-evidence')
async def upload_timeline_evidence(case_id: str, files: List[UploadFile] = File(...)):
    all_docs = []
    all_events = case_events.get(case_id, [])

    for file in files:
        content = await file.read()
        name = file.filename.lower()

        if name.endswith('.pdf'):
            text = extract_text_from_pdf(content)
            chunks = split_text(text)
            all_docs.extend(chunks)
            src = 'Autopsy Report' if 'autopsy' in name else 'PDF Evidence'
            all_events.extend(extract_events_from_chunks(chunks, src))

        elif name.endswith('.txt'):
            text = extract_text_from_txt(content)
            chunks = split_text(text)
            all_docs.extend(chunks)
            all_events.extend(extract_events_from_chunks(chunks, 'Text Evidence'))

        elif name.endswith('.csv'):
            all_events.extend(parse_csv_events(content))

        elif name.endswith('.json'):
            all_events.extend(parse_json_events(content))

        else:
            raise HTTPException(status_code=400, detail=f'Unsupported file: {file.filename}')

    if all_docs:
        existing = case_documents.get(case_id, [])
        combined = existing + all_docs
        build_index(case_id, combined)

    case_events[case_id] = all_events

    return {
        "message": "Timeline evidence uploaded successfully",
        "case_id": case_id,
        "events_found": len(all_events)
    }

@router.post('/generate-timeline')
def generate_timeline(request: TimelineRequest):
    if request.case_id not in case_events:
        raise HTTPException(status_code=404, detail='Case not found')

    retrieved = retrieve_relevant_docs(request.case_id, request.query)
    dynamic_events = extract_events_from_chunks(retrieved, 'RAG Retrieved Context')
    all_events = case_events[request.case_id] + dynamic_events

    timeline = []
    for e in all_events:
        dt = normalize_time(e['time']) if e['time'] else None
        if dt:
            timeline.append((dt, e))

    timeline.sort(key=lambda x: x[0])
    final_timeline = [item[1] for item in timeline]
    contradictions = detect_contradictions(final_timeline)

    return {
        "case_id": request.case_id,
        "timeline": final_timeline,
        "contradictions": contradictions,
        "total_events": len(final_timeline)
    }