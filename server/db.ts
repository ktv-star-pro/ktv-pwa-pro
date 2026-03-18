import { eq, or, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, songs, payments, InsertSong, InsertPayment } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Song queries
export async function getAllSongs() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(songs).orderBy(songs.title);
}

export async function searchSongs(query: string) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(songs)
    .where(or(like(songs.title, `%${query}%`), like(songs.artist, `%${query}%`)))
    .orderBy(songs.title);
}

export async function getSongsByLanguage(language: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(songs).where(eq(songs.language, language as any)).orderBy(songs.title);
}

export async function getSongsByGenre(genre: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(songs).where(eq(songs.genre, genre as any)).orderBy(songs.title);
}

export async function getSongById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(songs).where(eq(songs.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createSong(data: InsertSong) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  const result = await db.insert(songs).values(data);
  return result;
}

export async function updateSong(id: number, data: Partial<InsertSong>) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  return db.update(songs).set(data).where(eq(songs.id, id));
}

export async function deleteSong(id: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  return db.delete(songs).where(eq(songs.id, id));
}

// Payment queries
export async function submitPayment(data: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  return db.insert(payments).values(data);
}

export async function getAllPayments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(payments).orderBy(payments.createdAt);
}

export async function getPendingPayments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(payments).where(eq(payments.status, 'pending')).orderBy(payments.createdAt);
}

export async function getPaymentById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function approvePayment(id: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  return db.update(payments).set({ status: 'approved' }).where(eq(payments.id, id));
}

export async function rejectPayment(id: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  return db.update(payments).set({ status: 'rejected' }).where(eq(payments.id, id));
}
