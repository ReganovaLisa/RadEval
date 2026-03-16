import os
import time
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .database import engine, Base
from .routers import tasks, evaluations, auth
from .seed import seed_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB and seed with retries
    retries = 5
    for i in range(retries):
        try:
            Base.metadata.create_all(bind=engine)
            seed_db()
            break
        except Exception as e:
            if i < retries - 1:
                print(f"Database not ready. Retrying in 5 seconds... ({i+1}/{retries})")
                time.sleep(5)
            else:
                print("Failed to connect to the database after multiple retries.")
                raise e
    yield

app = FastAPI(title="Radiology Evaluation API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tasks.router)
app.include_router(evaluations.router)
app.include_router(auth.router)

# Mount sample_data statically
sample_dir = "/app/sample_data"
if not os.path.exists(sample_dir):
    # Fallback to local
    sample_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "sample_data")
    
if os.path.exists(sample_dir):
    app.mount("/sample_data", StaticFiles(directory=sample_dir), name="sample_data")

@app.get("/api/health")
def health_check():
    return {"status": "ok"}
