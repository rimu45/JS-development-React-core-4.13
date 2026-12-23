import { lazy, Suspense, useEffect, useState } from "react";
import type { Article } from "../types.ts";
import { Link, useNavigate, useOutletContext } from "react-router";
import { favoriteArticle, unfavoriteArticle, getArticles } from "../api";

const PopularTags = lazy(() => import("./PopularTags"));
function Articles() {
  const { token } = useOutletContext<{ token: string | null }>();
  const navigate = useNavigate();

  const [favoriteLoadingSlug, setFavoriteLoadingSlug] = useState<string | null>(
    null,
  );
  const [list, setList] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [articlesCount, setArticleCount] = useState(0);
  const limit = 3;

  const offset = (currentPage - 1) * limit;
  const totalPage = Math.ceil(articlesCount / limit);
  const startPage = Math.max(1, Math.min(currentPage - 3, totalPage - 6));

  const numbers = Array.from(
    { length: Math.min(7, totalPage) },
    (_, index) => startPage + index,
  );
  async function handleFavorite(article: Article) {
    if (!token) {
      navigate("/sign-in");
      return;
    }

    try {
      setFavoriteLoadingSlug(article.slug);

      const result = article.favorited
        ? await unfavoriteArticle(article.slug, token)
        : await favoriteArticle(article.slug, token);

      setList((previousList) =>
        previousList.map((item) =>
          item.slug === article.slug ? result.article : item,
        ),
      );
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      }
    } finally {
      setFavoriteLoadingSlug(null);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    async function getData() {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getArticles(limit, offset, token, {
          signal: controller.signal,
        });

        setList(data.articles);
        setArticleCount(data.articlesCount);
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
    getData();
    return () => controller.abort();
  }, [currentPage, offset, token]);

  if (error) {
    return <p>Something went wrong: {error}</p>;
  }

  return (
    <div className="px-4 sm:px-6 md:px-8 py-6">
      <Suspense fallback={<h2>Loading tags...</h2>}>
        <PopularTags />
      </Suspense>

      {isLoading && <p>Loading articles...</p>}
      {list.map((article) => (
        <div
          key={article.slug}
          className="p-4 border border-gray-300 rounded-md p-3 mb-2"
        >
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <img
                src={article.author.image || "/default-avatar.svg"}
                alt=""
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/default-avatar.svg";
                }}
                className="w-6 h-6 rounded-full object-cover"
              />

              <div>
                <p className="text-green-600 text-xs font-semibold">
                  {article.author.username}
                </p>

                <p className="text-gray-400 text-[10px]">
                  {new Date(article.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <button
              onClick={() => handleFavorite(article)}
              disabled={favoriteLoadingSlug === article.slug}
              className={`border rounded px-2 py-1 text-xs transition ${
                article.favorited
                  ? "bg-green-600 text-white border-green-600"
                  : "border-green-500 text-green-600 hover:bg-green-50"
              } disabled:opacity-50`}
            >
              ♥ {article.favoritesCount}
            </button>
          </div>

          <Link
            to={`/articles/${article.slug}`}
            className="block text-2xl font-semibold mt-2 text-gray-800"
          >
            {article.title}
          </Link>

          <p className="text-gray-400 text-sm mt-1">{article.description}</p>
          {article.tagList?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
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
        </div>
      ))}
      <div className="flex justify-center items-center gap-1 my-4">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(currentPage - 1)}
          className="border border-gray-300 px-2 sm:px-3 py-1 text-xs sm:text-sm rounded whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        {numbers.map((number) => {
          return (
            <button
              key={number}
              onClick={() => setCurrentPage(number)}
              className={`border px-2 sm:px-3 py-1 text-xs sm:text-sm rounded ${
                currentPage === number
                  ? "bg-green-600 text-white border-green-600"
                  : "bg-white text-gray-600 border-gray-300"
              }`}
            >
              {number}
            </button>
          );
        })}
        <button
          disabled={currentPage === totalPage}
          onClick={() => setCurrentPage(currentPage + 1)}
          className="border border-gray-300 px-2 sm:px-3 py-1 text-xs sm:text-sm rounded whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
}
export default Articles;
