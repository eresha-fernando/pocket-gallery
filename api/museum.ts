// api/museum.ts – EXAMPLE: one search request (Cleveland API)
// No error handling, cancelling or paging logic: your decisions.
const BASE = "https://openaccess-api.clevelandart.org/api/artworks/";

type ApiArtwork = {                        // the raw fields read here
  id: number; title: string;
  creators: { description: string }[];     // often an empty list
  images: { web?: { url: string } } | null;
};

export type Artwork = {                    // the shape your app uses
  id: number; title: string;
  creator: string | null; imageUrl: string | null;
};

// =====================================
//          SEARCH ARTWORKS
//======================================
export async function searchArtworks(
  query: string, skip: number, limit: number) {
  const url = BASE + "?q=" + encodeURIComponent(query)
    + "&has_image=1&cc0=1"
    + "&skip=" + skip + "&limit=" + limit  // always send limit
    + "&fields=id,title,creators,images";
  const response = await fetch(url);
  const json: { info: { total: number }; data: ApiArtwork[] }
    = await response.json();
  const items: Artwork[] = json.data.map((a) => ({
    id: a.id,
    title: a.title,
    creator: a.creators[0]?.description ?? null,
    imageUrl: a.images?.web?.url ?? null,
  }));
  return { total: json.info.total, items };
}

// ====================================================
//      api/museum.ts – the picture of one artwork
//=====================================================
type ApiImage = { url: string; width: string; height: string };
type ApiDetail = {
  id: number; title: string;
  images: { web?: ApiImage; print?: ApiImage } | null;
};

// =====================================
//          GET ARTWORK IMAGE
//======================================
export async function getArtworkImage(id: number) {
  const response = await fetch(BASE + id);
  const json: { data: ApiDetail } = await response.json();
  const web = json.data.images?.web;
  if (!web) return null;// no picture for this work
  return {
    uri: web.url,
    aspectRatio: Number(web.width) / Number(web.height),
  };
}

// in a component: full width, keeps its shape
//<Image source={{ uri: img.uri }}
//       style={{ width: "100%", aspectRatio: img.aspectRatio }} />
// accessibilityLabel: your decision (D10)