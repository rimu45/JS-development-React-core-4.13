import { useEffect, useState } from "react";
import { Link, useParams, useNavigate, useOutletContext } from "react-router";
import Markdown from "react-markdown";
import type { Article, User } from "../types.ts";
import {
  getArticle,
  deleteArticle,
  favoriteArticle,
  unfavoriteArticle,
} from "../api";
import ConfirmationModal from "../components/ConfirmationModal";

function ArticleDetails() {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
  const { token, user } = useOutletContext<{
    token: string | null;
    setToken: (token: string | null) => void;
    user: User | null;
    setUser: (user: User | null) => void;
  }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<Article>();
  const { slug } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchArticle() {
      try {
        setIsLoading(true);
        setError(null);
        if (!slug) {
          throw new Error("Article slug is missing");
        }
        const data = await getArticle(slug, token, {
          signal: controller.signal,
        });

        setArticle(data.article);
      } catch (e) {
        if (controller.signal.aborted) {
          return;
        }
        if (e instanceof Error) {
          setError(e.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }
    fetchArticle();
    return () => controller.abort();
  }, [slug, token]);

  async function handleFavorite() {
    if (!token || !article || isFavoriteLoading) return;

    try {
      setIsFavoriteLoading(true);

      const result = article.favorited
        ? await unfavoriteArticle(article.slug, token)
        : await favoriteArticle(article.slug, token);

      setArticle(result.article);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setIsFavoriteLoading(false);
    }
  }
  async function handleDelete() {
    if (!token || !slug) return;

    try {
      setIsDeleting(true);
      setError(null);

      await deleteArticle(slug, token);
      navigate("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  }

  if (isLoading) {
    return <p>Loading...</p>;
  }
  if (error) {
    return <p>Something went wrong: {error}</p>;
  }
  if (!article) {
    return <p>Article not found!</p>;
  }
  const buttonStyles =
    "inline-block rounded-md border border-green-600 px-4 py-2 text-sm mt-5 mr-3 font-medium text-green-700 transition hover:bg-green-600 hover:text-white";
  const isAuthor = user?.username === article.author.username;
  return (
    <div className="px-5 py-5">
      <h2 className="text-xl font-bold text-gray-800 mb-3">{article.title}</h2>
      <div className="flex items-center gap-3 mb-6">
        <img
          src={article.author.image || "/default-avatar.svg"}
          alt="Author"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/default-avatar.svg";
          }}
          className="w-12 h-12 rounded-full object-cover border border-gray-200"
        />

        <div>
          <p className="text-green-600 font-semibold">
            {article.author.username}
          </p>

          <p className="text-gray-400 text-xs">
            {new Date(article.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
      <p>{article.description}</p>
      <Markdown>{article.body}</Markdown>
      {token && (
        <button
          onClick={handleFavorite}
          disabled={isFavoriteLoading}
          className={`mt-5 rounded-md border px-4 py-2 text-sm font-medium transition ${
            article.favorited
              ? "border-pink-500 bg-pink-500 text-white"
              : "border-green-600 text-green-700 hover:bg-green-600 hover:text-white"
          }`}
        >
          {isFavoriteLoading
            ? "Loading..."
            : article.favorited
              ? `♥ Favorited (${article.favoritesCount})`
              : `♡ Favorite (${article.favoritesCount})`}
        </button>
      )}
      {article.tagList?.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-6">
          {article.tagList.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-gray-300 px-3 py-1 text-xs text-gray-500"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      {token && isAuthor && (
        <button
          onClick={() => setShowDeleteModal(true)}
          className={buttonStyles}
        >
          Delete article
        </button>
      )}
      {token && isAuthor && (
        <Link className={buttonStyles} to={`/articles/${slug}/edit`}>
          Edit article
        </Link>
      )}
      {showDeleteModal && (
        <ConfirmationModal
          title="Delete Article"
          message="Are you sure you want to delete this article? This action cannot be undone."
          confirmText="Delete"
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
          isLoading={isDeleting}
        />
      )}
    </div>
  );
}
export default ArticleDetails;
