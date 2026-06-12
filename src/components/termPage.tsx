import { useState } from "react";
import type { Course } from "../App";
import CourseList from "./courseList";
import { getConflictingCourses } from "../utils/conflicts";
import { validateCourse } from "../utils/validators";

type Term = "Fall" | "Winter" | "Spring";

const TERMS: Term[] = ["Fall", "Winter", "Spring"];

// ---- TermSelector ----

type TermSelectorProps = {
  selectedTerm: Term;
  onTermChange: (term: Term) => void;
};

const TermSelector = ({ selectedTerm, onTermChange }: TermSelectorProps) => {
  return (
    // mb-8 removed from here — the parent row in TermPage controls spacing now
    <div className="flex gap-3">
      {TERMS.map((term) => (
        <button
          key={term}
          onClick={() => onTermChange(term)}
          className={`px-6 py-2 rounded-full font-medium transition-colors ${
            selectedTerm === term
              ? "bg-blue-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          {term}
        </button>
      ))}
    </div>
  );
};

// ---- CoursePlanModal ----

type CoursePlanModalProps = {
  courses: { [key: string]: Course };
  selectedCourses: Set<string>;
  onClose: () => void;
};

const CoursePlanModal = ({ courses, selectedCourses, onClose }: CoursePlanModalProps) => {
  // Filter the full courses object down to only the ones the user has selected
  const selected = Object.entries(courses).filter(([id]) => selectedCourses.has(id));

  return (
    // Backdrop: fixed covers the whole viewport, semi-transparent black.
    // onClick={onClose} means clicking anywhere on the backdrop closes the modal.
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      {/* Modal panel: e.stopPropagation() stops the click from bubbling up to the
          backdrop, so clicking anywhere inside the panel does NOT close the modal. */}
      <div
        className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header row: title on the left, × close button on the right */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold">Course Plan</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-2xl leading-none transition-colors"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        {/* Body: empty state or list of selected courses */}
        {selected.length === 0 ? (
          <div className="text-gray-500">
            <p className="mb-2 font-medium">No courses selected yet.</p>
            <p className="text-sm">
              Click any course card to add it to your plan. Click it again to remove it.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {selected.map(([id, course]) => (
              <li key={id} className="py-3">
                <div className="font-semibold text-gray-900">
                  CS {course.number} — {course.title}
                </div>
                <div className="text-sm text-gray-500 mt-0.5">{course.meets}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

// ---- EditCourseModal ----

type EditCourseModalProps = {
  id: string;
  course: Course;
  onSave: (id: string, data: Partial<Course>) => Promise<void>;
  onClose: () => void;
};

const EditCourseModal = ({ id, course, onSave, onClose }: EditCourseModalProps) => {
  const [title,  setTitle]  = useState(course.title);
  const [term,   setTerm]   = useState(course.term);
  const [number, setNumber] = useState(course.number);
  const [meets,  setMeets]  = useState(course.meets);
  const [saving,    setSaving]    = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const errors = validateCourse({ title, term, number, meets });

  // True when at least one field differs from the original course data
  const hasChanges =
    title  !== course.title  ||
    term   !== course.term   ||
    number !== course.number ||
    meets  !== course.meets;

  // Submit is only allowed when there are no validation errors, something changed,
  // and a save is not already in flight
  const canSubmit = Object.keys(errors).length === 0 && hasChanges && !saving;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(id, { title, term, number, meets });
      onClose(); // close only on success
    } catch {
      setSaveError("Save failed. Please try again.");
      setSaving(false); // re-enable the button so the user can retry
    }
  };

  const inputClass = (hasError: boolean) =>
    `border rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 ${
      hasError
        ? "border-red-400 focus:ring-red-300"
        : "border-gray-300 focus:ring-blue-500"
    }`;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-5">Edit Course</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* Title */}
          <div className="flex flex-col gap-1">
            <label htmlFor="edit-title" className="text-sm font-medium text-gray-700">Title</label>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass(!!errors.title)}
            />
            {errors.title && <p className="text-red-500 text-xs">{errors.title}</p>}
          </div>

          {/* Term */}
          <div className="flex flex-col gap-1">
            <label htmlFor="edit-term" className="text-sm font-medium text-gray-700">Term</label>
            <select
              id="edit-term"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className={inputClass(!!errors.term)}
            >
              {["Fall", "Winter", "Spring", "Summer"].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {errors.term && <p className="text-red-500 text-xs">{errors.term}</p>}
          </div>

          {/* Course Number */}
          <div className="flex flex-col gap-1">
            <label htmlFor="edit-number" className="text-sm font-medium text-gray-700">Course Number</label>
            <input
              id="edit-number"
              type="text"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              className={inputClass(!!errors.number)}
            />
            {errors.number && <p className="text-red-500 text-xs">{errors.number}</p>}
          </div>

          {/* Meeting Times */}
          <div className="flex flex-col gap-1">
            <label htmlFor="edit-meets" className="text-sm font-medium text-gray-700">Meeting Times</label>
            <input
              id="edit-meets"
              type="text"
              value={meets}
              onChange={(e) => setMeets(e.target.value)}
              className={inputClass(!!errors.meets)}
            />
            {errors.meets && <p className="text-red-500 text-xs">{errors.meets}</p>}
          </div>

          {/* Firebase write error, shown only if the save attempt failed */}
          {saveError && <p className="text-red-500 text-sm">{saveError}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            {/* Disabled when there are errors, nothing has changed, or a save is in progress */}
            <button
              type="submit"
              disabled={!canSubmit}
              className={`px-5 py-2 rounded-lg font-medium transition-colors ${
                canSubmit
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ---- TermPage ----

type TermPageProps = {
  courses: { [key: string]: Course };
  onUpdateCourse: (id: string, data: Partial<Course>) => Promise<void>;
  isAdmin: boolean;
};

const TermPage = ({ courses, onUpdateCourse, isAdmin }: TermPageProps) => {
  const [selectedTerm, setSelectedTerm] = useState<Term>("Fall");
  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  // null when no edit form is open; populated with the course being edited otherwise
  const [editingCourse, setEditingCourse] = useState<{ id: string; course: Course } | null>(null);

  // Recomputed every render — any course that conflicts with a selected course.
  // This is synchronous (just loops over the courses object) so it's fine to run inline.
  // Selected courses themselves are excluded so they stay clickable for unselection.
  const conflictingCourses = getConflictingCourses(courses, selectedCourses);

  const toggleCourse = (id: string) => {
    setSelectedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div>
      {/* Header row: term buttons on the left, Course Plan button on the right */}
      <div className="flex justify-between items-center mb-8">
        <TermSelector
          selectedTerm={selectedTerm}
          onTermChange={setSelectedTerm}
        />
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2 bg-green-600 text-white rounded-full font-medium hover:bg-green-700 transition-colors"
        >
          {/* Show the count of selected courses so the user always knows their total */}
          Course Plan ({selectedCourses.size})
        </button>
      </div>

      <CourseList
        courses={courses}
        selectedTerm={selectedTerm}
        selectedCourses={selectedCourses}
        conflictingCourses={conflictingCourses}
        onToggleCourse={toggleCourse}
        onEditCourse={(id) => setEditingCourse({ id, course: courses[id] })}
        isAdmin={isAdmin}
      />

      {isModalOpen && (
        <CoursePlanModal
          courses={courses}
          selectedCourses={selectedCourses}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {/* Render the edit form when a card's Edit button has been clicked */}
      {editingCourse && (
        <EditCourseModal
          id={editingCourse.id}
          course={editingCourse.course}
          onSave={onUpdateCourse}
          onClose={() => setEditingCourse(null)}
        />
      )}
    </div>
  );
};

export default TermPage;
