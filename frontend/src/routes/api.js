router.post("/pump/start", (req, res) => {
  // integrate with your hardware control or simulate
  console.log("Pump start requested");
  // TODO: trigger relay
  res.json({ message: "Pump started (simulated)" });
});

router.post("/pump/stop", (req, res) => {
  console.log("Pump stop requested");
  // TODO: trigger relay
  res.json({ message: "Pump stopped (simulated)" });
});
