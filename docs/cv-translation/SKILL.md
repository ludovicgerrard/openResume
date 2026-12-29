---
name: cv-translation
description: Translate a CV into linked language variants. Use for translation, language variants or outdated-text detection.
---

# Translation
- A translation is a new linked document variant keeping the same section, entry and block IDs. Never overwrite the source, and never change IDs or layout during translation.
- Manual translation is always available offline. Providers sit behind one interface (batch translate, cancellation, error mapping, supported languages, offline/online classification); integrate one provider only after the core editor is stable (Phase 6, DECISIONS.md D-004). Local/offline providers are future candidates.
- Online providers need an explicit user action with clear disclosure of provider, destination and scope; send only selected blocks; store keys in OS secure storage, never in SQLite plaintext or project archives. Never silently upload CV data.
- Translate block by block (text segments), preserve bold, italic, links, lists and structure, validate the response, and show a proposal for the user to accept/edit before persisting. Save the source-block hash with the result.
- Statuses per block: missing, current, stale (source hash changed), manually-edited, pending, failed, reviewed. Manual corrections are never silently replaced; conflicts require confirmation. Cancellation/partial failure keeps successful results.
- Do not translate names, emails, URLs, dates or a user-editable glossary/protected terms (company and technology names) unless explicitly requested. Localise headings and date formats per language (BCP 47).

Done when: structure, formatting and links survive translation, a changed source marks only affected blocks stale, and a provider failure leaves all existing data unchanged.
