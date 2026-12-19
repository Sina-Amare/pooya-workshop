"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SearchDoc } from "@/lib/search";

/*
 * The compact search index (one small entry per work, built on the server in
 * src/app/(site)/layout.tsx) shared with the header search. A context so the
 * layout can hand it over without threading it through SiteShell.
 */
const SearchIndexContext = createContext<SearchDoc[]>([]);

export function SearchIndexProvider({ index, children }: { index: SearchDoc[]; children: ReactNode }) {
  return <SearchIndexContext.Provider value={index}>{children}</SearchIndexContext.Provider>;
}

export function useSearchIndex(): SearchDoc[] {
  return useContext(SearchIndexContext);
}
