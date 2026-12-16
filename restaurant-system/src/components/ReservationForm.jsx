import { useState } from "react";

const OPEN_TIME = "11:00";
const CLOSE_TIME = "22:00";
const MAX_GUESTS = 20;

const DAYS_SHOWN = 7;
const MAX_CIRCLE = 8;
const OCCASIONS = [
  ["Regular", "Regular table"],
  ["Birthday", "Birthday"],
  ["Corporate", "Corporate event"],
];

// Today's date as YYYY-MM-DD in local time
function todayString() {
  return new Date().toLocaleDateString("en-CA");
}

// The next few days as YYYY-MM-DD strings
function upcomingDates() {
  return Array.from({ length: DAYS_SHOWN }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() + i);
    return day.toLocaleDateString("en-CA");
  });
}

function formatDay(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-CA", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).replace(/\./g, "");
}

// Half-hour slots from opening time up to the last seating before closing
function timeSlots() {
  const slots = [];
  for (let minutes = 11 * 60; minutes < 22 * 60; minutes += 30) {
    const h = String(Math.floor(minutes / 60)).padStart(2, "0");
    const m = String(minutes % 60).padStart(2, "0");
    slots.push(`${h}:${m}`);
  }
  return slots;
}

function formatTime(value) {
  const [h, m] = value.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function validate({ date, time, guests }) {
  const errors = {};

  if (date < todayString()) {
    errors.date = "Please choose today or a future date.";
  }

  if (time < OPEN_TIME || time > CLOSE_TIME) {
    errors.time = `We take reservations between ${OPEN_TIME} and ${CLOSE_TIME}.`;
  } else if (date === todayString()) {
    const now = new Date();
    const nowTime = now.toTimeString().slice(0, 5);
    if (time <= nowTime) {
      errors.time = "That time has already passed today.";
    }
  }

  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) {
    errors.guests = `Number of guests must be between 1 and ${MAX_GUESTS}.`;
  }

  return errors;
}

// Used for both new bookings and editing an existing one.
function ReservationForm({ initialValues, submitLabel, onSubmit, onCancel }) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [date, setDate] = useState(initialValues?.date ?? todayString());
  const [time, setTime] = useState(initialValues?.time ?? "");
  const [guests, setGuests] = useState(initialValues?.guests ?? 2);
  const [eventType, setEventType] = useState(
    initialValues?.eventType ?? "Regular"
  );
  const [requirements, setRequirements] = useState(
    initialValues?.requirements ?? ""
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  // Time when the form opened, used to grey out slots that already passed today
  const [nowTime] = useState(() => new Date().toTimeString().slice(0, 5));

  // When editing, keep the booking's own date and time selectable
  const dates = upcomingDates();
  if (!dates.includes(date)) dates.unshift(date);
  const slots = timeSlots();
  if (time && !slots.includes(time)) slots.push(time);

  const isPast = (slot) => date === todayString() && slot <= nowTime;

  const bigParty = guests > MAX_CIRCLE;

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors = validate({ date, time, guests });
    if (!time) newErrors.time = "Please choose a time.";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        date,
        time,
        guests,
        eventType,
        requirements: requirements.trim(),
      });
    } catch (error) {
      // Keep what was typed so the customer can try again
      setErrors({ form: error.message });
      return;
    } finally {
      setSaving(false);
    }

    // Clear the form after a new booking (not when editing)
    if (!initialValues) {
      setName("");
      setTime("");
      setGuests(2);
      setEventType("Regular");
      setRequirements("");
    }
  }

  return (
    <form className="res-form" onSubmit={handleSubmit}>
      <fieldset>
        <legend className="field-label">Party size</legend>
        <div className="pill-row">
          {Array.from({ length: MAX_CIRCLE }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              className={`rating-dot${guests === n ? " active" : ""}`}
              aria-pressed={guests === n}
              onClick={() => setGuests(n)}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            className={`rating-dot rating-dot-wide${bigParty ? " active" : ""}`}
            aria-pressed={bigParty}
            onClick={() => setGuests(MAX_CIRCLE + 1)}
          >
            {MAX_CIRCLE + 1}+
          </button>
        </div>
        {bigParty && (
          <label className="res-big-party">
            <span className="muted">Number of guests (up to {MAX_GUESTS})</span>
            <input
              type="number"
              min={MAX_CIRCLE + 1}
              max={MAX_GUESTS}
              value={guests}
              onChange={(event) => setGuests(Number(event.target.value))}
            />
          </label>
        )}
        {errors.guests && <p role="alert">{errors.guests}</p>}
      </fieldset>

      <fieldset>
        <legend className="field-label">Date</legend>
        <div className="pill-row">
          {dates.map((value) => (
            <button
              key={value}
              type="button"
              className={`pill${date === value ? " active" : ""}`}
              aria-pressed={date === value}
              onClick={() => setDate(value)}
            >
              {formatDay(value)}
            </button>
          ))}
        </div>
        {errors.date && <p role="alert">{errors.date}</p>}
      </fieldset>

      <fieldset>
        <legend className="field-label">Time</legend>
        <div className="pill-row">
          {slots.map((slot) => (
            <button
              key={slot}
              type="button"
              className={`pill${time === slot ? " active" : ""}`}
              aria-pressed={time === slot}
              disabled={isPast(slot) && slot !== initialValues?.time}
              onClick={() => setTime(slot)}
            >
              {formatTime(slot)}
            </button>
          ))}
        </div>
        {errors.time && <p role="alert">{errors.time}</p>}
      </fieldset>

      <fieldset>
        <legend className="field-label">Occasion</legend>
        <div className="pill-row">
          {OCCASIONS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`pill${eventType === value ? " active" : ""}`}
              aria-pressed={eventType === value}
              onClick={() => setEventType(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="res-field">
        <span className="field-label">Name</span>
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </label>

      <label className="res-field">
        <span className="field-label">Allergies or special requests (optional)</span>
        <textarea
          value={requirements}
          onChange={(event) => setRequirements(event.target.value)}
          rows={3}
          placeholder="Decorations, cake, seating, dietary needs..."
        />
      </label>

      {errors.form && <p role="alert">{errors.form}</p>}

      <div className="res-actions">
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn-outline" onClick={onCancel}>
            Cancel edit
          </button>
        )}
        <span className="muted">
          {guests} {guests === 1 ? "guest" : "guests"} · {formatDay(date)}
          {time && ` · ${formatTime(time)}`}
        </span>
      </div>
    </form>
  );
}

export default ReservationForm;
