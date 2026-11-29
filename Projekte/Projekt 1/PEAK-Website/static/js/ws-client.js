export class WebSocketClient {
	constructor(url, logElementId = "log") {
		this.url = url;
		this.socket = null;
		this.logEl = document.getElementById(logElementId);
		this.heartbeatInterval = null;
		this.currentCar = null;
		this._onOpenCallback = null;
	}

	connect(cars) {
		return new Promise((resolve, reject) => {
			const savedToken = localStorage.getItem("token");
			if (!savedToken) {
				this._log("❌ Kein Token vorhanden. Bitte einloggen.");
				reject(new Error("Kein Token vorhanden"));
				return;
			}

			const fullUrl = `${this.url}?token=${savedToken}`;
			this.socket = new WebSocket(fullUrl);

			this.socket.addEventListener("open", () => {
				this.startHeartbeat();

				const index = document.getElementById("carSelect").value;
				this.currentCar = cars[index];
				if (!this.currentCar) {
					reject(new Error("Kein Auto ausgewählt"));
					return;
				}

				const initMsg = {
					action: "init",
					carIp: this.currentCar.ip,
					carPort: this.currentCar.port,
				};
				this.sendMessage(JSON.stringify(initMsg));
			});

			this.socket.addEventListener("message", (event) => {
				if (event.data === "init_ok") {
					this._log(`✅ Verbunden mit ${this.currentCar.name}`);
					if (this._onOpenCallback) {
						this._onOpenCallback();
					}
					resolve();
				} else if (event.data.startsWith("❌")) {
					reject(new Error(event.data));
				}
			});

			this.socket.addEventListener("error", (event) => {
				this._log("❌ WebSocket-Fehler (siehe Konsole)");
				console.error("❌ WebSocket-Fehler:", event);
				this.stopHeartbeat();
				reject(new Error("WebSocket Fehler"));
			});

			this.socket.addEventListener("close", (event) => {
				this._log("🔌 Verbindung geschlossen");
				this._log(
					`🔌 Verbindung geschlossen, Code: ${event.code}, Grund: ${event.reason}`,
				);
				this.stopHeartbeat();
				if (event.code === 1008) {
					alert("⚠️ Nicht autorisiert. Bitte erneut einloggen.");
				}
			});
		});
	}

	startHeartbeat() {
		this.stopHeartbeat(); // falls schon eins läuft
		this.heartbeatInterval = setInterval(() => {
			if (this.socket && this.socket.readyState === WebSocket.OPEN) {
				this.socket.send("ping"); // oder einfach ein Leerzeichen, JSON, etc.
			}
		}, 20000); // alle 20 Sekunden
	}

	stopHeartbeat() {
		if (this.heartbeatInterval) {
			clearInterval(this.heartbeatInterval);
			this.heartbeatInterval = null;
		}
	}

	sendMessage(msg) {
		if (this.socket && this.socket.readyState === WebSocket.OPEN) {
			this.socket.send(msg);
		} else {
			alert("❌ WebSocket nicht verbunden.");
		}
	}

	sendHallo() {
		this.sendMessage("hallo");
	}

	_log(message) {
		if (this.logEl) {
			this.logEl.textContent += `${message}\n`;
		}
	}

	onOpen(callback) {
		this._onOpenCallback = callback;
	}
}
