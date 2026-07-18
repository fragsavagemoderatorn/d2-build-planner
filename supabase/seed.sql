-- ============================================================
-- Starter data. Run this AFTER schema.sql.
-- This is a base set - not the complete database of all items.
-- See README.md, section "Expanding the item database" for how
-- to add the rest of the items from faildruid/division-2-db or
-- the community Google Sheet.
-- ============================================================

-- ---------- Attributes ----------

insert into attributes (slug, name, category, unit, applies_to) values
  ('weapon-damage', 'Weapon Damage', 'core', '%', '{weapon}'),
  ('skill-power', 'Skill Power', 'core', null, '{mask,chest,backpack,gloves,holster_gear,kneepads}'),
  ('armor', 'Armor', 'core', null, '{mask,chest,backpack,gloves,holster_gear,kneepads}'),

  ('crit-hit-chance', 'Critical Hit Chance', 'red', '%', '{weapon}'),
  ('crit-hit-damage', 'Critical Hit Damage', 'red', '%', '{weapon}'),
  ('headshot-damage', 'Headshot Damage', 'red', '%', '{weapon}'),
  ('weapon-handling', 'Weapon Handling', 'red', '%', '{weapon}'),
  ('reload-speed', 'Reload Speed', 'red', '%', '{weapon}'),
  ('rate-of-fire', 'Rate of Fire', 'red', '%', '{weapon}'),
  ('stability', 'Stability', 'red', '%', '{weapon}'),

  ('health', 'Health', 'blue', null, '{mask,chest,backpack,gloves,holster_gear,kneepads}'),
  ('armor-regen', 'Armor Regeneration', 'blue', null, '{mask,chest,backpack,gloves,holster_gear,kneepads}'),
  ('skill-haste', 'Skill Haste', 'blue', '%', '{mask,chest,backpack,gloves,holster_gear,kneepads}'),
  ('skill-duration', 'Skill Duration', 'blue', '%', '{mask,chest,backpack,gloves,holster_gear,kneepads}'),
  ('status-effects', 'Status Effects', 'blue', '%', '{mask,chest,backpack,gloves,holster_gear,kneepads}'),
  ('hazard-protection', 'Hazard Protection', 'blue', '%', '{mask,chest,backpack,gloves,holster_gear,kneepads}')
on conflict (slug) do nothing;

-- ---------- Brand sets (examples) ----------

insert into brand_sets (slug, name, bonuses) values
  ('badger-tuff', 'Badger Tuff', '[{"pieces":2,"description":"+15% Weapon Handling"},{"pieces":3,"description":"+10% Armor Regeneration"}]'),
  ('providence-cargo', 'Providence Cargo', '[{"pieces":2,"description":"+15% Reload Speed"},{"pieces":3,"description":"+20% Health from Cover"}]'),
  ('petrov-defence-group', 'Petrov Defence Group', '[{"pieces":2,"description":"+15% Skill Haste"},{"pieces":3,"description":"+10% Skill Duration"}]')
on conflict (slug) do nothing;

-- ---------- Gear sets (examples) ----------

insert into gear_sets (slug, name, bonuses) values
  ('hard-wired', 'Hard Wired', '[{"pieces":2,"description":"+15% Skill Damage"},{"pieces":3,"description":"Killing an enemy with a skill grants bonus Skill Haste"},{"pieces":4,"description":"Destroying a skill grants Overcharge to your other skill"}]'),
  ('ongoing-directive', 'Ongoing Directive', '[{"pieces":2,"description":"+15% Armor"},{"pieces":3,"description":"Skills gain bonus Repair Skill Power"},{"pieces":4,"description":"Using a skill grants a temporary Overheal shield"}]'),
  ('foundry-bulwark', 'Foundry Bulwark', '[{"pieces":2,"description":"+10% Total Armor"},{"pieces":3,"description":"Blocking damage charges a deployable Bulwark shield"},{"pieces":4,"description":"Bulwark shield grants damage reduction to nearby allies"}]')
on conflict (slug) do nothing;

-- ---------- Weapons ----------

insert into items (slug, name, category, slot, rarity, talent, notes) values
  ('chatterbox', 'Chatterbox', 'weapon', 'primary', 'exotic', 'Chatterbox: Guaranteed critical hit on the first bullet of each new target hit. Every 4th shot after guarantees another crit.', 'Exotic SMG, very popular in red-build loadouts for crit chance/damage.'),
  ('liberty', 'Liberty', 'weapon', 'holster', 'exotic', 'Sweet Dreams / Trauma / Vindictive: talent changes depending on the selected "Wave".', 'Exotic pistol with multiple modes (Wave 1/2/3).'),
  ('lady-death', 'Lady Death', 'weapon', 'primary', 'exotic', 'Cold Alloy Conductant / Cold Alloy Compound: bonus damage and status effects when combined with Signature weapons.', 'Exotic M700 sniper rifle.'),
  ('carbine-7', 'Carbine 7', 'weapon', 'primary', 'standard', null, 'Classic assault rifle, a solid base for farming attributes.'),
  ('m1a', 'M1A', 'weapon', 'primary', 'standard', null, 'Marksman rifle with solid headshot damage potential.'),
  ('vector-45-acp', 'Vector .45 ACP', 'weapon', 'secondary', 'standard', null, 'SMG with a high rate of fire.'),
  ('asiimov-p416', 'Asiimov P416', 'weapon', 'primary', 'named', 'Optimist: +10% Critical Hit Chance while the magazine is full.', 'Named weapon, drops from specific missions.')
on conflict (slug) do nothing;

-- ---------- Gear: Hard Wired set (4 pieces as an example) ----------

with gs as (select id from gear_sets where slug = 'hard-wired')
insert into items (slug, name, category, slot, rarity, gear_set_id, notes)
select v.slug, v.name, 'gear', v.slot, 'gearset', gs.id, v.notes
from gs, (values
  ('hard-wired-mask', 'Hard Wired Mask', 'mask', 'Combine Hard Wired pieces together to activate the 2/3/4-piece bonuses.'),
  ('hard-wired-chest', 'Hard Wired Vest', 'chest', null),
  ('hard-wired-backpack', 'Hard Wired Backpack', 'backpack', null),
  ('hard-wired-gloves', 'Hard Wired Gloves', 'gloves', null)
) as v(slug, name, slot, notes)
on conflict (slug) do nothing;

-- ---------- Gear: a couple of brand-set pieces ----------

with bs as (select id from brand_sets where slug = 'badger-tuff')
insert into items (slug, name, category, slot, rarity, brand_set_id)
select v.slug, v.name, 'gear', v.slot, 'standard', bs.id
from bs, (values
  ('badger-tuff-mask', 'Badger Tuff Mask', 'mask'),
  ('badger-tuff-chest', 'Badger Tuff Vest', 'chest'),
  ('badger-tuff-gloves', 'Badger Tuff Gloves', 'gloves')
) as v(slug, name, slot)
on conflict (slug) do nothing;

-- Generic pieces (no brand/gear set) for the remaining slots, so a build can
-- always be fully assembled with the starter data.
insert into items (slug, name, category, slot, rarity) values
  ('generic-holster-gear', 'Reinforced Holster', 'gear', 'holster_gear', 'standard'),
  ('generic-kneepads', 'Reinforced Kneepads', 'gear', 'kneepads', 'standard')
on conflict (slug) do nothing;
