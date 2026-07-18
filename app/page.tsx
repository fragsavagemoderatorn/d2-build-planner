"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import type { Item } from "@/lib/types";

const RARITY_LABEL: Record<string, string> = {
  standard: "Standard",
  specialized: "Specialized",
  named: "Named",
  exotic: "Exotic",
  gearset: "Gear set",
};

export default function HomePage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<"all" | "weapon" | "gear">("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    supabase
      .from("items")
      .select("*")
      .order("name")
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setError(error.message);
        else setItems((data ?? []) as Item[]);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return items.filter((i) => {
      if (category !== "all" && i.category !== category) return false;
      if (q && !i.name.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [items, category, q]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-700 mb-2">Item database</h1>
        <p className="text-base-600">
          Browse weapons and gear. Once you know what you want, head to the{" "}
          <Link href="/build" className="text-signal underline">
            Builder
          </Link>{" "}
          to put together your own loadout.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search items..."
          className="bg-base-900 border border-base-700 px-3 py-2 font-mono text-sm flex-1 min-w-[200px]"
        />
        {(["all", "weapon", "gear"] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3 py-2 font-mono text-sm border ${
              category === c
                ? "border-signal text-signal"
                : "border-base-700 text-base-600 hover:text-core"
            }`}
          >
            {c === "all" ? "ALL" : c === "weapon" ? "WEAPONS" : "GEAR"}
          </button>
        ))}
      </div>

      {loading && <p className="text-base-600 font-mono">Loading...</p>}
      {error && (
        <p className="text-red font-mono text-sm">
          Error loading data: {error}. Make sure you ran schema.sql and
          seed.sql in Supabase and set the Environment Variables.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((item) => (
          <div key={item.id} className="panel p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display font-600 text-lg">{item.name}</h3>
              <span className="text-[10px] font-mono uppercase text-signal border border-signal/40 px-1.5 py-0.5 shrink-0">
                {RARITY_LABEL[item.rarity] ?? item.rarity}
              </span>
            </div>
            <p className="text-xs text-base-600 font-mono mt-1 uppercase">
              {item.category === "weapon" ? "Weapon" : "Gear"}
              {item.slot ? ` · ${item.slot}` : ""}
            </p>
            {item.talent && (
              <p className="text-sm text-core/80 mt-2">{item.talent}</p>
            )}
            {item.notes && (
              <p className="text-xs text-base-600 mt-2">{item.notes}</p>
            )}
          </div>
        ))}
      </div>

      {!loading && !error && filtered.length === 0 && (
        <p className="text-base-600 font-mono">No items found.</p>
      )}
    </div>
  );
}
