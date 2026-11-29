let token = null;

document.getElementById("loginForm").onsubmit = async (e) => {
	e.preventDefault();
	const form = new FormData(e.target);

	const res = await fetch("/login", {
		method: "POST",
		body: form,
	});

	const data = await res.json();

	if (data.token) {
		token = data.token;
		localStorage.setItem("token", token);
		document.getElementById("loginForm").style.display = "none";
		document.getElementById("title").textContent = "PiCar-X Steuerung";
		document.getElementById("internal").classList.remove("d-none");
	} else {
		alert("Login fehlgeschlagen.");
	}
};

document.addEventListener("DOMContentLoaded", async () => {
	const savedToken = localStorage.getItem("token");

	if (!savedToken) return;

	try {
		const res = await fetch("/me", {
			headers: {
				Authorization: `Bearer ${savedToken}`,
			},
		});

		if (res.ok) {
			token = savedToken;
			document.getElementById("login").style.display = "none";
			document.getElementById("internal").classList.remove("d-none");
		} else {
			localStorage.removeItem("token");
		}
	} catch (e) {
		console.error("❌ Verbindung zum Server nicht möglich:", e);
		localStorage.removeItem("token");
	}
});

document.getElementById("logoutBtn").addEventListener("click", () => {
	localStorage.removeItem("token");
	document.getElementById("title").textContent = "Login";
	window.location.href = "/internal";
});
