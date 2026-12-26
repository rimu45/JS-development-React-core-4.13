import { useEffect, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router";
import { getArticle, updateArticle } from "../api";
import ArticleForm from "../components/ArticleForm";
import type { NewArticleType } from "../types";

function EditArticle() {
  const { token } = useOutletContext<{
    token: string | null;
    setToken: (token: string | null) => void;
  }>();
  const [article, setArticle] = useState<NewArticleType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { slug } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    async function articleInfo() {
      try {
        setIsLoading(true);
        setError(null);
        if (!slug) {
          throw new Error("Article slug is missing");
        }
        const data = await getArticle(slug, token, {
          signal: controller.signal,
        });

        setArticle({
          title: data.article.title,
          description: data.article.description,
          body: data.article.body,
          tagList: data.article.tagList ?? [],
        });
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
    articleInfo();
    return () => controller.abort();
  }, [slug, token]);
  async function handleUpdate(data: NewArticleType) {
    if (!token) {
      setError("You must be logged in to edit an article.");
      return;
    }
    try {
      if (!slug) {
        setError("Article slug is missing");
        return;
      }
      const result = await updateArticle(token, slug, data);
      navigate(`/articles/${result.article.slug}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  }
  if (isLoading) return <p>Loading...</p>;

  if (error) return <p>{error}</p>;

  if (!article) return <p>Article not found.</p>;
  return (
    <div className="mx-auto mt-8 w-full max-w-2xl px-4">
      <h1 className="mb-6 text-center text-3xl font-semibold text-gray-800">
        Edit Article
      </h1>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <ArticleForm initialData={article} onSubmit={handleUpdate} />
      </div>
    </div>
  );
}

export default EditArticle;
