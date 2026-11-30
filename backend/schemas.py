
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


# Base schema for SQLAlchemy objects
class ORMBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# Rooms
class RoomResponse(ORMBase):
    room_id: int
    room_name: str


# Devices
class DeviceResponse(ORMBase):
    device_id: int
    room_id: int
    device_name: str
    device_type: str


# Sensors
class SensorResponse(ORMBase):
    device_id: int


# Sensor readings
class SensorReadingCreate(BaseModel):
    device_id: int
    measurement_type: str = Field(min_length=1, max_length=30)
    reading_value: float
    unit: str = Field(max_length=10)


class SensorReadingResponse(ORMBase):
    reading_id: int
    device_id: int
    measurement_type: str
    reading_value: float
    unit: str
    time_reading: datetime


# Actuators
class ActuatorResponse(ORMBase):
    device_id: int
    current_state: str | None = None
    updated: datetime | None = None


# Actuator history
class ActuatorHistoryResponse(ORMBase):
    history_id: int
    device_id: int
    state_value: str
    time_changed: datetime


# Users
class UserResponse(ORMBase):
    user_id: int
    username: str


# Commands received from React
# Commands received from React
class CommandCreate(BaseModel):
    device_id: int = Field(gt=0)
    user_id: int | None = None
    value_command: str = Field(
        min_length=1,
        max_length=50
    )

# Commands returned by the API
class CommandResponse(ORMBase):
    command_id: int
    user_id: int | None = None
    device_id: int
    value_command: str
    command_source: str
    command_status: str
    time_command: datetime

# Actuator state received from MQTT
class ActuatorStateUpdate(BaseModel):
    device_id: int = Field(gt=0)
    current_state: str = Field(
        min_length=1,
        max_length=50
    )

# Command confirmation received from Arduino
class CommandAck(BaseModel):
    command_id: int = Field(gt=0)
    device_id: int = Field(gt=0)
    command_status: str = Field(
        pattern="^(COMPLETED|FAILED)$"
    )