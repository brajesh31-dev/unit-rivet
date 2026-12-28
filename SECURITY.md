# Security and privacy

Unit Rivet is static and local, without accounts, backend, analytics, cookies, persistent storage, uploads, file importer, exports, credentials, device data or external submission. The sole dynamic runtime request reads fixed same-origin catalogue.json. Inputs are bounded decimal strings and predefined units; users should use invented non-sensitive values only. Input and results remain in memory. Browser extensions, hosting or browser infrastructure may keep information outside application control; local processing does not guarantee confidentiality. External source links require intentional visitor activation.

The model validates input format, exact factor definitions and dimensions; it rejects invalid targets and zero denominators. It uses BigInt arithmetic and no arbitrary formula evaluation. The renderer uses explicit DOM/textContent, not unchecked HTML injection. CSP constrains scripts, styles, images and connections to self, denies object embedding, base changes and form submissions. These measures do not guarantee security against a compromised origin or browser.

Use a verified private reporting channel for reproducible security concerns where available. Provide the affected path and safe invented values, not private documents, credentials, real measurement records or exploit disclosures in public. No bounty or response interval is promised.
