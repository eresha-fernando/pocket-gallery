
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const favourites = sqliteTable("favourites", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
  creator: text("creator"),
  imageUrl: text("image_url"),
});
