import base64
import json
from quart import Quart, render_template, request, websocket, jsonify, Response, abort
from datetime import datetime, timedelta
import jwt
import websockets
from quart_cors import cors
import httpx

app = Quart(__name__)
app = cors(app, allow_origin="*")

SECRET = "geheimer_schluessel"
registry = {}
cars = [
    
    {"name": "Gast1", "IP": "10.100.100.17"},
    {"name": "Gast2", "IP": "10.100.100.18"},
    {"name": "Gast3", "IP": "10.100.100.19"},
    {"name": "Gast4", "IP": "10.100.100.20"},
    {"name": "Gast5", "IP": "10.100.100.21"},
]
user_cars = {}

@app.route('/')
async def index():
    return await render_template('index.html')

@app.route('/lösung')
async def lösung():
    return await render_template('lösung.html')

@app.route('/partner')
async def partner():
    return await render_template('partner.html')

@app.route('/blog')
async def blog():
    return await render_template('blog.html')

@app.route('/blog-details')
async def blogdetails():
    return await render_template('blog-details.html')

@app.route('/contact')
async def contact():
    return await render_template('contact.html')

@app.route('/impressum')
async def impressum():
    return await render_template('impressum.html')

@app.route('/internal')
async def internal():
    return await render_template('internal.html')

@app.route("/register", methods=["POST"])
async def register():
    data = await request.get_json()
    ip = request.remote_addr
    timestamp = datetime.utcnow()

    matching_car = next((car for car in cars if car["IP"] == ip), None)
    name = matching_car["name"] if matching_car else "Unbekanntes Fahrzeug"

    car_info = {
        "ip": ip,
        "name": name,
        "timestamp": timestamp,
        "port": data.get("port")
    }

    registry[ip] = car_info
    return {"status": "registered"}

@app.route("/list", methods=["GET"])
async def get_list():
    threshold = datetime.utcnow() - timedelta(minutes=2)
    active = [
        v for v in registry.values()
        if v["timestamp"] > threshold
    ]
    return jsonify(active)

@app.route("/login", methods=["POST"])
async def login():
    form = await request.form
    username = form.get("username")
    password = form.get("password")

    if username == "whimsical" and password == "quqhEv-vyzniw-0muggi":
        token = jwt.encode(
            {"sub": username, "exp": datetime.utcnow() + timedelta(hours=1)},
            SECRET,
            algorithm="HS256"
        )
        return {"token": token}
    return {"error": "Ungültige Zugangsdaten"}, 401

@app.route("/me")
async def me():
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        return {"error": "❌ Kein oder ungültiger Authorization-Header"}, 401

    token = auth_header.split(" ")[1]

    try:
        payload = jwt.decode(token, SECRET, algorithms=["HS256"])
        user = payload["sub"]
        return {"user": user}
    except jwt.ExpiredSignatureError:
        return {"error": "❌ Token abgelaufen"}, 401
    except jwt.InvalidTokenError as e:
        return {"error": f"❌ Ungültiger Token: {str(e)}"}, 403

@app.websocket("/ws")
async def ws():
    token = websocket.args.get("token")
    if not token:
        await websocket.send("❌ Kein Token übergeben.")
        await websocket.close(code=1008)
        return
    try:
        payload = jwt.decode(token, SECRET, algorithms=["HS256"])
        user = payload["sub"]
    except jwt.ExpiredSignatureError:
        await websocket.send("❌ Token abgelaufen.")
        await websocket.close(code=1008)
        return
    except jwt.InvalidTokenError as e:
        await websocket.send(f"❌ Ungültiger Token: {str(e)}")
        await websocket.close(code=1008)
        return
    
    try:
        init_msg_str = await websocket.receive()
        init_msg = json.loads(init_msg_str)

        if init_msg.get("action") != "init":
            print(f"❌ {user} hat keine gültige Init-Nachricht gesendet.")
            await websocket.send("❌ Erste Nachricht muss 'init' sein mit Fahrzeugdaten.")
            await websocket.close(code=1008)
            return

        car_ip = init_msg.get("carIp")
        car_port = init_msg.get("carPort")
        
        print(f"🔧 {user} Initialisiert mit Fahrzeug-IP: {car_ip}, Port: {car_port}")
        if not car_ip or not car_port:
            await websocket.send("❌ Fahrzeug-IP oder Port fehlen.")
            await websocket.close(code=1008)
            return
        
        user_cars[user] = {"ip": car_ip, "port": car_port}

        picarx_ws_url = f"ws://{car_ip}:{car_port}/ws/control"
        async with websockets.connect(picarx_ws_url) as robot_ws:
            await websocket.send("init_ok")
            await websocket.send("CONNECTED")

            while True:
                msg = await websocket.receive()
                print(f"📥 {user} sagt: {msg}")
                await robot_ws.send(msg)
                await websocket.send(f"✅ an PicarX gesendet: {msg}")
    except Exception as e:
        print("❌ Fehler beim Weiterleiten:", e)
        await websocket.send("❌ Verbindungsfehler zum PicarX.")
        await websocket.close(code=1011)

