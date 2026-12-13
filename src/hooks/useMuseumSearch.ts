
import { useState } from "react";
import { Artwork, searchArtworks } from "../../api/museum";

const PAGE_SIZE = 20;

export function useMuseumSearch() {
  const [items, setItems] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [currentQuery, setCurrentQuery] = useState("");
  const [skip, setSkip] = useState(0);

  async function search(query: string) {
    if (!query.trim() || loading) return;

    try {
      setLoading(true);
      setError(null);
      setCurrentQuery(query);
      setItems([]);
      setTotal(0);
      setSkip(0);

      const result = await searchArtworks(query, 0, PAGE_SIZE);

      setItems(result.items);
      setTotal(result.total);
      setSkip(result.items.length);
    } catch (err) {
      setError("Could not load artworks. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function loadMore() {
    if (loading || !currentQuery || skip >= total) return;

    try {
      setLoading(true);
      setError(null);

      const result = await searchArtworks(
        currentQuery,
        skip,
        PAGE_SIZE
      );

      setItems((previousItems) => [
        ...previousItems,
        ...result.items,
      ]);

      setSkip((previousSkip) => previousSkip + result.items.length);
    } catch (err) {
      setError("Could not load more artworks. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function retry() {
    if (skip > 0) {
      await loadMore();
    } else if (currentQuery) {
      await search(currentQuery);
    }
  }

  return {
    items,
    loading,
    error,
    total,
    search,
    loadMore,
    retry,
    hasMore: skip < total,
  };
}
