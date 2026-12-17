# PAFIT — working rules for Claude

Moodi is the product owner. Reply in French, explain every technical term, no hype.

## Second Brain: file every session automatically

`second-brain/index.html` is Moodi's 3D "second brain" (a continent of cities).
It lives as a private artifact:

- slug: `5e05b500-b0e5-4c2a-91fc-fe1a627feff8`
- URL: https://claude.ai/artifact/CcPxhh5Sth5mUaeNsyzhJP
- data: db collection `thoughts`, one document per entry

At the end of every session where real work was done (any project, not only the
brain), write to that collection with `db_write`, without asking:

1. One journal entry, path `thoughts/log-YYYY-MM-DD-<short-topic>`:
   `{kind:"log", parent:<id>, at:"YYYY-MM-DD HH:MM", title:<≤40 chars>, text:<one line per fact: what was decided, built, fixed, why, what is next>}`
2. Optionally, one document per open action, path `thoughts/todo-YYYY-MM-DD-<topic>`:
   `{kind:"todo", parent:<id>, at, title, text, done:false, due?:"YYYY-MM-DD"}`.
   With `due`, Today shows a countdown (due today, in N days, overdue).
   Mark finished ones `done:true` (read the doc first: writes need `ifVersion`).

`parent` must be an existing id, so the entry lands in the right city or room:

- cities: `forge` (projects), `hearth` (people), `atelier` (senses & taste),
  `temple` (body & image), `library` (mind & principles), `clock` (rhythm), `roots` (origins)
- Forge rooms: `saveeats` (`se-brand`, `se-pitch`, `se-pack`, `se-lang`, `se-horizon`),
  `toss`, `luminol`, `registre`, `phone`, `film`, `toys`, `transpo`
- anything else: `core`

Facts only, no secrets, no credentials. Each log grows a new building in its city.

## Editing the brain page

- Keep what Moodi liked: golden-hour cartoon light, Spider-Verse comic look,
  SaveEats palette (#14271b, #1b3425, #f1f5ee, #e8a367, #4fae78) and Readex Pro.
  Change only what he asks; don't redesign everything at once.
- Update the artifact with `list_files` then `publish_files` (`as: index.html`).
  Tell Moodi you "updated the artifact", never "published".
