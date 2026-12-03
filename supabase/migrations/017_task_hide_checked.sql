-- Aangevinkte checklist-items per kaart verborgen houden.
-- Additief. Niet zelf op productie draaien.
--
-- hide_checked hoort bij de taak. Sluiten, verversen en een ander apparaat
-- houden dezelfde keuze. De checklist-items zelf veranderen niet.

alter table tasks
  add column if not exists hide_checked boolean not null default false;

comment on column tasks.hide_checked is
  'Checklist van deze kaart: aangevinkte items verborgen. False = tonen.';
