export const SCHOOL_CLASS_OPTIONS = [
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11 (+1)",
  "Class 12 (+2)",
];

export const COLLEGE_SEMESTER_OPTIONS = [
  "Semester 1 (S1)",
  "Semester 2 (S2)",
  "Semester 3 (S3)",
  "Semester 4 (S4)",
  "Semester 5 (S5)",
  "Semester 6 (S6)",
  "Semester 7 (S7)",
  "Semester 8 (S8)",
  "PG Semester 1",
  "PG Semester 2",
  "PG Semester 3",
  "PG Semester 4",
];

/**
 * Determine whether a selected event is strictly for School, strictly for College,
 * or open to both School & College students.
 */
export function getEventAudienceMode(event) {
  if (!event) return "BOTH";
  const day = Number(event.day);
  if (day === 1) return "SCHOOL";
  if (day === 2) return "COLLEGE";

  const group = String(event.program_group || "").toLowerCase();
  const audience = String(event.audience || "").toLowerCase();
  const eligibility = String(event.eligibility || "").toLowerCase();

  if (group === "inter_school" || audience.trim() === "school") {
    return "SCHOOL";
  }
  if (
    group === "inter_collegiate" ||
    (/college|undergraduate|postgraduate/.test(`${audience} ${eligibility}`) &&
      !/school/.test(audience))
  ) {
    return "COLLEGE";
  }
  return "BOTH";
}

export function isParticipantEligibleForEvent(participant, event) {
  if (!event) return false;
  const mode = getEventAudienceMode(event);
  const category = String(participant?.category || "").toUpperCase();
  if (!category || mode === "BOTH") return true;
  return category === mode;
}

export function isDayOneFreeEvent(event) {
  return Boolean(event && Number(event.day) === 1);
}
