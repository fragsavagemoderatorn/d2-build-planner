"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import type { Attribute, BuildData, BuildSlot, GearSlot, Item, WeaponSlot } from "@/lib/types";

const emptySlot = (): BuildSlot => ({ item_id: null, core: null, red: [], blue: [], mods: [] });

const emptyBuild = (): BuildData => ({
  weapons: { primary: emptySlot(), secondary: emptySlot(), holster: emptySlot() },
  gear: {
    mask: emptySlot(),
    chest: emptySlot(),
    backpack: emptySlot(),
    gloves: emptySlot(),
    holster_gear: emptySlot(),
    kneepads: emptySlot(),
  },
  skills: { skill1: "", skill2: "", skill_mod: "" },
  notes: "",
});

const WEAPON_SLOTS: { key: WeaponSlot; label: string }[] = [
  { key: "primary", label: "Primary weapon" },
  { key: "secondary", label: "Secondary weapon" },
  { key: "holster", label: "Sidearm (holster)" },
];

const GEAR_SLOTS: { key: GearSlot; label: string }[] = [
  { key: "mask", label: "Mask" },
  { key: "chest", label: "Chest" },
  { key: "backpack", label: "Backpack" },
  { key: "gloves", label: "Gloves" },
  { key: "holster_gear", label: "Holster" },
  { key: "kneepads", label: "Kneepads" },
];

