import { lazy, Suspense, useState, useEffect } from "react";
import {
  createBrowserRouter,
  useLocation,
  Outlet,
  RouterProvider,
  Navigate,
  useOutletContext,
} from "react-router";
import EditArticle from "./pages/EditArticle";
import { getCurrentUser } from "./api";
import type { User } from "./types";
import Settings from "./pages/Settings";
import BackButton from "./components/BackButton";

const Articles = lazy(() => import("./components/Articles"));
const ArticleDetails = lazy(() => import("./components/ArticleDetails"));
const NavBar = lazy(() => import("./components/NavBar"));
const Register = lazy(() => import("./pages/Register"));
const SignIn = lazy(() => import("./pages/Login"));
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute"));
const NewArticle = lazy(() => import("./pages/NewArticle"));
const Profile = lazy(() => import("./pages/Profile"));
function Layout() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("token"),
  );
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  function updateToken(newToken: string | null) {
    setToken(newToken);

    if (!newToken) {
      setUser(null);
    }
  }
  useEffect(() => {
    if (!token) {
      return;
    }

    async function fetchUser(currentToken: string) {
      try {
        const result = await getCurrentUser(currentToken);
        setUser(result.user);
      } catch {
        localStorage.removeItem("token");
        updateToken(null);
        setUser(null);
      }
    }

    fetchUser(token);
  }, [token]);
  return (
    <div className="max-w-4xl w-full mx-auto">
      <NavBar token={token} setToken={updateToken} user={user} />
      {location.pathname !== "/" && <BackButton />}
      <div className="bg-[#5CB85C] text-center text-white mt-2 py-9">
        <h1 className="inline-block text-4xl border-b-2 text-white  decoration-2 font-bold mb-0 leading-none">
          Realworld Blog
        </h1>
        <p className="leading-none mt-1 text-sm">
          A place to share your knowledge.
        </p>
      </div>
      <Outlet context={{ token, setToken: updateToken, user, setUser }} />
    </div>
  );
}
function GuestRoute() {
  const context = useOutletContext<{
    token: string | null;
    setToken: (token: string | null) => void;
    user: User | null;
    setUser: (user: User | null) => void;
  }>();

  return context.token ? (
    <Navigate to="/articles" replace />
  ) : (
    <Outlet context={context} />
  );
}
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Articles />,
      },
      {
        path: "articles",
        element: <Articles />,
      },
      {
        path: "articles/:slug",
        element: <ArticleDetails />,
      },
      {
        element: <GuestRoute />,
        children: [
          {
            path: "sign-up",
            element: <Register />,
          },
          {
            path: "sign-in",
            element: <SignIn />,
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "new-article",
            element: <NewArticle />,
          },
          {
            path: "articles/:slug/edit",
            element: <EditArticle />,
          },
          {
            path: "settings",
            element: <Settings />,
          },
          {
            path: "profile",
            element: <Profile />,
          },
        ],
      },
    ],
  },
]);
function App() {
  return (
    <div>
      <Suspense fallback={<h2>Loading component...</h2>}>
        <RouterProvider router={router} />
      </Suspense>
    </div>
  );
}
export default App;
