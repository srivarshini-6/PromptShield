import socketio
from app.services.detection_service import analyze_text

# Create the Socket.IO server
sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins="*"
)


@sio.event
async def connect(sid, environ):
    print(f"Client connected: {sid}")

    await sio.emit(
        "connection_status",
        {
            "status": "connected",
            "message": "Connected to PromptShield real-time security server"
        },
        to=sid
    )


@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")


@sio.event
async def security_check(sid, data):
    print("Security check received:", data)

    text = data.get("text", "")

    # Run the real sensitive-data detection engine
    result = analyze_text(text)

    # Send the actual detection result back to the client
    await sio.emit(
        "security_result",
        result,
        to=sid
    )