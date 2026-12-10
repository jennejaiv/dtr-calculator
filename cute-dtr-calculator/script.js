const shift = document.getElementById("shift");
const timeIn = document.getElementById("timeIn");
const timeOut = document.getElementById("timeOut");
const inLabel = document.getElementById("in-label");
const outLabel = document.getElementById("out-label");
const inHint = document.getElementById("in-hint");
const outHint = document.getElementById("out-hint");
const errorBox = document.getElementById("error");

const schedules = {
  morning: { start: 8 * 60, end: 17 * 60, max: 9 * 60, inLabel: "AM IN", outLabel: "PM OUT",
    inHint: "Scheduled start: 8:00 AM", outHint: "Scheduled end: 5:00 PM", maxText: "9h 00m" },
  night: { start: 17 * 60, end: 8 * 60, max: 15 * 60, inLabel: "PM IN", outLabel: "AM OUT (NEXT DAY)",
    inHint: "Scheduled start: 5:00 PM", outHint: "Scheduled end: 8:00 AM next day", maxText: "15h 00m" }
};

function minutesFromInput(value) {
  if (!value) return null;
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}
function formatMinutes(total) {
  const safe = Math.max(0, Math.round(total));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}
function updateShiftLabels() {
  const config = schedules[shift.value];
  inLabel.textContent = config.inLabel;
  outLabel.textContent = config.outLabel;
  inHint.textContent = config.inHint;
  outHint.textContent = config.outHint;
  document.getElementById("maximum").textContent = config.maxText;
  timeIn.value = shift.value === "morning" ? "08:00" : "17:00";
  timeOut.value = shift.value === "morning" ? "17:00" : "08:00";
  resetResults();
}
function resetResults() {
  document.getElementById("credited").textContent = "—";
  document.getElementById("late").textContent = "—";
  document.getElementById("elapsed").textContent = "—";
  document.getElementById("summary").textContent = "Enter your time-in and time-out, then calculate to see your results.";
  errorBox.textContent = "";
}
function calculate() {
  errorBox.textContent = "";
  const config = schedules[shift.value];
  const actualIn = minutesFromInput(timeIn.value);
  const actualOut = minutesFromInput(timeOut.value);
  if (actualIn === null || actualOut === null) {
    errorBox.textContent = "Please enter both your time-in and time-out.";
    return;
  }

  let start = actualIn;
  let end = actualOut;
  if (shift.value === "night") {
    // Night shift ends on the following calendar day.
    if (end <= start) end += 24 * 60;
  } else if (end <= start) {
    errorBox.textContent = "For a morning shift, your time-out must be later than your time-in.";
    return;
  }

  const late = Math.max(0, actualIn - config.start);
  const elapsed = Math.max(0, end - start);
  // Credited time is capped at the shift maximum; early arrival cannot increase it.
  const credited = Math.min(elapsed, config.max);
  document.getElementById("credited").textContent = formatMinutes(credited);
  document.getElementById("late").textContent = formatMinutes(late);
  document.getElementById("elapsed").textContent = formatMinutes(elapsed);

  let message = `You were ${late ? formatMinutes(late) + " late" : "on time or early"}. `;
  message += `Your credited duty time is ${formatMinutes(credited)}.`;
  if (elapsed > config.max) message += " Time above the shift cap is not counted as overtime.";
  if (late > 0) message += " Lateness is shown separately and is not added to your credited hours.";
  document.getElementById("summary").textContent = message;
}
shift.addEventListener("change", updateShiftLabels);
document.getElementById("calculate").addEventListener("click", calculate);
updateShiftLabels();
