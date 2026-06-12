import { useState, useEffect } from "react";
import { ref, get, update } from "firebase/database";
import { onAuthStateChanged, type User } from "firebase/auth";
import { db, auth } from "./firebase";
import Banner from "./components/banner";
import TermPage from "./components/termPage";

type Schedule = {
  title: string;
  courses: { [key: string]: Course };
};

export type Course = {
  term: string;
  number: string;
  title: string;
  meets: string;
  description?: string;
};

const App = () => {
  const [schedule,    setSchedule]    = useState<Schedule | null>(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  // Starts false — set to true only after the database confirms this uid is in /admins
  const [isAdmin,     setIsAdmin]     = useState(false);

  // Subscribe to Firebase auth state. onAuthStateChanged fires immediately with the
  // current session (restoring sign-in across page reloads) and again on every change.
  // Returning the unsubscribe function cleans up the listener when App unmounts.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return unsubscribe;
  }, []);

  // Re-run whenever the signed-in user changes.
  // If no user: clear admin flag immediately.
  // If a user: read /admins/<uid> from the database — true means they are an admin.
  useEffect(() => {
    if (!currentUser) {
      setIsAdmin(false);
      return;
    }
    get(ref(db, `/admins/${currentUser.uid}`)).then((snapshot) => {
      setIsAdmin(snapshot.val() === true);
    });
  }, [currentUser]);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const snapshot = await get(ref(db, "/"));
        if (!snapshot.exists()) throw new Error("No data at database root");
        setSchedule(snapshot.val());
      } catch {
        setError("Failed to load courses. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  const updateCourse = async (id: string, data: Partial<Course>) => {
    await update(ref(db, `/courses/${id}`), data);
    setSchedule((prev) =>
      prev
        ? { ...prev, courses: { ...prev.courses, [id]: { ...prev.courses[id], ...data } } }
        : prev
    );
  };

  if (loading)   return <p className="p-8 text-gray-500">Loading courses...</p>;
  if (error)     return <p className="p-8 text-red-500">{error}</p>;
  if (!schedule) return null;

  return (
    <div className="p-8">
      <Banner title={schedule.title} user={currentUser} />
      <TermPage
        courses={schedule.courses}
        onUpdateCourse={updateCourse}
        isAdmin={isAdmin}
      />
    </div>
  );
};

export default App;