export default function BuilderPage() {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [build, setBuild] = useState<BuildData>(emptyBuild());
  const [buildName, setBuildName] = useState("My build");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("items")
      .select("*")
      .then(({ data }) => setItems((data ?? []) as Item[]));
    supabase
      .from("attributes")
      .select("*")
      .then(({ data }) => setAttributes((data ?? []) as Attribute[]));
  }, []);

  const itemsBySlot = useMemo(() => {
    const map: Record<string, Item[]> = {};
    for (const it of items) {
      const key = it.slot ?? "none";
      map[key] = map[key] ? [...map[key], it] : [it];
    }
    return map;
  }, [items]);

  function updateWeaponSlot(slot: WeaponSlot, patch: Partial<BuildSlot>) {
    setBuild((b) => ({
      ...b,
      weapons: { ...b.weapons, [slot]: { ...b.weapons[slot], ...patch } },
    }));
  }

  function updateGearSlot(slot: GearSlot, patch: Partial<BuildSlot>) {
    setBuild((b) => ({
      ...b,
      gear: { ...b.gear, [slot]: { ...b.gear[slot], ...patch } },
    }));
  }

  async function saveBuild() {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/builds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: buildName, data: build }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { slug } = await res.json();
      router.push(`/b/${slug}`);
    } catch (e: any) {
      setSaveError(e.message ?? "Unknown error while saving.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-700">Build editor</h1>
          <p className="text-base-600">Pick weapons, gear, and attributes.</p>
        </div>
        <div className="flex gap-2 items-center">
          <input
            value={buildName}
            onChange={(e) => setBuildName(e.target.value)}
            className="bg-base-900 border border-base-700 px-3 py-2 font-mono text-sm"
          />
          <button
            onClick={saveBuild}
            disabled={saving}
            className="bg-signal text-base-950 font-display font-700 px-4 py-2 hover:bg-signal-dim disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save & share"}
          </button>
        </div>
      </div>
      {saveError && <p className="text-red font-mono text-sm mb-4">{saveError}</p>}

      <section className="mb-10">
        <h2 className="font-display text-xl font-700 mb-3 text-signal">WEAPONS</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {WEAPON_SLOTS.map(({ key, label }) => (
            <SlotEditor
              key={key}
              label={label}
              slotKey={key}
              options={itemsBySlot[key] ?? []}
              value={build.weapons[key]}
              attributes={attributes.filter((a) => a.applies_to.includes("weapon"))}
              onChange={(patch) => updateWeaponSlot(key, patch)}
            />
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="font-display text-xl font-700 mb-3 text-signal">GEAR</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {GEAR_SLOTS.map(({ key, label }) => (
            <SlotEditor
              key={key}
              label={label}
              slotKey={key}
              options={itemsBySlot[key] ?? []}
              value={build.gear[key]}
              attributes={attributes.filter((a) => a.applies_to.includes(key))}
              onChange={(patch) => updateGearSlot(key, patch)}
            />
          ))}
        </div>
      </section>

      <section className="mb-10 panel p-4">
        <h2 className="font-display text-xl font-700 mb-3 text-signal">SKILLS &amp; NOTES</h2>
        <div className="grid md:grid-cols-3 gap-3 mb-3">
          <input
            placeholder="Skill 1 (e.g. Turret)"
            value={build.skills.skill1}
            onChange={(e) => setBuild((b) => ({ ...b, skills: { ...b.skills, skill1: e.target.value } }))}
            className="bg-base-900 border border-base-700 px-3 py-2 font-mono text-sm"
          />
          <input
            placeholder="Skill 2 (e.g. Hive)"
            value={build.skills.skill2}
            onChange={(e) => setBuild((b) => ({ ...b, skills: { ...b.skills, skill2: e.target.value } }))}
            className="bg-base-900 border border-base-700 px-3 py-2 font-mono text-sm"
          />
          <input
            placeholder="Skill mod / variant"
            value={build.skills.skill_mod}
            onChange={(e) => setBuild((b) => ({ ...b, skills: { ...b.skills, skill_mod: e.target.value } }))}
            className="bg-base-900 border border-base-700 px-3 py-2 font-mono text-sm"
          />
        </div>
        <textarea
          placeholder="Notes about this build (playstyle, tips...)"
          value={build.notes}
          onChange={(e) => setBuild((b) => ({ ...b, notes: e.target.value }))}
          className="w-full bg-base-900 border border-base-700 px-3 py-2 font-mono text-sm h-24"
        />
      </section>
    </div>
  );
}

function SlotEditor({
  label,
  options,
  value,
  attributes,
  onChange,
}: {
  label: string;
  slotKey: string;
  options: Item[];
  value: BuildSlot;
  attributes: Attribute[];
  onChange: (patch: Partial<BuildSlot>) => void;
}) {
  const coreAttrs = attributes.filter((a) => a.category === "core");
  const redAttrs = attributes.filter((a) => a.category === "red");
  const blueAttrs = attributes.filter((a) => a.category === "blue");

  function addRoll(cat: "red" | "blue") {
    const pool = cat === "red" ? redAttrs : blueAttrs;
    if (pool.length === 0) return;
    const roll = { attribute_id: pool[0].id, value: 0 };
    onChange({ [cat]: [...value[cat], roll] } as Partial<BuildSlot>);
  }

  function updateRoll(cat: "red" | "blue", idx: number, patch: Partial<{ attribute_id: string; value: number }>) {
    const next = value[cat].map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange({ [cat]: next } as Partial<BuildSlot>);
  }

  function removeRoll(cat: "red" | "blue", idx: number) {
    onChange({ [cat]: value[cat].filter((_, i) => i !== idx) } as Partial<BuildSlot>);
  }

  return (
    <div className="panel p-4">
      <h3 className="font-display font-600 mb-2">{label}</h3>
      <select
        value={value.item_id ?? ""}
        onChange={(e) => onChange({ item_id: e.target.value || null })}
        className="w-full bg-base-900 border border-base-700 px-2 py-2 font-mono text-sm mb-3"
      >
        <option value="">-- select item --</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>

      {coreAttrs.length > 0 && (
        <div className="mb-3">
          <span className="badge-core text-[10px] font-mono uppercase border px-1.5 py-0.5">core</span>
          <div className="flex gap-2 mt-1">
            <select
              value={value.core?.attribute_id ?? ""}
              onChange={(e) =>
                onChange({ core: e.target.value ? { attribute_id: e.target.value, value: value.core?.value ?? 0 } : null })
              }
              className="flex-1 bg-base-900 border border-base-700 px-2 py-1 font-mono text-xs"
            >
              <option value="">--</option>
              {coreAttrs.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={value.core?.value ?? ""}
              onChange={(e) =>
                value.core && onChange({ core: { ...value.core, value: Number(e.target.value) } })
              }
              className="w-20 bg-base-900 border border-base-700 px-2 py-1 font-mono text-xs"
            />
          </div>
        </div>
      )}

      <AttrRollList
        label="red"
        rolls={value.red}
        pool={redAttrs}
        onAdd={() => addRoll("red")}
        onUpdate={(i, p) => updateRoll("red", i, p)}
        onRemove={(i) => removeRoll("red", i)}
      />
      <AttrRollList
        label="blue"
        rolls={value.blue}
        pool={blueAttrs}
        onAdd={() => addRoll("blue")}
        onUpdate={(i, p) => updateRoll("blue", i, p)}
        onRemove={(i) => removeRoll("blue", i)}
      />
    </div>
  );
}

function AttrRollList({
  label,
  rolls,
  pool,
  onAdd,
  onUpdate,
  onRemove,
}: {
  label: "red" | "blue";
  rolls: { attribute_id: string; value: number }[];
  pool: Attribute[];
  onAdd: () => void;
  onUpdate: (i: number, patch: Partial<{ attribute_id: string; value: number }>) => void;
  onRemove: (i: number) => void;
}) {
  if (pool.length === 0) return null;
  return (
    <div className="mb-2">
      <div className="flex items-center justify-between">
        <span className={`badge-${label} text-[10px] font-mono uppercase border px-1.5 py-0.5`}>{label}</span>
        <button onClick={onAdd} className="text-[10px] font-mono text-base-600 hover:text-signal">
          + add
        </button>
      </div>
      {rolls.map((r, i) => (
        <div key={i} className="flex gap-2 mt-1">
          <select
            value={r.attribute_id}
            onChange={(e) => onUpdate(i, { attribute_id: e.target.value })}
            className="flex-1 bg-base-900 border border-base-700 px-2 py-1 font-mono text-xs"
          >
            {pool.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={r.value}
            onChange={(e) => onUpdate(i, { value: Number(e.target.value) })}
            className="w-16 bg-base-900 border border-base-700 px-2 py-1 font-mono text-xs"
          />
          <button onClick={() => onRemove(i)} className="text-base-600 hover:text-red text-xs px-1">
            x
          </button>
        </div>
      ))}
    </div>
  );
}
