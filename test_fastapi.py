"""
Test FastAPI server to verify installation and configuration
"""
from fastapi import FastAPI
from pydantic import BaseModel
from typing import Optional
import uvicorn

# Create FastAPI app
app = FastAPI(title="Test FastAPI Server", version="1.0.0")

# Test data model
class TestResponse(BaseModel):
    message: str
    python_version: str
    fastapi_status: str

# Health check endpoint
@app.get("/")
async def root():
    import sys
    return TestResponse(
        message="FastAPI is working correctly!",
        python_version=f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}",
        fastapi_status="operational"
    )

# Test endpoint with parameters
@app.get("/test/{item_id}")
async def read_item(item_id: int, q: Optional[str] = None):
    return {"item_id": item_id, "query": q}

# Test POST endpoint
class TestData(BaseModel):
    name: str
    value: int
    description: Optional[str] = None

@app.post("/test")
async def create_item(data: TestData):
    return {"received": data.model_dump(), "status": "success"}

if __name__ == "__main__":
    # Run the server
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)