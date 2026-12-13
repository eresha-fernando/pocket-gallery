
import { eq } from "drizzle-orm";
import { db } from "./client";
import { settings } from "./schema";

export async function getSettings() {
  const database = await db;

  const result = await database
    .select()
    .from(settings)
    .where(eq(settings.id, 1));

  if (result.length === 0) {
    await database.insert(settings).values({
      id: 1,
      highContrast: 0,
      dataSaver: 0,
    });

    return {
      highContrast: false,
      dataSaver: false,
    };
  }

  return {
    highContrast: result[0].highContrast === 1,
    dataSaver: result[0].dataSaver === 1,
  };
}

export async function saveSettings(
  highContrast: boolean,
  dataSaver: boolean
) {
  const database = await db;

  await database
    .insert(settings)
    .values({
      id: 1,
      highContrast: highContrast ? 1 : 0,
      dataSaver: dataSaver ? 1 : 0,
    })
    .onConflictDoUpdate({
      target: settings.id,
      set: {
        highContrast: highContrast ? 1 : 0,
        dataSaver: dataSaver ? 1 : 0,
      },
    });
}
