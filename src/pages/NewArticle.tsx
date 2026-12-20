import type { NewArticleType } from "../types";
import { useNavigate, useOutletContext } from "react-router";
import { useState } from "react";
import { newArticleForm } from "../api";
import ArticleForm from "../components/ArticleForm";

function NewArticle() {
  const { token } = useOutletContext<{
    token: string | null;
    setToken: (token: string | null) => void;
  }>();

  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  async function onSubmit(data: NewArticleType) {
    setServerError(null);

    if (!token) {
      setServerError("You must be logged in to create an article.");
      return;
    }
    try {
      const result = await newArticleForm(data, token);
      navigate(`/articles/${result.article.slug}`);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Something went wrong");
    }
  }
  return (
    <div>
      <h1 className=" mt-3 text-2xl font-semibold text-gray-800 text-center mb-6">
        Create a New Article
      </h1>
      <ArticleForm onSubmit={onSubmit} />
      {serverError && <p>{serverError}</p>}
    </div>
  );
}

export default NewArticle;
