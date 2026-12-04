import asyncio
import logging

from database import SessionLocal
from crud import expire_pending_commands


logger = logging.getLogger("dreamhouse.commands")

CHECK_INTERVAL_SECONDS = 1


# Check expired commands using a separate database session
def check_expired_commands():

    with SessionLocal() as db:

        expired = expire_pending_commands(db)

        if expired > 0:

            logger.warning(
                "%s command(s) marked as TIMEOUT",
                expired
            )


# Periodically check pending commands
async def monitor_commands(
    stop_event: asyncio.Event
):

    logger.info("Command monitor started")

    while not stop_event.is_set():

        try:

            await asyncio.to_thread(
                check_expired_commands
            )

        except Exception:

            logger.exception(
                "Error checking command timeouts"
            )

        try:

            await asyncio.wait_for(
                stop_event.wait(),
                timeout=CHECK_INTERVAL_SECONDS
            )

        except asyncio.TimeoutError:

            pass

    logger.info("Command monitor stopped")
