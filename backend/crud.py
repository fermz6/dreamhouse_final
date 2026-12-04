
from sqlalchemy.orm import Session
from sqlalchemy import func, text

import models
import schemas

COMMAND_TIMEOUT_SECONDS = 15

class PendingCommandError(Exception):
    pass

# Get all rooms
def get_rooms(db: Session):
    return (
        db.query(models.Room)
        .order_by(models.Room.room_id)
        .all()
    )


# Get all devices
def get_devices(db: Session):
    return (
        db.query(models.Device)
        .order_by(models.Device.device_id)
        .all()
    )


# Get a specific device
def get_device(db: Session, device_id: int):
    return db.get(models.Device, device_id)


# Get devices from a specific room
def get_devices_by_room(db: Session, room_id: int):
    return (
        db.query(models.Device)
        .filter(models.Device.room_id == room_id)
        .order_by(models.Device.device_id)
        .all()
    )


# Get all sensors
def get_sensors(db: Session):
    return (
        db.query(models.Sensor)
        .order_by(models.Sensor.device_id)
        .all()
    )


# Get all actuators
def get_actuators(db: Session):
    return (
        db.query(models.Actuator)
        .order_by(models.Actuator.device_id)
        .all()
    )


# Get sensor reading history
def get_sensor_readings(
    db: Session,
    device_id: int | None = None,
    limit: int = 100
):
    query = db.query(models.SensorReading)

    if device_id is not None:
        query = query.filter(
            models.SensorReading.device_id == device_id
        )

    return (
        query
        .order_by(
            models.SensorReading.time_reading.desc(),
            models.SensorReading.reading_id.desc()
        )
        .limit(limit)
        .all()
    )


# Save a new sensor reading
def create_sensor_reading(
    db: Session,
    reading: schemas.SensorReadingCreate
):
    sensor = db.get(models.Sensor, reading.device_id)

    if sensor is None:
        raise ValueError("Sensor not found")

    new_reading = models.SensorReading(
        **reading.model_dump()
    )

    try:
        db.add(new_reading)
        db.commit()
        db.refresh(new_reading)
        return new_reading

    except Exception:
        db.rollback()
        raise


# Get actuator history
def get_actuator_history(
    db: Session,
    device_id: int | None = None,
    limit: int = 100
):
    query = db.query(models.ActuatorHistory)

    if device_id is not None:
        query = query.filter(
            models.ActuatorHistory.device_id == device_id
        )

    return (
        query
        .order_by(
            models.ActuatorHistory.time_changed.desc(),
            models.ActuatorHistory.history_id.desc()
        )
        .limit(limit)
        .all()
    )


# Get command history
def get_commands(db: Session, limit: int = 100):
    return (
        db.query(models.Command)
        .order_by(
            models.Command.time_command.desc(),
            models.Command.command_id.desc()
        )
        .limit(limit)
        .all()
    )


# Update actuator state and save history
def update_actuator_state(
    db: Session,
    state: schemas.ActuatorStateUpdate
):
    actuator = db.get(
        models.Actuator,
        state.device_id
    )

    if actuator is None:
        raise ValueError("Actuator not found")

    try:
        # Save history only when the state changes
        if actuator.current_state != state.current_state:

            history = models.ActuatorHistory(
                device_id=state.device_id,
                state_value=state.current_state
            )

            db.add(history)

        # Update the current state
        actuator.current_state = state.current_state
        actuator.updated = func.now(3)

        db.commit()
        db.refresh(actuator)

        return actuator

    except Exception:
        db.rollback()
        raise

# Create a new command
def create_command(
    db: Session,
    command: schemas.CommandCreate
):

    try:

        # Lock the actuator during command creation
        actuator = (
            db.query(models.Actuator)
            .filter(
                models.Actuator.device_id == command.device_id
            )
            .with_for_update()
            .first()
        )

        if actuator is None:
            raise ValueError("Actuator not found")

        # Validate the user
        if command.user_id is not None:

            user = db.get(
                models.User,
                command.user_id
            )

            if user is None:
                raise ValueError("User not found")

        # Check for an existing pending command
        pending_command = (
            db.query(models.Command)
            .filter(
                models.Command.device_id == command.device_id,
                models.Command.command_status == "PENDING"
            )
            .with_for_update()
            .first()
        )

        if pending_command is not None:

            raise PendingCommandError(
                f"Device {command.device_id} already has "
                f"a pending command: "
                f"#{pending_command.command_id}"
            )

        # Register the new command
        new_command = models.Command(
            device_id=command.device_id,
            user_id=command.user_id,
            value_command=command.value_command,
            command_source="WEB",
            command_status="PENDING"
        )

        db.add(new_command)
        db.commit()
        db.refresh(new_command)

        return new_command

    except Exception:

        db.rollback()
        raise

# Update command status safely
def update_command_status(
    db: Session,
    command_id: int,
    device_id: int,
    status: str
):

    command = db.get(models.Command, command_id)

    if command is None:
        raise ValueError("Command not found")

    if command.device_id != device_id:
        raise ValueError("Device ID mismatch")

    if status not in ("COMPLETED", "FAILED"):
        raise ValueError("Invalid command status")

    try:

        # Only update commands that are still pending
        (
            db.query(models.Command)
            .filter(
                models.Command.command_id == command_id,
                models.Command.device_id == device_id,
                models.Command.command_status == "PENDING"
            )
            .update(
                {
                    models.Command.command_status: status
                },
                synchronize_session=False
            )
        )

        db.commit()
        db.refresh(command)

        return command

    except Exception:

        db.rollback()
        raise

# Expire commands that have not received an ACK
def expire_pending_commands(db: Session) -> int:

    try:

        expired = (
            db.query(models.Command)
            .filter(
                models.Command.command_status == "PENDING",
                models.Command.time_command <=
                func.timestampadd(
                    text("SECOND"),
                    -COMMAND_TIMEOUT_SECONDS,
                    func.now(3)
                )
            )
            .update(
                {
                    models.Command.command_status: "TIMEOUT"
                },
                synchronize_session=False
            )
        )

        db.commit()

        return expired

    except Exception:

        db.rollback()
        raise