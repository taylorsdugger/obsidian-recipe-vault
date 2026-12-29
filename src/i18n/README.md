# Interface translations (i18n)

Recipe Vault uses a lightweight, zero-dependency translation system so the plugin UI can be localized into any language while keeping the bundle small.

By default, the **Interface language** setting follows Obsidian's own language and falls back to English for languages that aren't translated yet.

## Adding a new language

1. Copy `src/i18n/locales/en.ts` to `src/i18n/locales/<code>.ts` using its BCP-47 code (for example `es.ts`, `de.ts`, `fr.ts`, or `pt-BR.ts`).
2. Translate the values. Keep `{placeholder}` tokens (such as `{count}`, `{name}`, `{path}`) intact. Partial translations are supported — any missing key automatically falls back to English.
3. Register the new locale in `LOCALES` inside `src/i18n/index.ts` with its native display name (for example `"Español"` or `"Deutsch"`).
4. Run `npm test` and `npm run lint` to verify placeholder parity and code style.

## Recipe title cleanup words

If you also want imported recipe titles in your language to strip common filler words (like "easy" or "best"), see `packages/core/src/parse/title-words/README.md`.
