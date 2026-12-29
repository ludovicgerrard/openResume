---
name: cv-translation
description: Translate a CV into linked language variants. Use for translation, language variants or outdated-text detection.
---

# Translation
- A translation is a new linked resume keeping the same section and entry IDs. Never overwrite the source.
- Put providers behind one interface. Default to local (LibreTranslate or an Ollama model). Cloud providers need explicit consent, because a CV is personal data.
- Translate block by block and preserve bold, italic, links and lists.
- Do not translate names, emails, URLs or a user-editable glossary (company and technology names).
- Store a hash of each source block; mark translations outdated when it changes. Never silently replace manual corrections.
- The user reviews before accepting. Localise headings and date formats.

Done when: structure and links survive, and a provider failure leaves data unchanged.
