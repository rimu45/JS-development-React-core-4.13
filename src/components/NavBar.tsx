import { Link } from "react-router";
import { House, NotePencil, GearSix } from "@phosphor-icons/react";
import type { User } from "../types";

type Props = {
  token: string | null;
  setToken: (token: string | null) => void;
  user: User | null;
};

function NavBar({ token, user }: Props) {
  const iconStyles =
    "flex flex-col items-center justify-center gap-1 text-center text-green-700 hover:text-green-800 transition-colors";

  return (
    <div className="flex justify-between items-center px-4 sm:px-6 mt-2 py-3">
      <Link
        className="text-sm sm:text-base text-green-700 font-semibold"
        to="/"
      >
        Realworld Blog
      </Link>

      {token ? (
        <div className="flex gap-6 sm:gap-6 items-center">
          <Link to="/" className={iconStyles} title="Home" aria-label="Home">
            <House size={24} weight="duotone" />
            <span className="text-xs">Home</span>
          </Link>

          <Link
            to="/new-article"
            className={iconStyles}
            title="New Article"
            aria-label="New Article"
          >
            <NotePencil size={24} weight="duotone" />
            <span className="text-xs">New article</span>
          </Link>

          <Link
            to="/settings"
            className={iconStyles}
            title="Settings"
            aria-label="Settings"
          >
            <GearSix size={24} weight="duotone" />
            <span className="text-xs">Settings</span>
          </Link>

          {user && (
            <Link to="/profile" title="Profile" aria-label="Profile">
              <img
                src={user.image || "/default-avatar.svg"}
                alt="Profile"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/default-avatar.svg";
                }}
                className="h-6 w-6 flex flex-col items-center gap-1 text-green-700 hover:text-green-1200 transition-colors"
              />
              <span className="text-xs text-green-700 hover:text-green-1200 transition-colors">
                {user.username}
              </span>
            </Link>
          )}
        </div>
      ) : (
        <div className="flex gap-4 sm:gap-5 items-center text-xs sm:text-sm text-black">
          <Link to="/" className={iconStyles} title="Home">
            <House size={24} weight="duotone" />
          </Link>
          <Link to="/sign-in">Sign in</Link>
          <Link to="/sign-up">Sign up</Link>
        </div>
      )}
    </div>
  );
}

export default NavBar;
