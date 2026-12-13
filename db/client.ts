
import { drizzle } from "drizzle-orm/expo-sqlite";
import * as SQLite from "expo-sqlite";

import * as schema from "./schema";

// Open one shared database connection asynchronously
const sqlitePromise = SQLite.openDatabaseAsync("pocket-gallery.db");

// Create the Drizzle database after SQLite is ready
export const db = sqlitePromise.then((sqlite) =>
  drizzle(sqlite, { schema })
);


// Initialise the database tables
export async function initializeDatabase() {
  const sqlite = await sqlitePromise;

  await sqlite.execAsync(`
    CREATE TABLE IF NOT EXISTS favourites (
      id INTEGER PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      creator TEXT,
      image_url TEXT
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY NOT NULL,
      high_contrast INTEGER NOT NULL DEFAULT 0,
      data_saver INTEGER NOT NULL DEFAULT 0
    );
  `);
}

