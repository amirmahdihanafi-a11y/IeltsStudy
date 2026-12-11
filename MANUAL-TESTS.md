# Manual test checklist

Use a fresh browser profile for first-run checks. Use disposable data for restore tests.

## Startup and navigation

- [ ] Serve the site at a repository subpath. Open the dashboard and refresh a hash route. Confirm icons, styles and course files load.
- [ ] Open a practice studio. Save an Academic profile, reload and verify that setup persists. Switch to General Training and confirm day 1 shows a bus-company letter. Switch back to see the commuting chart.
- [ ] Check the mobile menu and keyboard navigation. Try Alt+1, Alt+2, Alt+3 and Escape. Use Tab to reach the skip link, controls, forms and chart data tables.
- [ ] Switch UI language to Persian and check RTL layout on desktop and a narrow phone. Switch feedback language independently. Confirm practice answers and chart labels remain English.
- [ ] Toggle dark mode and reload. Check visible focus, contrast and long pasted text.

## Writing and grading

- [ ] Open day 1 and inspect the line chart and data table. Open day 5 and check its pie chart, labels and values.
- [ ] Type a short answer. Check word count and under-length warning; reload after autosave and recover it. Start, pause and disable the timer. Verify 20 minutes for Task 1 and 40 for Task 2.
- [ ] Submit a response and inspect the generated prompt for the actual task, data, word count, answer, feedback language, schema and example.
- [ ] Copy the prompt. Test denied clipboard access and manual pasting. Try malformed JSON, a missing criterion, a band of 11, four priorities and an inconsistent overall. Check error paths and the fix prompt.
- [ ] Paste a valid reply wrapped in a JSON code fence. Save and inspect all criteria, quotes, corrections, model answer, priorities and collocations.
- [ ] Reveal a Mistake notebook card. Grade recall, check the due date and reload. Re-attempt a submitted task and compare both versions.

## Speaking

- [ ] On HTTPS or localhost, grant microphone access. Record and stop. Check the level meter, playback, duration, re-recording and persisted audio after a reload.
- [ ] Reject microphone permission in another profile. Complete the task with manual transcripts and durations. Try a browser without speech synthesis or local recognition.
- [ ] On a device with on-device English Web Speech recognition installed, enable live transcription, speak and edit the result. Check that recorded audio stays playable if transcription fails.
- [ ] Day 1 sequences four Part 1 questions. Day 2 shows the cue card, notes, a one-minute prep timer and a two-minute speaking limit. Day 3 offers four abstract Part 3 questions.
- [ ] Navigate away during recording. Confirm the microphone stops and your draft recording is available when you return.
- [ ] Use “um I I agree” over four seconds. Expect four words, one filler and one adjacent repetition. Exclude answers without a duration from WPM.
- [ ] Generate an examiner follow-up from a typed answer, paste valid JSON and see the adaptive question. Submit the session, grade it and check the text-only pronunciation caveat.
- [ ] On day 7 complete Writing Tasks 1 and 2 and all speaking parts. Verify completion after all submissions.

## Planning and progress

- [ ] Expand all nine weeks. Check days 7, 14, 21, 28, 35, 42, 49 and 56 for mocks, and days 30 and 60 for milestone reviews.
- [ ] Generate a Week 2 pack. Reject wrong dates, insufficient questions, repeated prompts, the wrong chart type and mismatched series length. Accept a valid pack and open it offline.
- [ ] For later Academic packs, inspect map grids and process steps as well as chart values. The last pack must cover exactly four days.
- [ ] Mark vocabulary learned. Run the grammar and idea timers, listen to the shadowing sentence and save a drill. Confirm learned-word count and drill completion.
- [ ] Grade writing and speaking attempts on different dates. Inspect trend points, criterion series, error rankings, time, streak, days completed and WPM.
- [ ] Generate a review and inspect its compact evidence. Reject a change to an earlier day. Save an upcoming focus and grammar change and check the plan and drill. At day 60, save a review with an empty changes array.

## Offline, privacy and backup

- [ ] Wait for offline readiness, disconnect and reload. Open the plan, bundled and generated tasks, writing drafts, history, saved feedback and recordings.
- [ ] Use the browser’s install command where available. Launch the installed app and reopen it offline.
- [ ] Export a backup with a draft, audio, feedback and an adaptive review. Restore it in a fresh browser profile and compare audio, history, cards, preferences and learned vocabulary.
- [ ] Cancel an import, try malformed JSON and try a backup with a missing recording. Confirm that existing data survives each failure.
- [ ] Check the seven-day backup reminder using an old initial-use or last-export date in a disposable backup.
- [ ] Inspect browser Network activity during normal use and prompt generation. App requests should resolve only to its own static files.
