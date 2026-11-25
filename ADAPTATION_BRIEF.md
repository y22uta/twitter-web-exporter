# Adaptation brief (fork of prinsss/twitter-web-exporter, MIT)

Owner of the fork: y22uta. Purpose: export ONE X bookmark folder's posts in a form that can be handed to an AI assistant (Muse) for follow-up requests.

## Feature 1 — Bookmark folder capture (new module)
The existing `src/modules/bookmarks/` module intercepts GraphQL `Bookmarks` and stores tweets via `db.extAddTweets(ext.name, ...)`, registered in `src/main.tsx`.

Add a sibling module `src/modules/bookmark-folder/` that:
- Intercepts GraphQL requests whose URL matches `/graphql/.+/BookmarkFolderTimeline`.
- Parses `folder_id` from the request URL's `variables` parameter (JSON-encoded). If parsing fails, fall back to a single dataset named `BookmarkFolder`.
- Extracts tweets from the response. The response shape differs from Bookmarks: inspect `src/types` and `src/utils/api.ts` and handle the folder timeline shape (expected under `data.bookmark_collection_timeline.timeline.instructions`; code defensively for plausible variants). Reuse `extractDataFromResponse` and `extractTimelineTweet` as the bookmarks module does.
- Stores tweets under a per-folder dataset name, e.g. ext name `BookmarkFolder-<folder_id>`, so each folder appears as its own dataset in the existing UI.
- Registers the module in `src/main.tsx` next to BookmarksModule, following the existing pattern (Extension subclass, ExtensionType.TWEET, CommonModuleUI).

## Feature 2 — Markdown export for AI handoff
Extend the existing export flow (`src/utils/exporter.ts` and `src/components/modals/export-data.tsx`) with a new export format "Markdown" that works for any captured tweet dataset (especially the folder datasets). Format:

```
# X ブックマークフォルダ: <dataset/folder name>
- エクスポート日時: <ISO datetime>
- 件数: N

## 1. <author name> (@handle) — <datetime>
<full text>
- URL: https://x.com/<handle>/status/<id>
- リンク: <expanded external links, if any>
- 画像: <media URLs, if any>
- 引用: <quoted author> — <quoted text> (if any)
```

Use the fields available on the existing Tweet type; omit lines whose data is absent. Add i18n strings for the new format label in at least ja and en locale files, following the existing pattern in `src/i18n/locales/*/exporter.json`.

## Build & verify
- Install deps if needed (`bun install`) and run `bun run build` (tsc && vite build). Fix any type/build errors you introduce. Report the produced file(s) in dist/.
- Do not break existing modules or exports.

## Repo hygiene
- Work on a new branch `feat/folder-markdown-export` and commit the changes there with a descriptive message. Do NOT push.
- Keep the upstream LICENSE and attribution intact. Add a short "Fork additions" section to README.md describing the two features.
- When done, summarize: files changed, how folder capture works, the dist output path, and anything you could not verify.
