import socketio

# Create Socket.IO client
sio = socketio.Client()


@sio.event
def connect():
    print("Connected to PromptShield Socket Server")

    # Send a test security check request
    sio.emit(
        "security_check",
        {
          "text": "Hello, this is a normal message about my college project.",
            "destination_domain": "test-site.com",
            "destination_type": "untrusted"
        }
    )


@sio.on("security_result")
def security_result(data):
    print("\nSecurity Result:")
    print(data)


@sio.event
def disconnect():
    print("Disconnected from server")


print("Connecting to server...")

sio.connect("http://127.0.0.1:8000")

sio.wait()