
import { eq } from "drizzle-orm";
import type { Artwork } from "../api/museum";
import { db } from "./client";
import { favourites } from "./schema";

// Save an artwork
export async function saveFavourite(artwork: Artwork) {
  await db.insert(favourites)
    .values({
      id: artwork.id,
      title: artwork.title,
      creator: artwork.creator,
      imageUrl: artwork.imageUrl,
    })
    .onConflictDoNothing();
}

// Get all favourite artworks
export async function getFavourites() {
  return await db.select().from(favourites);
}

// Delete a favourite artwork
export async function deleteFavourite(id: number) {
  await db.delete(favourites)
    .where(eq(favourites.id, id));
}
