import socketio

from app.services.detection_service import analyze_text



# Create Socket.IO server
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

    print(f"Security check received from {sid}")

    try:

        # Get text safely
        text = data.get("text", "")

        # Run the REAL detection engine
        result = analyze_text(text)

        # Count detections
        detection_count = sum(
            item.get("matches_found", 0)
            for item in result.get("detections", [])
        )

        # Determine policy
        if detection_count > 0:
            policy = "Sensitive Data Protection Policy"
        else:
            policy = "No Policy Triggered"

        # Send actual result to Angular
        await sio.emit(
            "security_result",
            {
                "risk": result.get("risk_level", "UNKNOWN").upper(),
                "risk_level": result.get("risk_level", "UNKNOWN").upper(),

                "action": result.get("action", "allow"),

                "policy": policy,

                "message": result.get(
                    "safe_summary",
                    "Security analysis completed"
                ),

                "detection_count": detection_count,

                "detections": result.get("detections", [])
            },
            to=sid
        )

        print(
            f"Security analysis completed: "
            f"risk={result.get('risk_level')}, "
            f"action={result.get('action')}"
        )

    except Exception as e:

        print(f"Security analysis error: {str(e)}")

        await sio.emit(
            "security_result",
            {
                "risk": "UNKNOWN",
                "action": "error",
                "policy": "N/A",
                "message": f"Security analysis failed: {str(e)}"
            },
            to=sid
        )