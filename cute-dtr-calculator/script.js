
const shift = document.getElementById("shift");
const timeIn = document.getElementById("timeIn");
const timeOut = document.getElementById("timeOut");
const errorBox = document.getElementById("error");

const schedules = {
    morning: {
        start: 8 * 60,
        end: 17 * 60,
        max: 9 * 60,
        inLabel: "AM IN",
        outLabel: "PM OUT",
        inHint: "Scheduled start: 8:00 AM",
        outHint: "Scheduled end: 5:00 PM",
        maxText: "9h 00m"
    },

    night: {
        start: 17 * 60,
        end: 8 * 60,
        max: 15 * 60,
        inLabel: "PM IN",
        outLabel: "AM OUT (NEXT DAY)",
        inHint: "Scheduled start: 5:00 PM",
        outHint: "Scheduled end: 8:00 AM next day",
        maxText: "15h 00m"
    }
};

// Convert time input into minutes.
function toMinutes(value) {
    if (!value) return null;

    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
}

// Convert minutes into readable hours and minutes.
function formatTime(totalMinutes) {
    const total = Math.max(0, Math.round(totalMinutes));
    const hours = Math.floor(total / 60);
    const minutes = total % 60;

    return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

// Reset displayed results.
function resetResults() {
    document.getElementById("credited").textContent = "—";
    document.getElementById("late").textContent = "—";
    document.getElementById("elapsed").textContent = "—";

    document.getElementById("summary").textContent =
        "Enter your time-in and time-out, then calculate to see your results.";

    errorBox.textContent = "";
}

// Update labels when switching shifts.
function updateShift() {
    const config = schedules[shift.value];

    document.getElementById("in-label").textContent = config.inLabel;
    document.getElementById("out-label").textContent = config.outLabel;

    document.getElementById("in-hint").textContent = config.inHint;
    document.getElementById("out-hint").textContent = config.outHint;

    document.getElementById("maximum").textContent = config.maxText;

    timeIn.value = shift.value === "morning" ? "08:00" : "17:00";
    timeOut.value = shift.value === "morning" ? "17:00" : "08:00";

    resetResults();
}

// Main calculation.
function calculate() {
    errorBox.textContent = "";

    const config = schedules[shift.value];

    const actualIn = toMinutes(timeIn.value);
    const actualOut = toMinutes(timeOut.value);

    if (actualIn === null || actualOut === null) {
        errorBox.textContent = "Please enter both time-in and time-out.";
        return;
    }

    let actualEnd = actualOut;

    // Night shift ends on the following calendar day.
    if (shift.value === "night" && actualEnd <= actualIn) {
        actualEnd += 24 * 60;
    }

    // Morning shift validation.
    if (shift.value === "morning" && actualEnd <= actualIn) {
        errorBox.textContent =
            "Morning time-out must be later than time-in.";
        return;
    }

    // Official scheduled shift boundaries.
    const scheduledStart = config.start;

    const scheduledEnd =
        shift.value === "night"
            ? config.end + 24 * 60
            : config.end;

    // Calculate overlap between actual attendance
    // and the official scheduled shift.
    const overlapStart = Math.max(
        actualIn,
        scheduledStart
    );

    const overlapEnd = Math.min(
        actualEnd,
        scheduledEnd
    );

    // Only overlapping hours are credited.
    const credited = Math.max(
        0,
        Math.min(config.max, overlapEnd - overlapStart)
    );

    // Calculate lateness separately.
    const late = Math.max(
        0,
        actualIn - config.start
    );

    // Total time between punches.
    const elapsed = Math.max(
        0,
        actualEnd - actualIn
    );

    // Display results.
    document.getElementById("credited").textContent =
        formatTime(credited);

    document.getElementById("late").textContent =
        formatTime(late);

    document.getElementById("elapsed").textContent =
        formatTime(elapsed);

    let message = late > 0
        ? `You were ${formatTime(late)} late. `
        : "You were on time or early. ";

    message += `Your credited duty time is ${formatTime(credited)}.`;

    if (elapsed > credited) {
        message += " Time outside the scheduled shift is not credited.";
    }

    document.getElementById("summary").textContent = message;
}

// Event listeners.
shift.addEventListener("change", updateShift);

document.getElementById("calculate").addEventListener(
    "click",
    calculate
);

// Initialize calculator.
updateShift();
