import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { NewArticleType } from "../types";

type Props = {
  onSubmit: (data: NewArticleType) => Promise<void>;
  initialData?: NewArticleType;
};

function ArticleForm({ onSubmit, initialData }: Props) {
  const [tagInput, setTagInput] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<NewArticleType>({
    defaultValues: {
      ...initialData,
      tagList: initialData?.tagList ?? [],
    },
  });

  const tagList = useWatch({
    control,
    name: "tagList",
  });

  function addTag() {
    const newTag = tagInput.trim();

    if (!newTag || tagList.includes(newTag)) return;

    setValue("tagList", [...tagList, newTag]);
    setTagInput("");
  }

  function removeTag(tagToRemove: string) {
    setValue(
      "tagList",
      tagList.filter((tag) => tag !== tagToRemove),
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-4 sm:mx-6 md:mx-8 my-8 space-y-4"
    >
      <input type="hidden" {...register("tagList")} />

      <input
        type="text"
        placeholder="Title"
        className="w-full rounded-md border border-gray-300 px-4 py-3 text-base outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600"
        {...register("title", {
          required: "Title is required",
          validate: (value) =>
            value.trim() !== "" || "Title cannot contain only spaces",
        })}
      />
      {errors.title && (
        <p className="text-sm text-red-500">{errors.title.message}</p>
      )}

      <input
        type="text"
        placeholder="Description"
        className="w-full rounded-md border border-gray-300 px-4 py-3 text-base outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600"
        {...register("description", {
          required: "Description is required",
          validate: (value) =>
            value.trim() !== "" || "Title cannot contain only spaces",
        })}
      />
      {errors.description && (
        <p className="text-sm text-red-500">{errors.description.message}</p>
      )}

      <textarea
        placeholder="Write your article..."
        className="h-40 w-full resize-y rounded-md border border-gray-300 px-4 py-3 text-sm leading-relaxed outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600"
        {...register("body", {
          required: "Body is required",
          validate: (value) =>
            value.trim() !== "" || "Title cannot contain only spaces",
        })}
      />
      {errors.body && (
        <p className="text-sm text-red-500">{errors.body.message}</p>
      )}

      <div className="mt-4">
        <label className="block text-sm font-medium mb-2">Tags</label>

        <div className="flex gap-2 w-full min-w-0">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="Enter a tag"
            className="flex-1 min-w-0 rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
          />

          <button
            type="button"
            onClick={addTag}
            className="shrink-0 rounded-md bg-green-600 px-3 py-2 text-sm text-white hover:bg-green-700"
          >
            Add
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {tagList.map((tag) => (
            <span
              key={tag}
              className="flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-sm"
            >
              {tag}

              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="text-red-500 font-bold"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <button
        className="inline-block rounded-md border border-green-600 px-4 py-2 text-sm mt-5 font-medium text-green-700 transition hover:bg-green-600 hover:text-white"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Save"}
      </button>
    </form>
  );
}

export default ArticleForm;
