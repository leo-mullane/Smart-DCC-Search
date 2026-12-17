# Smart DCC search prototype: requirements

Source: ClerksWell, *Website Search Review: Smart DCC* (December 2026), and ClerksWell's standard search capability set.
Every requirement is tagged in the code, so `grep -rn "R14" src/` shows where it is met.

## Priority one: understanding the question
| ID | Requirement | Review |
|----|-------------|--------|
| R06 | Synonyms and abbreviations as a managed list; results say when one was used | P1 |
| R07 | Spelling correction from the site's vocabulary, with "search for the original instead" | P1 |
| R08 | A useful empty-results page: correction, remove filters, widen scope, Document Centre, Consultations, Contact us | P1 |
| R09 | Partial-word matching ("smets" finds SMETS1); terms of 3 characters or fewer match whole words; plurals and variant spellings | P1 |

## Priority one: ranking
| ID | Requirement | Review |
|----|-------------|--------|
| R03 | Rank by type of content: key pages, pages, consultations, news/events, documents | P1 |
| R04 | Contracts weighted down unless the search is plainly for a contract (reference, supplier, contract words) | P1 |
| R05 | Title matches weighted; bonus for exact and leading title matches | P1 |
| R10 | Reference lookup: DCCT contract references (also by number alone) and regulatory years | Existing strength, kept |
| R11 | Promoted results for named searches | P1 |
| R12 | Exact duplicates collapsed | P1 |

## Priority one: the Document Centre
| ID | Requirement | Review |
|----|-------------|--------|
| R13 | Document Centre search box beside the results; documents-only scope shown as a removable chip | P1 |
| R14 | Combinable filters with live counts: document type, topic, audience, year, regulatory year, format; today's categories kept as routes into them | P1 + taxonomy |
| R15 | File format, size and page count on every document result | P1 |
| R16 | Display titles cleaned of extensions, copy numbers and markers; redaction shown as a label | P1 |
| R17 | Archived documents hidden unless asked for | Existing strength, kept |

## Priority two
| ID | Requirement | Review |
|----|-------------|--------|
| R18 | Suggestions while typing: references, topics and types, key pages, then documents; understands abbreviations | P2 |
| R19 | Full-text document search; result shows the matching page and opens the PDF at it | P2 |
| R20 | Consultations: status tabs with counts, plus programme (topic) and year filters | P2 |
| R21 | All search state in the page address; copy link | P2 |
| R22 | Clearer results: type label, date, highlighted snippet | P2 |
| R23 | Separate contracts search | P2 |
| R32 | Explore this subject: topics shared by the top results, each opening everything on that topic, with consultations one click away | P2 (added to match the project rationale's aim of discovering related content) |

## Global and technical
| ID | Requirement |
|----|-------------|
| R01 | One unified index across pages, documents, consultations, news and events |
| R02 | Every search box (header, home, Document Centre, Consultations, contracts) calls the same search |
| R24 | Type tabs with counts that stay accurate while filtered |
| R25 | Sort: relevance, newest, oldest, A–Z, Z–A; undated items last on date sorts |
| R26 | Browse view with counts before anything is typed |
| R27 | Advanced search builder with live count and plain-English readout, pre-filled from current results |
| R28 | Ranking, synonyms, references, facets, promoted results and title clean-up held in one CONFIG, shown on a configuration page |
| R29 | Accessibility: keyboard operable, visible focus, counts announced, works at 320px |
| R30 | Filters always to the left of the results; year as a range slider with per-year counts (Smart DCC feedback, Dec 2026) |
| R31 | Filters fold into a panel on a phone |

Out of scope (SoW): AI, semantic or conversational search; OCR; content and metadata remediation.
