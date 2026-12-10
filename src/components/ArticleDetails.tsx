import { useEffect, useState } from "react";
import { useParams } from "react-router";
import Markdown from "react-markdown";

type Article = {
  slug: string;
  title: string;
  description: string;
  author: {
    username: string;
  };
  body: string;
};

function ArticleDetails() {
  const [article, setArticle] = useState<Article>();
  const { slug } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchArticle() {
      try {
        const response = await fetch(
          `https://realworld.habsida.net/api/articles/${slug}`,
        );
        if (!response.ok) {
          throw new Error("Article fetch failed");
        }
        const data = await response.json();
        setArticle(data.article);
      } catch (e) {
        if (e instanceof Error) {
          setError(e.message);
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchArticle();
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
