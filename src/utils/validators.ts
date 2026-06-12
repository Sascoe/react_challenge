// The shape of data the edit form manages
export type CourseFormData = {
  title: string;
  term: string;
  number: string;
  meets: string;
};

// The shape of validation errors: each key maps to an error string, or is absent if valid
export type CourseErrors = Partial<Record<keyof CourseFormData, string>>;

// ---- Internal helpers ----

const VALID_TERMS = ["Fall", "Winter", "Spring", "Summer"];

// Converts "14:30" to 870 (minutes since midnight)
const toMinutes = (time: string): number => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

// Checks that a time string is a valid HH:MM value within 0:00–23:59
const isValidTime = (timeStr: string): boolean => {
  const match = timeStr.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return false;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
};

// Checks that a days string like "MWF" or "TuTh" consists entirely of valid day tokens.
// Two-letter tokens (Tu, Th, Sa, Su) are matched greedily before single-letter tokens (M, W, F).
const isValidDaysString = (daysStr: string): boolean => {
  if (!daysStr) return false;
  let i = 0;
  while (i < daysStr.length) {
    const two = daysStr.slice(i, i + 2);
    if (two === "Tu" || two === "Th" || two === "Sa" || two === "Su") {
      i += 2;
    } else if (daysStr[i] === "M" || daysStr[i] === "W" || daysStr[i] === "F") {
      i += 1;
    } else {
      return false; // unrecognized character
    }
  }
  return true;
};

// ---- Field validators ----
// Each returns an error string if invalid, or undefined if valid.

const validateTitle = (title: string): string | undefined => {
  if (title.trim().length < 2)
    return "Must be at least 2 characters, e.g., \"AI\"";
};

const validateTerm = (term: string): string | undefined => {
  if (!VALID_TERMS.includes(term))
    return "Must be Fall, Winter, Spring, or Summer";
};

const validateNumber = (number: string): string | undefined => {
  if (!/^\d+(-\d+)?$/.test(number.trim()))
    return "Must be a number or number-section, e.g., \"213\" or \"213-2\"";
};

// Empty string is valid (course has no scheduled time).
// Otherwise must be "DAYS HH:MM-HH:MM" with valid days and a positive timespan.
const validateMeets = (meets: string): string | undefined => {
  if (meets.trim() === "") return undefined;

  const spaceIdx = meets.indexOf(" ");
  if (spaceIdx === -1)
    return "Must contain days and start-end time, e.g., \"MWF 12:00-13:20\"";

  const daysStr = meets.slice(0, spaceIdx);
  const timeRange = meets.slice(spaceIdx + 1);

  if (!isValidDaysString(daysStr))
    return "Days must use valid tokens: M, Tu, W, Th, F, Sa, Su";

  const dashIdx = timeRange.indexOf("-");
  if (dashIdx === -1)
    return "Time must be start-end, e.g., \"12:00-13:20\"";

  const startStr = timeRange.slice(0, dashIdx);
  const endStr = timeRange.slice(dashIdx + 1);

  if (!isValidTime(startStr) || !isValidTime(endStr))
    return "Times must be valid HH:MM values, e.g., \"9:00-9:50\"";

  if (toMinutes(startStr) >= toMinutes(endStr))
    return "Start time must be before end time";
};

// ---- Public resolver ----

// Validates all fields and returns an object containing only the fields that failed.
// An empty return value means the form data is fully valid.
export const validateCourse = (data: CourseFormData): CourseErrors => {
  const errors: CourseErrors = {};
  const titleErr  = validateTitle(data.title);
  const termErr   = validateTerm(data.term);
  const numberErr = validateNumber(data.number);
  const meetsErr  = validateMeets(data.meets);
  if (titleErr)  errors.title  = titleErr;
  if (termErr)   errors.term   = termErr;
  if (numberErr) errors.number = numberErr;
  if (meetsErr)  errors.meets  = meetsErr;
  return errors;
};
