import { supabase } from "@/lib/supabaseClient";
import type { BuildData, Item } from "@/lib/types";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

const WEAPON_LABELS: Record<string, string> = {
  primary: "Primary weapon",
  secondary: "Secondary weapon",
  holster: "Sidearm (holster)",
};

const GEAR_LABELS: Record<string, string> = {
  mask: "Mask",
  chest: "Chest",
  backpack: "Backpack",
  gloves: "Gloves",
  holster_gear: "Holster",
  kneepads: "Kneepads",
};

export default async function SharedBuildPage({ params }: { params: { slug: string } }) {
  const { data: build } = await supabase
    .from("builds")
    .select("*")
    .eq("slug", params.slug)
    .maybeSingle();

  if (!build) return notFound();

  const { data: items } = await supabase.from("items").select("*");
  const itemsById = new Map<string, Item>((items ?? []).map((i: Item) => [i.id, i]));

  const { data: attributes } = await supabase.from("attributes").select("*");
  const attrsById = new Map((attributes ?? []).map((a: any) => [a.id, a]));

  const data = build.data as BuildData;

  return (
    <div>
      <h1 className="font-display text-3xl font-700 mb-1">{build.name}</h1>
      <p className="text-base-600 font-mono text-sm mb-8">
        shared build · {new Date(build.created_at).toLocaleDateString("en-US")}
      </p>

      <Section title="WEAPONS">
        {Object.entries(data.weapons).map(([slot, s]) => (
          <SlotCard
            key={slot}
            label={WEAPON_LABELS[slot]}
            item={s.item_id ? itemsById.get(s.item_id) : undefined}
            slotData={s}
            attrsById={attrsById}
          />
        ))}
      </Section>

      <Section title="GEAR">
        {Object.entries(data.gear).map(([slot, s]) => (
          <SlotCard
            key={slot}
            label={GEAR_LABELS[slot]}
            item={s.item_id ? itemsById.get(s.item_id) : undefined}
            slotData={s}
            attrsById={attrsById}
          />
        ))}
      </Section>

      {(data.skills.skill1 || data.skills.skill2) && (
        <Section title="SKILLS">
          <div className="panel p-4">
            <p>Skill 1: {data.skills.skill1 || "-"}</p>
            <p>Skill 2: {data.skills.skill2 || "-"}</p>
            {data.skills.skill_mod && <p>Mod: {data.skills.skill_mod}</p>}
          </div>
        </Section>
      )}

      {data.notes && (
        <Section title="NOTES">
          <p className="text-base-600 whitespace-pre-wrap">{data.notes}</p>
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="font-display text-xl font-700 mb-3 text-signal">{title}</h2>
      <div className="grid md:grid-cols-3 gap-4">{children}</div>
    </section>
  );
}

function SlotCard({
  label,
  item,
  slotData,
  attrsById,
}: {
  label: string;
  item?: Item;
  slotData: { core: { attribute_id: string; value: number } | null; red: { attribute_id: string; value: number }[]; blue: { attribute_id: string; value: number }[] };
  attrsById: Map<string, any>;
}) {
  return (
    <div className="panel p-4">
      <h3 className="font-display font-600 mb-1">{label}</h3>
      <p className="text-core mb-2">{item ? item.name : <span className="text-base-600">- empty -</span>}</p>
      {slotData.core && (
        <p className="text-xs font-mono badge-core border px-1.5 py-0.5 inline-block mb-1">
          {attrsById.get(slotData.core.attribute_id)?.name}: {slotData.core.value}
        </p>
      )}
      {slotData.red.map((r, i) => (
        <p key={i} className="text-xs font-mono badge-red border px-1.5 py-0.5 inline-block mb-1 mr-1">
          {attrsById.get(r.attribute_id)?.name}: {r.value}
        </p>
      ))}
      {slotData.blue.map((r, i) => (
        <p key={i} className="text-xs font-mono badge-blue border px-1.5 py-0.5 inline-block mb-1 mr-1">
          {attrsById.get(r.attribute_id)?.name}: {r.value}
        </p>
      ))}
    </div>
  );
}
