import { Navigate, Outlet, useOutletContext } from "react-router";
type ContextType = {
  token: string | null;
  setToken: (token: string | null) => void;
};

function ProtectedRoute() {
  const context = useOutletContext<ContextType>();

  if (!context.token) {
    return <Navigate to="/sign-in" replace />;
  }

  return <Outlet context={context} />;
}

export default ProtectedRoute;
