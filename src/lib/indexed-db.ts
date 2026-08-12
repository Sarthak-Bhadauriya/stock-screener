"use client";

import { openDB } from "idb";
import type { FilterPreset, Stock } from "@/types/market";

const DB_NAME = "stock-screener";
const DB_VERSION = 1;

async function getDb() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
      if (!database.objectStoreNames.contains("cache")) {
        database.createObjectStore("cache");
      }

      if (!database.objectStoreNames.contains("presets")) {
        database.createObjectStore("presets");
      }
    },
  });
}

export async function saveStocksToCache(stocks: Stock[]) {
  const db = await getDb();
  await db.put("cache", stocks, "stock-universe");
}

export async function loadStocksFromCache() {
  const db = await getDb();
  return (await db.get("cache", "stock-universe")) as Stock[] | undefined;
}

export async function savePresetsToCache(presets: FilterPreset[]) {
  const db = await getDb();
  await db.put("presets", presets, "saved-presets");
}

export async function loadPresetsFromCache() {
  const db = await getDb();
  return (await db.get("presets", "saved-presets")) as FilterPreset[] | undefined;
}
