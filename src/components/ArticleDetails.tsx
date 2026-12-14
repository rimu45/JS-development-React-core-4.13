import { useEffect, useState } from "react";
import { useParams } from "react-router";
import Markdown from "react-markdown";
import type { Article } from "../types.ts";
import { getArticle } from "../api";

function ArticleDetails() {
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
        const data = await getArticle(slug, controller.signal);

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

  if (isLoading) {
    return <p>Loading...</p>;
  }
  if (error) {
    return <p>Something went wrong: {error}</p>;
  }
  if (!article) {
    return <p>Article not found!</p>;
  }
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 mb-3">{article.title}</h2>
      <p className="text-sm font-semibold text-green-700 mb-2">
        {article.author.username}
      </p>
      <p>{article.description}</p>
      <Markdown>{article.body}</Markdown>
    </div>
  );
}
export default ArticleDetails;
