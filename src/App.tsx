import { lazy, Suspense } from "react";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router";

const Articles = lazy(() => import("./components/Articles"));
const ArticleDetails = lazy(() => import("./components/ArticleDetails"));
const NavBar = lazy(() => import("./components/NavBar"));

function Layout() {
  return (
    <div className="max-w-4xl w-full mx-auto">
      <NavBar />
      <div className="bg-[#5CB85C] text-center text-white mt-2 py-9">
        <h1 className="inline-block text-4xl border-b-2 text-white  decoration-2 font-bold mb-0 leading-none">
          Realworld Blog
        </h1>
        <p className="leading-none mt-1 text-sm">
          A place to share your knowledge.
        </p>
      </div>
      <Outlet />
    </div>
  );
}
function App() {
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
      ],
    },
  ]);
  return (
    <div>
      <Suspense fallback={<h2>Loading component...</h2>}>
        <RouterProvider router={router} />
      </Suspense>
    </div>
  );
}
export default App;
