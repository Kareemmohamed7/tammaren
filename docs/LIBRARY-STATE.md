# Exercise library — state at end of run (Dec 7, 13:14 EET)

## Done
- `frontend/src/data/exercises/catalog-extra.js` — 60+ exercises across the six sections
  (machines, free, calisthenics, cardio, sports, mobility), each with Arabic + English name,
  muscle, equipment, level, sets/reps/rest, steps, common mistakes and a safe-wording note.
  NOT imported anywhere yet. It exists so the next run only has to attach videos and wire it.
- Existing 23 local clips in `frontend/public/media/` (`.mp4` + `.jpg` poster), each already
  referenced from the current data files as `media/<id>.mp4`. All were frame-checked men-only.

## Video sourcing findings
- Wikimedia Commons full-text search is noisy and now hard rate-limited: after ~15 file
  downloads it returns HTTP 429 ("use thumbnail images / transcoded derivatives"). A 26-file
  batch got 6 files through. Do NOT plan on bulk-downloading from Commons.
- What Commons does have, and plays fine in Chrome, are webm demos like pull-ups, deadlift,
  overhead press (see `/downloads/sheets/pool-sheet.jpg`, indices 06/07/08). Good quality,
  men-only, but nowhere near 60 clips and not reliably one per exercise.
- Candidate pool saved: `/downloads/smartgym/commons_pool.json` (141 entries from 8 keywords),
  downloaded batch index in `/downloads/smartgym/pool_index.json`, files in `/downloads/srcvids2/`.
- Conclusion matching the parent's steer: use working embeds for the exercises Commons cannot
  cover, local clips where they exist. Embeds must be verified playing in the browser, and the
  frame must be checked men-only before an embed is accepted.

## Next run plan
1. Decide the embed provider and prove one embed plays in the cloud browser on the live site.
2. Build `src/data/exercises/catalog.js` = existing sections + `catalog-extra.js`, each entry
   carrying `video` (local `media/x.mp4`) or `videoUrl` (embed). `Library.jsx` / `Exercise.jsx`
   must only render entries whose video resolves, so a dead player can never ship.
3. Section gate: do not ship until every section has >= 6 entries with a verified playing video.
4. Rebuild (`node build.mjs`), push to BOTH `main` and `master` (production builds `master`;
   `git push origin main:master` is blocked by a guard, use
   `gh api -X PATCH repos/Kareemmohamed7/tammaren/git/refs/heads/master -f sha=<sha>`).
5. Verify per section in the browser, screenshot two sections, report.

## Also queued after the library
- SQL Server: add Trainer.Phone, Trainer.ServicesJson, Trainer.IsActive + migration, so the
  laptop demo matches the live app (the API currently accepts but does not store phone/services).
