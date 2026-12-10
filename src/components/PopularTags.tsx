import { useEffect, useState } from "react";

function PopularTags() {
  const [tags, setTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTags() {
      try {
        const response = await fetch("https://realworld.habsida.net/api/tags");

        if (!response.ok) {
          throw new Error("Failed to fetch tags");
        }

        const data = await response.json();
        setTags(data.tags);
      } catch (e) {
        if (e instanceof Error) {
          setError(e.message);
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchTags();
  }, []);

  if (isLoading) return <p>Loading tags...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="border border-gray-300 rounded-md p-2 mb-2 mt-3">
      <h3 className="text-xs font-semibold mb-1">Popular tags</h3>

      <div className="flex flex-wrap gap-1">
        {tags.slice(0, 10).map((tag) => (
          <button
            key={tag}
            className="border border-gray-300 rounded-full px-2 py-0.5 text-[12px] text-gray-500 bg-white"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}

export default PopularTags;
