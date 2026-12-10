import { lazy, useEffect, useState } from "react";
import { Link } from "react-router";

type Article = {
  slug: string;
  title: string;
  description: string;
  author: {
    username: string;
  };
  favoritesCount: number;
  favorited: boolean;
  createdAt: string;
  tagList: string[];
};
const PopularTags = lazy(() => import("./PopularTags"));
function Articles() {
  const [list, setList] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [articlesCount, setArticleCount] = useState(0);
  const limit = 5;

  const offset = (currentPage - 1) * limit;
  const totalPage = Math.ceil(articlesCount / limit);
  const startPage = Math.max(1, Math.min(currentPage - 3, totalPage - 6));

  const numbers = Array.from(
    { length: Math.min(7, totalPage) },
    (_, index) => startPage + index,
  );

  useEffect(() => {
    async function getData() {
      try {
        setIsLoading(true);
        setError(null);
        const link = `https://realworld.habsida.net/api/articles?limit=${limit}&offset=${offset}`;
        const response = await fetch(link);

        if (!response.ok) {
          throw new Error("Failed to fetch articles");
        }

        const data = await response.json();

        console.log("First article:", data.articles[0]);
        console.log("Article tags:", data.articles[0].tagList);

        setList(data.articles);
        setArticleCount(data.articlesCount);
      } catch (e) {
        if (e instanceof Error) {
          setError(e.message);
        }
      } finally {
        setIsLoading(false);
      }
    }
    getData();
  }, [currentPage, offset]);

  if (isLoading) {
    return <p>Loading...</p>;
  }
  if (error) {
    return <p>Something went wrong: {error}</p>;
  }

  return (
    <div>
      <PopularTags />
      {list.map((article) => (
        <div
          key={article.slug}
          className="p-4 border border-gray-300 rounded-md p-3 mb-2"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-green-600 text-xs font-semibold">
                {article.author.username}
              </p>

              <p className="text-gray-400 text-[10px]">
                {new Date(article.createdAt).toLocaleDateString()}
              </p>
            </div>

            <button
              disabled
              className="border border-green-500 text-green-600 rounded px-2 py-1 text-xs"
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
        </div>
      ))}
      <div className="flex justify-center items-center gap-1 my-4">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(currentPage - 1)}
          className="border border-gray-300 px-3 py-1 text-sm rounded disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        {numbers.map((number) => {
          return (
            <button
              key={number}
              onClick={() => setCurrentPage(number)}
              className={`border px-3 py-1 text-sm rounded ${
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
          className="border border-gray-300 px-3 py-1 text-sm rounded disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
}
export default Articles;
