import { Navigate, Outlet, useOutletContext } from "react-router";
type TokenType = {
  token: string | null;
};

function ProtectedRoute() {
  const { token } = useOutletContext<TokenType>();
  if (!token) {
    return <Navigate to="/sign-in" replace/>;
  }
  return <Outlet />;
}

export default ProtectedRoute;
