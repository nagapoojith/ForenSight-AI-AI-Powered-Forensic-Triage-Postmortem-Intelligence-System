import os
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "")

_supabase: Client = None

def get_supabase() -> Client:
    global _supabase
    if _supabase is None:
        _supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    return _supabase

def save_events(case_id: str, events: list):
    client = get_supabase()
    # Delete old events for this case
    client.table("case_events").delete().eq("case_id", case_id).execute()
    
    # Insert new events
    if events:
        data = []
        for e in events:
            data.append({
                "case_id": case_id,
                "time": e.get("time", ""),
                "event": e.get("event", ""),
                "source": e.get("source", ""),
                "metadata": "{}"
            })
        client.table("case_events").insert(data).execute()

def insert_event(case_id: str, time: str, event: str, source: str, confidence: int = 95):
    client = get_supabase()
    client.table("case_events").insert({
        "case_id": case_id,
        "time": time,
        "event": event,
        "source": source,
        "metadata": f'{{"confidence": {confidence}}}'
    }).execute()

def save_contradictions(case_id: str, conflicts: list):
    client = get_supabase()
    import json
    
    # Delete old conflicts
    client.table("contradictions").delete().eq("case_id", case_id).execute()
    
    # Insert new
    client.table("contradictions").insert({
        "case_id": case_id,
        "data": json.dumps(conflicts)
    }).execute()

def get_events(case_id: str):
    client = get_supabase()
    res = client.table("case_events").select("*").eq("case_id", case_id).order("time").execute()
    
    # format like sqlite: [(time, event, source)]
    formatted = []
    for row in res.data:
        formatted.append((row["time"], row["event"], row["source"]))
    return formatted

def get_contradictions(case_id: str):
    client = get_supabase()
    res = client.table("contradictions").select("data").eq("case_id", case_id).execute()
    import json
    if res.data and len(res.data) > 0:
        return json.loads(res.data[0]["data"])
    return []
