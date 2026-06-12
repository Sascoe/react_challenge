import { signInWithPopup, signOut, GoogleAuthProvider, type User } from "firebase/auth";
import { auth } from "../firebase";

// GoogleAuthProvider is created once at module level, not inside the component,
// so the same object is reused on every render and every sign-in attempt.
const googleProvider = new GoogleAuthProvider();

interface BannerProps {
  title: string;
  // null when signed out, User object when signed in
  user: User | null;
}

const Banner = ({ title, user }: BannerProps) => {
  // signInWithPopup opens a Google sign-in popup window.
  // We ignore the result — onAuthStateChanged in App.tsx will fire and update the user state.
  const handleSignIn  = () => signInWithPopup(auth, googleProvider);
  // signOut clears the Firebase session; onAuthStateChanged fires with null.
  const handleSignOut = () => signOut(auth);

  return (
    <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
      <h1 className="text-3xl font-bold">{title}</h1>

      <div className="flex items-center gap-3">
        {user && (
          <span className="text-sm text-gray-600">
            Signed in as <strong>{user.displayName}</strong>
          </span>
        )}
        <button
          onClick={user ? handleSignOut : handleSignIn}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            user
              ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {user ? "Sign Out" : "Sign In"}
        </button>
      </div>
    </div>
  );
};

export default Banner;
