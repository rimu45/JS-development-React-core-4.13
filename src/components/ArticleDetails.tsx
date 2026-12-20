import { useEffect, useState } from "react";
import { Link, useParams, useNavigate, useOutletContext } from "react-router";
import Markdown from "react-markdown";
import type { Article } from "../types.ts";
import { getArticle, deleteArticle } from "../api";
import ConfirmationModal from "../components/ConfirmationModal";

function ArticleDetails() {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { token } = useOutletContext<{
    token: string | null;
    setToken: (token: string | null) => void;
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
        const data = await getArticle(slug);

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
  }, [slug]);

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
      {token && (
        <button
          onClick={() => setShowDeleteModal(true)}
          className={buttonStyles}
        >
          Delete article
        </button>
      )}
      {token && (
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
