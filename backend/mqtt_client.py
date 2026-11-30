
import os
import json
import logging

import paho.mqtt.client as mqtt

from dotenv import load_dotenv
from database import SessionLocal

import schemas
import crud


# Load environment variables
load_dotenv()

MQTT_HOST = os.getenv("MQTT_HOST", "127.0.0.1")
MQTT_PORT = int(os.getenv("MQTT_PORT", "1883"))
MQTT_TOPIC = os.getenv("MQTT_TOPIC", "dreamhouse")


# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("dreamhouse.mqtt")


# Executed when the client connects to Mosquitto
def on_connect(client, userdata, flags, reason_code, properties):

    if reason_code == 0:
        logger.info("Connected to MQTT broker")

        client.subscribe(
            f"{MQTT_TOPIC}/sensors/+",
            qos=1
        )

        client.subscribe(
            f"{MQTT_TOPIC}/state/+",
            qos=1
        )

        client.subscribe(
            f"{MQTT_TOPIC}/ack/+",
            qos=1
)
        logger.info("Subscribed to sensor topics")
        logger.info("Subscribed to actuator state topics")
        logger.info("Subscribed to command acknowledgments")

    else:
        logger.error(
            "MQTT connection failed: %s",
            reason_code
        )



# Executed when the client disconnects
def on_disconnect(
    client,
    userdata,
    disconnect_flags,
    reason_code,
    properties
):
    logger.info(
        "Disconnected from MQTT: %s",
        reason_code
    )


# Executed when an MQTT message arrives
def on_message(client, userdata, message):

    try:
        topic = message.topic
        payload = message.payload.decode("utf-8")
        data = json.loads(payload)

        logger.info(
            "Received %s: %s",
            topic,
            payload
        )

        topic_parts = topic.split("/")

        message_type = topic_parts[-2]
        device_id = int(topic_parts[-1])

        with SessionLocal() as db:

            # Sensor readings
            if message_type == "sensors":

                reading = schemas.SensorReadingCreate(
                    **data
                )

                if reading.device_id != device_id:
                    raise ValueError("Device ID mismatch")

                saved_reading = crud.create_sensor_reading(
                    db,
                    reading
                )

                logger.info(
                    "Reading saved: ID %s, device %s",
                    saved_reading.reading_id,
                    saved_reading.device_id
                )

            # Actuator states
            elif message_type == "state":

                state = schemas.ActuatorStateUpdate(
                    **data
                )

                if state.device_id != device_id:
                    raise ValueError("Device ID mismatch")

                actuator = crud.update_actuator_state(
                    db,
                    state
                )

                logger.info(
                    "Actuator %s updated: %s",
                    actuator.device_id,
                    actuator.current_state
                )

            # Command acknowledgments
            elif message_type == "ack":

                ack = schemas.CommandAck(**data)

                if ack.device_id != device_id:
                    raise ValueError("Device ID mismatch")

                command = crud.update_command_status(
                    db,
                    command_id=ack.command_id,
                    device_id=ack.device_id,
                    status=ack.command_status
                )

                logger.info(
                    "Command %s updated: %s",
                    command.command_id,
                    command.command_status
                )

    except Exception:
        logger.exception("Error processing MQTT message")


# Create MQTT client
mqtt_client = mqtt.Client(
    callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
    client_id="dreamhouse-backend"
)


# Assign callbacks
mqtt_client.on_connect = on_connect
mqtt_client.on_disconnect = on_disconnect
mqtt_client.on_message = on_message


# Start MQTT connection
def start_mqtt():

    mqtt_client.reconnect_delay_set(
        min_delay=1,
        max_delay=30
    )

    mqtt_client.connect_async(
        MQTT_HOST,
        MQTT_PORT,
        keepalive=60
    )

    mqtt_client.loop_start()


# Stop MQTT connection
def stop_mqtt():

    mqtt_client.disconnect()
    mqtt_client.loop_stop()


# Publish a command to Arduino
def publish_command(
    command_id: int,
    device_id: int,
    value_command: str
):
    if not mqtt_client.is_connected():
        raise ConnectionError("MQTT broker unavailable")

    topic = f"{MQTT_TOPIC}/commands/{device_id}"

    payload = {
        "command_id": command_id,
        "device_id": device_id,
        "value_command": value_command
    }

    result = mqtt_client.publish(
        topic,
        json.dumps(payload),
        qos=1,
        retain=False
    )

    if result.rc != mqtt.MQTT_ERR_SUCCESS:
        raise ConnectionError("MQTT publish failed")

    logger.info(
        "Command published: %s",
        payload
    )
