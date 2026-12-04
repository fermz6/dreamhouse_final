from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    Numeric,
    Boolean,
    text
)

from sqlalchemy.dialects.mysql import DATETIME

from database import Base

# Rooms
class Room(Base):
    __tablename__ = "dreamhouse_rooms"

    room_id = Column(Integer, primary_key=True, autoincrement=True)
    room_name = Column(String(50), nullable=False)


# Devices
class Device(Base):
    __tablename__ = "dreamhouse_devices"

    device_id = Column(Integer, primary_key=True, autoincrement=True)
    room_id = Column(
        Integer,
        ForeignKey("dreamhouse_rooms.room_id"),
        nullable=False
    )
    device_name = Column(String(50), nullable=False)
    device_type = Column(String(50), nullable=False)


# Sensors
class Sensor(Base):
    __tablename__ = "sensors"

    device_id = Column(
        Integer,
        ForeignKey("dreamhouse_devices.device_id"),
        primary_key=True
    )


# Actuators
class Actuator(Base):
    __tablename__ = "actuators"

    device_id = Column(
        Integer,
        ForeignKey("dreamhouse_devices.device_id"),
        primary_key=True
    )
    current_state = Column(String(50))
    updated = Column(DATETIME(fsp=3))


# Sensor readings
class SensorReading(Base):
    __tablename__ = "sensor_readings"

    reading_id = Column(Integer, primary_key=True, autoincrement=True)
    device_id = Column(
        Integer,
        ForeignKey("sensors.device_id"),
        nullable=False
    )
    measurement_type = Column(String(30), nullable=False)
    reading_value = Column(Numeric(10, 2), nullable=False)
    unit = Column(String(10), nullable=False)
    time_reading = Column(
        DATETIME(fsp=3),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


# Users
class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(50), nullable=False)


# RFID cards
class RFIDCard(Base):
    __tablename__ = "rfid_cards"

    card_id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(
        Integer,
        ForeignKey("users.user_id"),
        nullable=False
    )
    rfid_uid = Column(String(50), nullable=False, unique=True)
    is_active = Column(
        Boolean,
        nullable=False,
        server_default=text("1")
    )


# Commands
class Command(Base):
    __tablename__ = "commands"

    command_id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id"))
    device_id = Column(
        Integer,
        ForeignKey("actuators.device_id"),
        nullable=False
    )
    value_command = Column(String(50), nullable=False)
    command_source = Column(String(20), nullable=False)
    command_status = Column(
        String(20),
        nullable=False,
        server_default=text("'PENDING'")
    )
    time_command = Column(
        DATETIME(fsp=3),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


# Actuator history
class ActuatorHistory(Base):
    __tablename__ = "actuator_history"

    history_id = Column(Integer, primary_key=True, autoincrement=True)
    device_id = Column(
        Integer,
        ForeignKey("actuators.device_id"),
        nullable=False
    )
    state_value = Column(String(50), nullable=False)
    time_changed = Column(
    DATETIME(fsp=3),
    nullable=False,
    server_default=text("CURRENT_TIMESTAMP(3)")
)