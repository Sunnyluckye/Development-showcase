export async function loadCars() {
	try {
		const res = await fetch("https://whimsicalsystems.de/list");
		const carsObject = await res.json();
		const cars = Object.values(carsObject);

		const output = document.getElementById("output");
		const select = document.getElementById("carSelect");
		select.innerHTML = "";

		if (cars.length === 0) {
			output.innerText = "❌ Keine Fahrzeuge gefunden.";
			return;
		}

		output.innerHTML = `<p>✅ ${cars.length} Fahrzeuge gefunden:</p>`;

		cars.forEach((car, index) => {
			const opt = document.createElement("option");
			opt.value = index;
			opt.text = `${car.name} – ${car.ip}:${car.port}`;
			select.appendChild(opt);
		});
		return cars;
	} catch (e) {
		document.getElementById("output").innerText = `❌ Fehler: ${e}`;
	}
}
