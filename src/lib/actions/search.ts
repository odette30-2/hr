"use server";

import { globalSearch, type SearchResult } from "@/lib/queries/search";

export async function searchAction(query: string): Promise<SearchResult[]> {
  return globalSearch(query);
}
