import { Link } from "react-router";

type Props = {
  token: string | null;
  setToken: (token: string | null) => void;
};

function NavBar({ token, setToken }: Props) {
  function handleLogout() {
  localStorage.removeItem("token");
  setToken(null);
}
  return (
    <div className="flex justify-evenly items-center mt-2 py-2">
      <Link
        className="text-sm sm:text-base text-green-700 font-semibold"
        to="/"
      >
        Realworld Blog
      </Link>

      {token ? (
        <div className="flex gap-3 sm:gap-5 items-center text-xs text-black">
          <Link to="/">Home</Link>
          <Link to="/editor">New article</Link>
          <Link to="/settings">Settings</Link>
          <button onClick={handleLogout}>Logout</button>
        </div>
      ) : (
        <div className="flex gap-3 sm:gap-5 items-center text-xs text-black">
          <Link to="/">Home</Link>
          <Link to="/sign-in">Sign in</Link>
          <Link to="/sign-up">Sign up</Link>
        </div>
      )}
    </div>
  );
}

export default NavBar;
