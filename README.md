# Bandfolio

Bandfolio is a personal, static IELTS Writing and Speaking studio. Open the dashboard, choose **Start writing** or **Start speaking**, and save your study profile. Both Academic and General Training have an original seven-day starter pack. The full 60-day schedule ships with the app.

## Deploy on GitHub Pages

1. Sign in to GitHub and create a public repository, for example `bandfolio`.
2. Unzip the project. Open the folder containing `index.html`. Upload its **contents** to the root of the repository using **Add file → Upload files**. Keep the `assets`, `data` and `js` directories intact. Commit the upload to `main`.
3. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**. Select **main** and **/(root)**, then click **Save**.
4. Wait for the Pages deployment to finish. Open the address displayed in Pages settings, typically `https://YOUR-USERNAME.github.io/bandfolio/`. A project subdirectory works because all resource paths are relative.
5. Visit **Settings** inside the app and wait for **Offline files are ready on this device**. In a compatible browser choose **Install app** or **Add to Home Screen**. On iOS, use Safari’s Share menu.
6. When updating the project, increment `VERSION` in `sw.js`, update its file list if necessary and commit the files together. Reload after installation of the updated worker. Personal data stays in IndexedDB.

For local use, serve the unzipped directory over HTTP. With Python 3 installed, run the following command inside that directory and open `http://localhost:3000/`.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

JavaScript modules, service workers, microphone recording and clipboard permissions need a supported browser and a secure context. HTTPS and localhost work. Double-clicking an HTML file cannot install the app.

## Daily practice

- Set your track, current band, target, optional exam date, available minutes and feedback language. The first practice session opens setup automatically. Use the top bar to switch English/Persian UI and light/dark mode.
- Select your day in **Study plan**. The plan is self-paced. Alternating writing slots cover all Academic visual types, letter registers and five essay types. Each seventh day includes Writing Tasks 1 and 2, all three speaking parts and a review. Days 30 and 60 add milestone reviews.
- For writing, start the 20- or 40-minute timer or switch off the time limit. Drafts save locally. Submit to keep a version in history and prepare a grading prompt.
- For speaking, answer each question in sequence. Part 2 includes preparation notes and a two-minute recording limit. Record, play back and re-record before submitting. Type or paste the transcript and supply a duration for manually timed answers. On-device live recognition requires a compatible browser and an installed English recognition model. Audio playback and transcription availability vary by browser.
- Save vocabulary you can recall, practise your recurring grammar errors, shadow the sample sentence and complete the idea drill. The Mistake notebook automatically creates spaced-repetition cards from graded corrections.
- Use **Progress** for trends, recurring errors, time, vocabulary and saved reviews. Use **Practice history** to open a submission, play audio, re-attempt the task and compare versions.

## Manual Bridge

1. Click **Copy prompt**. Paste it into your own ChatGPT conversation. Sending the prompt is a manual action.
2. Copy the full JSON reply. Return to the app and choose **Paste from clipboard**, or paste into the reply box yourself.
3. Click **Validate & save**. The app accepts optional outer Markdown code fences, validates the response structure and checks job-specific constraints. If validation fails, use **Copy fix prompt** and repeat.
4. For a new week, open **Study plan → Weekly task pack**. Its prompt includes the requested slots, prior tasks and recurring errors. The last pack covers days 57–60. After validation, its tasks are available offline.
5. For a weekly or milestone review, select **Review** beside that day. The prompt includes compact recent scores, frequent categories and short evidence quotes. Saving a valid review applies its future focus and grammar changes. The original schedule remains in `data/plan.json`.

Writing and speaking results are practice estimates. Text-only pronunciation is particularly uncertain. You can manually share a recording in a chat that accepts audio. Copying a prompt or sharing an audio file discloses the material you selected to that service.

## Backup and restore

Open **Settings → Export backup**. Save the downloaded JSON in a private location. It contains the journal, profile, drafts, attempts, feedback, reviews, learned words, schedules, generated task packs and base64-encoded audio. The dashboard reminds you after seven days from first use or the last export. Export before clearing browser storage, switching site addresses, or changing devices. Exported backups contain readable personal data.

On the destination device open the app, select **Settings → Import backup**, choose the JSON, and confirm replacement. Import validates the data and audio references before a single IndexedDB transaction replaces the existing journal and recordings. Export the destination first if you need to keep its data. Recordings can make backups large, and browser storage limits vary.

## Architecture

- `index.html`, `style.css` and `js/app.js` provide the responsive shell and hash router. Each practice view releases timers, audio streams and object URLs when you leave.
- `js/ui/` contains the dashboard, plan, charts, bilingual controls, history, reviews, progress, notebook, reference library and settings.
- `js/modules/` contains practice workflows, speech statistics, SM-2 scheduling, course logic and schema validation.
- `js/storage/db.js` stores the journal and audio blobs in separate IndexedDB stores. The service worker caches application files and the bundled course for offline startup.
- `js/prompts/prompts.js` is the single editable source for all AI instructions, fix prompts, response schemas and examples. Charts use inline SVG and accessible data tables for numerical task visuals.
- No build, external libraries, tracking, credentials or application server are required.

## Measurement conventions

A day is complete after you submit the assigned writing task(s) and a speaking session. Streaks use local submission dates and include yesterday’s streak until today ends. WPM uses timed, transcribed answers. Fillers are occurrences of “um”, “uh”, “erm”, “you know” and “I mean”. Repetition rate is the percentage of words that immediately repeat the preceding word. Practice time combines submitted writing time, speaking durations and completed drill sessions. The study goal does not shorten IELTS test limits.

The bridge rounds the mean of four criteria to the nearest half band for each individual submitted task. Full mocks retain the two writing task grades separately. Official IELTS Writing weights Task 2 more heavily in the combined Writing score. The progress chart displays individual attempts.

## Manual testing

Use [the manual test checklist](MANUAL-TESTS.md) for deployment, offline, recording, backup and accessibility checks.