@app.route("/stream")
async def stream_proxy():
    token = request.args.get("token")
    print(f"🔗 Stream-Anfrage von {request.remote_addr} mit Token: {token}")
    if not token:
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            return {"error": "❌ Kein oder ungültiger Authorization-Header"}, 401
        token = auth_header.split(" ")[1]

    try:
        payload = jwt.decode(token, SECRET, algorithms=["HS256"])
        user = payload["sub"]
        print(f"🔑 Token validiert für Benutzer: {user}")
    except jwt.ExpiredSignatureError:
        return {"error": "❌ Token abgelaufen"}, 401
    except jwt.InvalidTokenError as e:
        return {"error": f"❌ Ungültiger Token: {str(e)}"}, 403

    car_info = user_cars.get(user)
    if not car_info:
        return {"error": "❌ Kein Fahrzeug für diesen Benutzer bekannt"}, 404

    vilib_url = f"http://{car_info['ip']}:9000/mjpg"


    try:
        async def generate():
            try:
                async with httpx.AsyncClient(timeout=None) as client:
                    async with client.stream("GET", vilib_url) as response:
                        async for chunk in response.aiter_bytes():
                            yield chunk
            except Exception as e:
                print(f"❌ Fehler im Stream-Generator: {e}")

        return Response(generate(), content_type="multipart/x-mixed-replace; boundary=frame")

    except httpx.RequestError as e:
        print(f"❌ Verbindungsfehler zum MJPEG-Stream: {e}")
        abort(503, description="Camera stream unavailable")

    except Exception as e:
        print(f"❌ Unerwarteter Fehler im Stream-Proxy: {e}")
        abort(500)

@app.websocket("/ws/stream")
async def stream_ws():
    token = websocket.args.get("token")
    if not token:
        await websocket.send("❌ Kein Token übergeben.")
        await websocket.close(code=1008)
        return

    try:
        payload = jwt.decode(token, SECRET, algorithms=["HS256"])
        user = payload["sub"]
    except jwt.ExpiredSignatureError:
        await websocket.send("❌ Token abgelaufen.")
        await websocket.close(code=1008)
        return
    except jwt.InvalidTokenError as e:
        await websocket.send(f"❌ Ungültiger Token: {str(e)}")
        await websocket.close(code=1008)
        return

    car_info = user_cars.get(user)
    if not car_info:
        await websocket.send("❌ Kein Fahrzeug registriert.")
        await websocket.close(code=1008)
        return

    stream_url = f"http://{car_info['ip']}:9000/mjpg"

    try:
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream("GET", stream_url) as response:
                buffer = b""
                async for chunk in response.aiter_bytes():
                    buffer += chunk

                    # MJPEG-Frames beginnen mit \xff\xd8 und enden mit \xff\xd9 (JPEG SOI/EOI)
                    while b'\xff\xd8' in buffer and b'\xff\xd9' in buffer:
                        start = buffer.find(b'\xff\xd8')
                        end = buffer.find(b'\xff\xd9') + 2
                        frame = buffer[start:end]
                        buffer = buffer[end:]

                        # Base64-kodieren und senden
                        b64 = base64.b64encode(frame).decode("utf-8")
                        await websocket.send(b64)
    except Exception as e:
        print(f"❌ Fehler beim MJPEG-Stream: {e}")
        await websocket.close(code=1011)
        
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)