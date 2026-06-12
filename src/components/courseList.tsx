import type { Course } from "../App";

interface CourseListProps {
  courses: { [key: string]: Course };
  selectedTerm: string;
  selectedCourses: Set<string>;
  conflictingCourses: Set<string>;
  onToggleCourse: (id: string) => void;
  onEditCourse: (id: string) => void;
  isAdmin: boolean;
}

type CardProps = {
  number: string;
  title: string;
  description?: string;
  meets: string;
  isSelected: boolean;
  isConflicting: boolean;
  isAdmin: boolean;
  onToggle?: () => void;
  onEdit: () => void;
};

const Card = ({ number, title, description, meets, isSelected, isConflicting, isAdmin, onToggle, onEdit }: CardProps) => {
  const containerClass = [
    "w-64 flex-shrink-0 rounded-lg shadow-sm p-6 flex flex-col justify-between transition-colors",
    isSelected
      ? "bg-blue-600 border border-blue-700 text-white cursor-pointer"
      : isConflicting
        ? "bg-white border border-gray-200 text-gray-900 opacity-40 cursor-not-allowed"
        : "bg-white border border-gray-200 text-gray-900 hover:border-blue-300 cursor-pointer",
  ].join(" ");

  return (
    <article onClick={onToggle} className={containerClass}>
      <div>
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-2xl font-semibold">CS {number}</h3>
          {isSelected    && <span className="text-xl font-bold">✓</span>}
          {isConflicting && <span className="text-lg font-bold text-gray-400">✕</span>}
        </div>
        <p className={`mb-4 ${isSelected ? "text-blue-100" : "text-gray-700"}`}>
          {title}
        </p>
        {description && (
          <p className={`mb-4 ${isSelected ? "text-blue-200" : "text-gray-600"}`}>
            {description}
          </p>
        )}
      </div>
      <div>
        <hr className={`my-4 ${isSelected ? "border-blue-500" : "border-gray-200"}`} />
        {/* Footer row: meeting time on the left, Edit button on the right */}
        <div className="flex justify-between items-center">
          <div className={`text-sm ${isSelected ? "text-blue-100" : "text-gray-800"}`}>
            {meets}
          </div>
          {/* Edit button is only shown to authenticated users */}
          {isAdmin && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onEdit(); }}
              className={`text-xs font-medium underline transition-colors ${
                isSelected ? "text-blue-200 hover:text-white" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Edit
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

const CourseList = ({
  courses,
  selectedTerm,
  selectedCourses,
  conflictingCourses,
  onToggleCourse,
  onEditCourse,
  isAdmin,
}: CourseListProps) => {
  const filtered = Object.entries(courses).filter(
    ([, course]) => course.term === selectedTerm
  );

  return (
    <section className="py-6">
      <div className="flex flex-wrap gap-6 justify-start items-stretch">
        {filtered.map(([id, course]) => {
          const isSelected = selectedCourses.has(id);
          const isConflicting = conflictingCourses.has(id);
          return (
            <Card
              key={id}
              number={course.number}
              title={course.title}
              description={course.description}
              meets={course.meets}
              isSelected={isSelected}
              isConflicting={isConflicting}
              isAdmin={isAdmin}
              onToggle={isConflicting ? undefined : () => onToggleCourse(id)}
              onEdit={() => onEditCourse(id)}
            />
          );
        })}
      </div>
    </section>
  );
};

export default CourseList;
