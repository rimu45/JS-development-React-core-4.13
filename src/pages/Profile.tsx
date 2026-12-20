import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router";
import { getArticlesByAuthor, getArticlesByFavorited } from "../api";
import type { Article, User } from "../types";
import ConfirmationModal from "../components/ConfirmationModal";

function Profile() {
  const { user, setToken } = useOutletContext<{
    token: string | null;
    setToken: (token: string | null) => void;
    user: User | null;
  }>();

  const [articles, setArticles] = useState<Article[]>([]);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [articlesCount, setArticlesCount] = useState(0);
  const [showArticles, setShowArticles] = useState(false);

  const [favoritedArticles, setFavoritedArticles] = useState<Article[]>([]);
  const [favoritedCount, setFavoritedCount] = useState(0);
  const [showFavorited, setShowFavorited] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProfileArticles() {
      if (!user) return;

      try {
        setIsLoading(true);
        setError(null);

        const [publishedResult, favoritedResult] = await Promise.all([
          getArticlesByAuthor(user.username),
          getArticlesByFavorited(user.username),
        ]);

        setArticles(publishedResult.articles);
        setArticlesCount(publishedResult.articlesCount);

        setFavoritedArticles(favoritedResult.articles);
        setFavoritedCount(favoritedResult.articlesCount);
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Failed to load profile articles",
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchProfileArticles();
  }, [user]);

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  if (!user) {
    return (
      <p className="text-center mt-12 text-gray-500">Loading profile...</p>
    );
  }

  return (
    <div className="max-w-xl mx-auto mt-12 px-5">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-8 text-center">
        <img
          src={user.image || "/default-avatar.svg"}
          alt="Profile"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/default-avatar.svg";
          }}
          className="w-28 h-28 rounded-full object-cover mx-auto border border-gray-200"
        />

        <h1 className="text-2xl font-semibold text-gray-800 mt-4">
          {user.username}
        </h1>

        <p className="text-sm text-gray-500 mt-2">{user.email}</p>

        {user.bio && (
          <p className="text-gray-600 text-sm mt-4 leading-relaxed">
            {user.bio}
          </p>
        )}

        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

        <div className="border-t border-gray-200 mt-6 pt-5">
          <p className="text-3xl font-bold text-green-600">
            {isLoading ? "..." : articlesCount}
          </p>

          <p className="text-sm text-gray-500 mt-1">Articles published</p>

          <button
            onClick={() => setShowArticles((prev) => !prev)}
            className="mt-4 rounded-md border border-green-600 text-green-700 px-5 py-2 text-sm font-medium hover:bg-green-600 hover:text-white transition"
          >
            {showArticles ? "Hide My Articles" : "See My Articles"}
          </button>
        </div>

        {showArticles && (
          <div className="mt-6 border-t border-gray-200 pt-5 text-left">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              My Published Articles
            </h2>

            {isLoading && <p>Loading articles...</p>}

            {!isLoading && !error && articles.length === 0 && (
              <p className="text-gray-500">
                You haven't published any articles yet.
              </p>
            )}

            {!isLoading &&
              articles.map((article) => (
                <Link
                  key={article.slug}
                  to={`/articles/${article.slug}`}
                  className="block border-b border-gray-100 py-3 text-gray-700 hover:text-green-600"
                >
                  {article.title}
                </Link>
              ))}
          </div>
        )}

        <div className="border-t border-gray-200 mt-6 pt-5">
          <p className="text-3xl font-bold text-pink-600">
            {isLoading ? "..." : favoritedCount}
          </p>

          <p className="text-sm text-gray-500 mt-1">Articles favorited</p>

          <button
            onClick={() => setShowFavorited((prev) => !prev)}
            className="mt-4 rounded-md border border-pink-500 text-pink-600 px-5 py-2 text-sm font-medium hover:bg-pink-500 hover:text-white transition"
          >
            {showFavorited
              ? "Hide Favorited Articles"
              : "See Favorited Articles"}
          </button>
        </div>

        {showFavorited && (
          <div className="mt-6 border-t border-gray-200 pt-5 text-left">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              My Favorited Articles
            </h2>

            {isLoading && <p>Loading articles...</p>}

            {!isLoading && !error && favoritedArticles.length === 0 && (
              <p className="text-gray-500">
                You haven't favorited any articles yet.
              </p>
            )}

            {!isLoading &&
              favoritedArticles.map((article) => (
                <Link
                  key={article.slug}
                  to={`/articles/${article.slug}`}
                  className="block border-b border-gray-100 py-3 text-gray-700 hover:text-pink-600"
                >
                  {article.title}
                </Link>
              ))}
          </div>
        )}

        <div className="border-t border-gray-200 mt-6 pt-5">
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full rounded-md bg-red-500 text-white py-2 text-sm font-medium hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </div>
      {showLogoutModal && (
        <ConfirmationModal
          title="Logout"
          message="Are you sure you want to log out?"
          confirmText="Logout"
          onConfirm={handleLogout}
          onCancel={() => setShowLogoutModal(false)}
        />
      )}
    </div>
  );
}

export default Profile;
