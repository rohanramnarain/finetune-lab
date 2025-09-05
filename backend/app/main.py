from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Any, Dict, List
import uuid, time

app = FastAPI(title="FineTune Lab API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Node(BaseModel):
    id: str
    type: str
    params: Dict[str, Any] = {}

class Pipeline(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    nodes: List[Node]
    edges: List[List[str]] = []
    resources: Dict[str, Any] = {}

class Run(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    pipeline_id: str
    status: str = "QUEUED"  # QUEUED|RUNNING|SUCCEEDED|FAILED
    logs: List[str] = []

DB_PIPELINES: Dict[str, Pipeline] = {}
DB_RUNS: Dict[str, Run] = {}

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/pipelines", response_model=Pipeline)
def create_pipeline(p: Pipeline):
    DB_PIPELINES[p.id] = p
    return p

@app.get("/pipelines/{pid}", response_model=Pipeline)
def get_pipeline(pid: str):
    if pid not in DB_PIPELINES:
        raise HTTPException(404, "pipeline not found")
    return DB_PIPELINES[pid]

@app.post("/runs", response_model=Run)
def submit_run(payload: Dict[str, str]):
    pid = payload.get("pipeline_id")
    if not pid or pid not in DB_PIPELINES:
        raise HTTPException(400, "valid pipeline_id required")
    r = Run(pipeline_id=pid, status="QUEUED", logs=["run submitted"])
    DB_RUNS[r.id] = r
    return r

@app.get("/runs/{rid}", response_model=Run)
def get_run(rid: str):
    if rid not in DB_RUNS:
        raise HTTPException(404, "run not found")
    return DB_RUNS[rid]

@app.post("/runs/{rid}/start", response_model=Run)
def start_run(rid: str):
    if rid not in DB_RUNS:
        raise HTTPException(404, "run not found")
    run = DB_RUNS[rid]
    run.status = "RUNNING"
    run.logs.append("starting containers ... (simulated)")
    time.sleep(0.1)
    run.logs.append("compiling DAG ... (simulated)")
    run.logs.append("done.")
    run.status = "SUCCEEDED"
    return run
PY
