
import { eq } from "drizzle-orm";
import type { Artwork } from "../api/museum";
import { db } from "./client";
import { favourites } from "./schema";

// Save an artwork
export async function saveFavourite(artwork: Artwork) {
  const database = await db;

  await database.insert(favourites)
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
  const database = await db;

  return await database.select().from(favourites);
}

// Delete a favourite artwork
export async function deleteFavourite(id: number) {
  const database = await db;

  await database.delete(favourites)
    .where(eq(favourites.id, id));
}
