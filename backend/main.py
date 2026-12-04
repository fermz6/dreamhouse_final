
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from contextlib import asynccontextmanager
from mqtt_client import start_mqtt, stop_mqtt
from mqtt_client import publish_command

from database import get_db
import models
import schemas
import crud

import asyncio

from command_monitor import monitor_commands

@asynccontextmanager
async def lifespan(app: FastAPI):

    start_mqtt()

    stop_event = asyncio.Event()

    monitor_task = asyncio.create_task(
        monitor_commands(stop_event)
    )

    try:

        yield

    finally:

        stop_event.set()

        try:

            await monitor_task

        finally:

            stop_mqtt()

# Create FastAPI application
app = FastAPI(
    title="Barbie Dreamhouse API",
    description="REST API for the Dreamhouse IoT system",
    version="1.0.0",
    lifespan=lifespan
)


# Allow communication with React
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)

# Allowed remote commands
ALLOWED_COMMANDS = {
    9: {"ON", "OFF"}
}

# Root endpoint
@app.get("/")
def root():
    return {
        "message": "Welcome to Barbie Dreamhouse API",
        "version": "1.0.0"
    }


# Database health check
@app.get("/health")
def health(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {
            "api": "online",
            "database": "connected"
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )


# Get all rooms
@app.get("/rooms", response_model=list[schemas.RoomResponse])
def read_rooms(db: Session = Depends(get_db)):
    return crud.get_rooms(db)


# Get all devices
@app.get("/devices", response_model=list[schemas.DeviceResponse])
def read_devices(db: Session = Depends(get_db)):
    return crud.get_devices(db)


# Get a specific device
@app.get("/devices/{device_id}", response_model=schemas.DeviceResponse)
def read_device(
    device_id: int,
    db: Session = Depends(get_db)
):
    device = crud.get_device(db, device_id)

    if device is None:
        raise HTTPException(
            status_code=404,
            detail="Device not found"
        )

    return device


# Get devices from a specific room
@app.get(
    "/rooms/{room_id}/devices",
    response_model=list[schemas.DeviceResponse]
)
def read_room_devices(
    room_id: int,
    db: Session = Depends(get_db)
):
    room = db.get(models.Room, room_id)

    if room is None:
        raise HTTPException(
            status_code=404,
            detail="Room not found"
        )

    return crud.get_devices_by_room(db, room_id)


# Get all sensors
@app.get("/sensors", response_model=list[schemas.SensorResponse])
def read_sensors(db: Session = Depends(get_db)):
    return crud.get_sensors(db)


# Get all actuators
@app.get("/actuators", response_model=list[schemas.ActuatorResponse])
def read_actuators(db: Session = Depends(get_db)):
    return crud.get_actuators(db)


# Get sensor readings
@app.get(
    "/sensor-readings",
    response_model=list[schemas.SensorReadingResponse]
)
def read_sensor_readings(
    device_id: int | None = None,
    limit: int = Query(default=100, ge=1, le=1000),
    db: Session = Depends(get_db)
):
    return crud.get_sensor_readings(
        db,
        device_id=device_id,
        limit=limit
    )


# Get actuator history
@app.get(
    "/actuator-history",
    response_model=list[schemas.ActuatorHistoryResponse]
)
def read_actuator_history(
    device_id: int | None = None,
    limit: int = Query(default=100, ge=1, le=1000),
    db: Session = Depends(get_db)
):
    return crud.get_actuator_history(
        db,
        device_id=device_id,
        limit=limit
    )


# Get command history
@app.get(
    "/commands",
    response_model=list[schemas.CommandResponse]
)
def read_commands(
    limit: int = Query(default=100, ge=1, le=1000),
    db: Session = Depends(get_db)
):
    return crud.get_commands(db, limit=limit)


# Send a command to an actuator
@app.post(
    "/commands",
    response_model=schemas.CommandResponse,
    status_code=202
)
def send_command(
    command: schemas.CommandCreate,
    db: Session = Depends(get_db)
):
    value = command.value_command.strip().upper()

    allowed = ALLOWED_COMMANDS.get(
        command.device_id,
        set()
    )

    if value not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Command not allowed for this device"
        )

    command.value_command = value
    
    try:
        new_command = crud.create_command(
            db,
            command
        )

    except crud.PendingCommandError as exc:
        raise HTTPException(
            status_code=409,
            detail=str(exc)
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    try:
        publish_command(
            command_id=new_command.command_id,
            device_id=new_command.device_id,
            value_command=new_command.value_command
        )

    except ConnectionError:

        crud.update_command_status(
            db,
            command_id=new_command.command_id,
            device_id=new_command.device_id,
            status="FAILED"
        )

        raise HTTPException(
            status_code=503,
            detail="MQTT broker unavailable"
        )

    db.refresh(new_command)

    return new_command
