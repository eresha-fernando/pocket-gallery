
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const favourites = sqliteTable("favourites", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
  creator: text("creator"),
  imageUrl: text("image_url"),
});

export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey(),
  highContrast: integer("high_contrast").notNull().default(0),
  dataSaver: integer("data_saver").notNull().default(0),
});
