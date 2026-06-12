import type { Course } from "../App";

// ---- Parsing ----

// Parses a days string like "MWF" or "TuTh" into an array of day tokens.
// Two-letter abbreviations (Tu, Th, Sa, Su) are matched greedily before single letters,
// so "TuTh" correctly produces ["Tu","Th"] instead of ["T","u","T","h"].
const parseDays = (daysStr: string): string[] => {
  const days: string[] = [];
  let i = 0;
  while (i < daysStr.length) {
    const two = daysStr.slice(i, i + 2);
    if (two === "Tu" || two === "Th" || two === "Sa" || two === "Su") {
      days.push(two);
      i += 2;
    } else {
      days.push(daysStr[i]);
      i += 1;
    }
  }
  return days;
};

// Converts a time string like "14:30" to minutes since midnight (870).
// Using minutes as integers makes range comparisons simple and exact.
const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

type ParsedMeeting = {
  days: string[];
  start: number; // minutes since midnight
  end: number;   // minutes since midnight
};

// Parses a full meeting string like "MWF 9:00-9:50" into structured data.
// Returns null for empty strings — courses with no meeting time never conflict.
const parseMeeting = (meets: string): ParsedMeeting | null => {
  if (!meets.trim()) return null;
  const [daysStr, timeStr] = meets.split(" ");
  if (!daysStr || !timeStr) return null;
  const [startStr, endStr] = timeStr.split("-");
  return {
    days: parseDays(daysStr),
    start: timeToMinutes(startStr),
    end: timeToMinutes(endStr),
  };
};

// ---- Conflict detection ----

// Returns true if two day arrays share at least one day token.
const daysOverlap = (a: string[], b: string[]): boolean =>
  a.some((day) => b.includes(day));

// Returns true if two half-open time intervals [startA, endA) and [startB, endB) overlap.
// Touching endpoints (e.g. one ends at 9:50, the next starts at 9:50) do NOT conflict.
const timesOverlap = (
  startA: number, endA: number,
  startB: number, endB: number
): boolean => startA < endB && startB < endA;

// Returns true if two courses have a scheduling conflict:
//   1. Same term (different terms never overlap on the calendar)
//   2. At least one day in common
//   3. Time spans overlap
const coursesConflict = (a: Course, b: Course): boolean => {
  if (a.term !== b.term) return false;
  const ma = parseMeeting(a.meets);
  const mb = parseMeeting(b.meets);
  if (!ma || !mb) return false;
  return daysOverlap(ma.days, mb.days) && timesOverlap(ma.start, ma.end, mb.start, mb.end);
};

// ---- Public API ----

// Returns the set of course IDs that cannot be selected because they conflict
// with at least one already-selected course. Selected courses are never included
// in the returned set, so they remain clickable for unselection.
export const getConflictingCourses = (
  courses: { [key: string]: Course },
  selectedIds: Set<string>
): Set<string> => {
  const selectedEntries = Object.entries(courses).filter(([id]) => selectedIds.has(id));
  const conflicting = new Set<string>();

  for (const [id, course] of Object.entries(courses)) {
    if (selectedIds.has(id)) continue; // selected courses are never conflicting
    for (const [, selectedCourse] of selectedEntries) {
      if (coursesConflict(course, selectedCourse)) {
        conflicting.add(id);
        break; // one conflict is enough — no need to check the rest
      }
    }
  }

  return conflicting;
};
