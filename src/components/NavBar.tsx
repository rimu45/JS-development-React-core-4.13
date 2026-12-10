import { Link } from "react-router";

function NavBar() {
  return (
    <div className="flex justify-between items-center mt-2 py-2">
      <Link className="text-center w-80 text-green-700 font-semibold" to="/">
        Realworld Blog
      </Link>
      <div className="flex gap-5 items-center text-[12px] text-black w-80 pl-25">
        <Link to="/">Home</Link>
        <Link to="/login">Sign in</Link>
        <Link to="/register">Sign up</Link>
      </div>
    </div>
  );
}
export default NavBar;
