# backend/app.py
from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Dict, Any
import uvicorn, uuid, json

app = FastAPI()

class Payload(BaseModel):
  source: str
  mode: str
  count: int
  data: List[Dict[str, Any]]
  ts: str

@app.post("/ingest")
def ingest(p: Payload):
  run_id = str(uuid.uuid4())[:8]
  # TODO: persister, nettoyer, enrichir (prix num, domaine, etc.)
  print(f"[{run_id}] {p.source} mode={p.mode} items={p.count}")
  return {"ok": True, "run_id": run_id}

if __name__ == "__main__":
  uvicorn.run(app, host="0.0.0.0", port=8000)
