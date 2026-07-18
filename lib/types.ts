export type AttrCategory = "core" | "red" | "blue";

export interface Attribute {
  id: string;
  name: string;
  category: AttrCategory;
  unit: string | null; // "%", "s", null for a plain number
  applies_to: string[]; // e.g. ["weapon"] or ["mask","chest",...]
}

export type ItemCategory = "weapon" | "gear";

export type WeaponSlot = "primary" | "secondary" | "holster";
export type GearSlot = "mask" | "chest" | "backpack" | "gloves" | "holster_gear" | "kneepads";

export interface GearSet {
  id: string;
  slug: string;
  name: string;
  bonuses: { pieces: number; description: string }[];
}

export interface BrandSet {
  id: string;
  slug: string;
  name: string;
  bonuses: { pieces: number; description: string }[];
}

export interface Item {
  id: string;
  slug: string;
  name: string;
  category: ItemCategory;
  slot: WeaponSlot | GearSlot | null;
  rarity: "standard" | "specialized" | "named" | "exotic" | "gearset";
  brand_set_id: string | null;
  gear_set_id: string | null;
  image_url: string | null;
  talent: string | null;
  notes: string | null;
}

export interface AttributeRoll {
  attribute_id: string;
  value: number;
}

export interface BuildSlot {
  item_id: string | null;
  core: AttributeRoll | null;
  red: AttributeRoll[];
  blue: AttributeRoll[];
  mods: string[];
}

export interface BuildData {
  weapons: {
    primary: BuildSlot;
    secondary: BuildSlot;
    holster: BuildSlot;
  };
  gear: {
    mask: BuildSlot;
    chest: BuildSlot;
    backpack: BuildSlot;
    gloves: BuildSlot;
    holster_gear: BuildSlot;
    kneepads: BuildSlot;
  };
  skills: { skill1: string; skill2: string; skill_mod: string };
  notes: string;
}

export interface Build {
  id: string;
  slug: string;
  name: string;
  author: string | null;
  data: BuildData;
  created_at: string;
}
