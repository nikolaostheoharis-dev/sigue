# Sigue – Spanish A1–B1 app (Latin American Spanish)

A small web app for practising Spanish, built exactly like *Weiter* (the German app). It is based on neutral Latin American Spanish: **tú** and **ustedes** (no vosotros), Latin American words (carro, celular, departamento, jugo, papa, boleto), with the Spain word shown in small text marked **ES**. There is also a unit on **voseo** (vos sos, vos tenés) for Argentina and Uruguay. You can install it on an iPhone or Android phone, and it works offline.

**Inside:** 197 words (with pictures and Spain words), the el/la drill, sentence gaps, 46 verbs in 3 tenses (presente, pretérito, imperfecto), 20 grammar units from A1 to B1, a drill for the classic problem pairs (ser/estar, por/para, pretérito/imperfecto), 18 dialogues set in South America, speaking practice, an offline Spanish–English dictionary (about 29,000 words), and daily sessions that follow your unit.

No AI is used while the app runs. Everything is part of the app itself.

---

## 1. Put it online (GitHub Pages, free)

An iPhone can only install the app from a real web address, so this step is needed first.

1. On github.com create a new repository, e.g. `sigue` (public, or private if your GitHub plan allows Pages for private repos).
2. Upload all files from this folder (or let Claude push them for you).
3. In the repository, open **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. After a minute the app is live at `https://<your-username>.github.io/sigue/`.

## 2. Install on your phone

**iPhone**

1. Open the address above in **Safari** (it must be Safari).
2. Tap the **Share** button (the square with an arrow), scroll down and tap **Add to Home Screen**, then **Add**.
3. The app now has an icon, opens full-screen and works offline.

**Android**

1. Open the address in **Chrome**.
2. Tap **Install the app on this phone** on the app's home screen, or use Chrome's menu **⋮ → Install app / Add to Home screen**.

To get updates, just open the app while online. It updates itself.

## 3. Sync phone and laptop (optional, free)

You can use the same Supabase project as the German app: Sigue keeps its progress in its own table (`progress_es`), so the two apps never overwrite each other.

1. Create a free account at **supabase.com** and make a new project (region: Zurich or Frankfurt), or open the one you use for Weiter.
2. **SQL Editor → New query**: paste the contents of `supabase/schema.sql` and press **Run**.
3. **Authentication → Email Templates → Magic Link**: make sure the message contains this line so you get a 6-digit code:
   `Your code: {{ .Token }}`
4. **Project Settings → API**: copy the **Project URL** and the **anon public** key into `js/config.js`, then upload that file again.
5. In the app go to **Yo → Sync**, enter your email, tap **Send code**, then type the code from the email and tap **Sign in**. Do this once on each device.

## 4. Recorded Spanish audio (optional, one-time)

Without recordings the app uses the phone's own Spanish voice (it prefers a Latin American one, such as Paulina on iPhone). To get a natural Latin American voice (Google `es-US`) for every word, verb form, sentence and dialogue:

1. In **Google Cloud Console** create a project, enable the **Cloud Text-to-Speech API**, and create an **API key** (APIs & Services → Credentials). Restrict the key to the Text-to-Speech API. (You can reuse the key from the German app.)
2. In your GitHub repository go to **Settings → Secrets and variables → Actions → New repository secret**. Name it `GOOGLE_TTS_KEY` and paste the key as the value.
3. Go to **Actions → Make audio → Run workflow**. A few minutes later the recordings are added to the `audio/` folder, and the app uses them automatically.

Alternatively, run it on a computer: `GOOGLE_TTS_KEY=… node scripts/make-audio.mjs`

Tip for iPhone: for a better offline voice, go to **Settings → Accessibility → Spoken Content → Voices → Spanish** and download a Mexican or US Spanish voice.

## 5. Daily reminder

In the app go to **Yo → Daily reminder**, pick a time, and tap **Add to Google Calendar** (or download the **.ics file** for the iPhone calendar).

---

## Files

| Path | What it is |
|---|---|
| `index.html` | Page, styles |
| `js/app.js` | App logic |
| `js/content.js`, `js/content-more.js` | Words, verbs, grammar units, problem-pair drill |
| `js/dialogues.js` | The 18 dialogues |
| `js/config.js` | Your Supabase settings (sync) |
| `pics/`, `js/pics.js` | OpenMoji pictures |
| `dict/es-en.json` | Offline dictionary |
| `audio/` | Recorded audio (made by step 4) |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installable app, offline use |

## Credits and licences

- Pictures: [OpenMoji](https://openmoji.org), CC BY-SA 4.0
- Dictionary: Wiktionary data via `@langle/es-en` and `@langle/es`, CC BY-SA 4.0; word frequencies from FrequencyWords, CC BY-SA 4.0; plurals made by rule
- Fonts: Inter and Space Grotesk, SIL Open Font License
- Exercises, example sentences and dialogues were written for this app.
