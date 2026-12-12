
import { drizzle } from "drizzle-orm/expo-sqlite";
import * as SQLite from "expo-sqlite";

import * as schema from "./schema";

const sqlite = SQLite.openDatabaseSync("pocket-gallery.db");

export const db = drizzle(sqlite, { schema });


export function initializeDatabase() {
  sqlite.execSync(`
    CREATE TABLE IF NOT EXISTS favourites (
      id INTEGER PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      creator TEXT,
      image_url TEXT
    );
  `);
}
