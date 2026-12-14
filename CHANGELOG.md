# Changelog

All notable changes to the Chat Trimmer & Summarizer module will be documented in this file.

## [2.3.4] - 2026-12-14

### Performance

- **Trimming no longer gets slower as the session goes on.** Each trim adds its own page (or file, with external storage) to the archive instead of rewriting the whole archive, and search keywords are kept once. Older archives still open as before.
- **Only the active GM trims**, so with two GMs online messages are archived once.
- **The archive viewer** no longer re-fetches and rebuilds every entry on each click.

## [2.3.3] - 2026-12-02

### Fixed

- Starting a new session no longer shows (or uses) the wrong session number. The next number now skips past every archived session, and renumbering the current session in the archive viewer also updates the live session counter, so a new session can no longer land in an existing archive.
- The archive viewer's entry list is no longer squeezed off-screen. The filter, NPC and search controls now share one compact row, and the session summary is capped to part of the window with its own scrollbar, so the entry list and its scrollbar stay reachable without enlarging the window.

## [2.3.2] - 2026-11-22

### Changed

- Auto-trim now runs silently, like combat turn cleanup and message lifetimes. In message-count mode it could fire every few messages during busy combats, showing a distracting progress notification each time. Trim All and new-session archiving still show their progress bar.

## [2.3.1] - 2026-11-22

### Fixed

- Trimming no longer fails with "ChatMessage ... does not exist" when a message is deleted elsewhere (another module, a user, or Clear Chat Log) while the trim runs. Messages already gone are skipped, and the rest are still removed, so the trim no longer stops partway and leaves already-archived messages in chat.

## [2.3.0] - 2026-11-19

### Added

- Message Lifetimes: give each message type (player OOC chat, IC speech, rolls, combat rolls, spell/ability cards, GM messages, whispers) its own lifetime in minutes. Expired messages are archived and removed. Time only counts while the world is running; player OOC chat defaults to 15 minutes, everything else is kept.
- Progress bar for Trim All, new-session archiving, and auto-trim: shows analyzing, saving, and a live count while messages are removed.
- Campaign Stats: a chart button in the archive viewer opens per-character leaderboards (rolls, nat 20s, nat 1s, crits, damage dealt) for the whole campaign or one session, with highlights and rolls-per-session bars. GM and NPC rolls are grouped into one row. Exact for sessions archived from this version on; older sessions are marked partial.
- Skill Check Clustering: checks of the same skill rolled within 2 minutes of each other (for example, everyone rolling Perception) are archived as one entry such as "Perception ×4 — Valeros 25 ✓✓, Kyra 21 ✓, …", expandable to each roll. On by default; toggle in settings.
- Dialogue Threads: runs of in-character speech and emotes (3+ lines, each within 5 minutes) are archived as one conversation entry listing the speakers, expandable to each line. Rolls break a thread; OOC chat does not. On by default.
- NPC Tracking: session summaries list the NPCs met (lines spoken, first appearance), conversations are tagged and searchable by NPC, and the archive viewer has an NPC filter. NPCs are speakers whose actor has no player owner, or the GM speaking under a token alias.
- Better archive search: matches speakers, NPCs, conversation and cluster lines, and keywords, not only the visible summary. All words must appear in any order; use quotes for an exact phrase. An All sessions checkbox searches the whole campaign and labels each result with its session.

### Changed

- Keywords now capture whole proper names, spell/item/action names, attack targets, and scenes, and no longer include generic words such as "attack" or "find" that matched nearly every entry.
- Trimming now removes messages 10 at a time with short pauses (like Clear Chat Log) instead of in one request, reducing stalls on large trims.

## [2.2.0] - 2026-11-18

### Added

- Combat Turn Cleanup: when the combat tracker advances, archive and remove attack rolls, saving throws, damage rolls, and HP change cards older than one full round, keeping spell, ability, and item cards and GM whispers. Each message kind is selectable in settings.

## [2.1.1] - 2026-10-12

### Fixed

- Reduce long game stalls when using Foundry's Clear Chat Log button by deleting 10 messages per batch with short pauses between batches. Keep the normal confirmation and document permissions, and preserve messages posted after cleanup starts.
- Keep chat toolbar controls visible and clickable in narrow sidebars and popout windows, including alongside other modules' buttons.

### Tests

- Add cleanup regressions for batching, cancellation, concurrent clicks, failed deletions, and messages posted during cleanup.
- Add browser layout regressions for GM and player chat controls; run them in release CI.

## [2.1.0] - 2026-10-10

### Added

- Set the current session number directly from the Chat Trimmer context menu.
- Edit archived session numbers from the archive viewer. Updates every segment of the selected session and rejects numbers used by another archived session.
- Optional automatic archiving of all remaining chat before starting a new session, including messages normally retained by Messages to Keep.
- Hide archives from players setting, enabled by default, with GM-only archive viewer access and lookup. External JSON files remain accessible by URL; sensitive archives require unshared Journal storage.

### Fixed

- Ending a session through the setup prompt now advances both the session number and name, resets the start time, and follows the automatic session archiving setting.
- Starting a new session follows the configured current session number instead of overriding it with the highest archive number.
- Failed archive reads or uploads no longer allow trimming to delete source messages or advance the session as if archiving succeeded.
- New external archive files use unique names to prevent overwriting archives after session renumbering.
- Player archive access respects journal visibility; viewer management controls are restricted to GMs and cached viewer entries are cleared when access changes.

## [2.0.1] - 2026-04-22

### Fixed

- **Archive viewer scroll preservation**:
  - Fixed expanding archive entries jumping scrollbar back to top
  - Scroll position is now preserved against the actual active scroll container during viewer re-render

- **Original message viewer presentation**:
  - Tightened original-message dialog layout to better match normal chat-card width
  - Improved message centering and header alignment to reduce stretched/janky card rendering

## [2.0.0] - 2026-04-22

### Added

- **Encounter-safe auto-trim option**: Added a new setting to disable automatic trimming during active encounters
  - Prevents mid-combat auto-archive from deleting source chat messages while players still use popped-out spell or action cards
  - Manual trimming still works when this safeguard is enabled

- **Regression test coverage**:
  - Added tests for encounter auto-trim suppression
  - Added tests for key event entry linking
  - Added tests for damage message labeling
  - Added tests for archive viewer expandable entry rendering

### Fixed

- **Original message viewer rendering**:
  - Reworked message viewer scoping to avoid aggressive CSS overrides breaking chat card layout
  - Fixed header placement issues in archived/original message popouts
  - Preserved native styling more reliably for traits, roll buttons, damage types, and inline content

- **Key event navigation**:
  - Generated key events now keep a valid `entryId` reference
  - Fixed "entry not found" warnings when opening key event damage rolls or reduced-to-0-HP events

- **Monks Combat Details compatibility**:
  - Filtered round/turn marker messages out of key events
  - Prevents round separators from showing as clickable key events with missing original-message warnings

- **Damage message categorization**:
  - Fixed PF2e damage application / "Damage Taken" style messages being displayed as spell casts
  - Damage summaries now render with damage-oriented labels instead of spell-only labels

- **Collapsed archive entry expansion**:
  - Restored expandable archive entries in the viewer UI
  - Added rendered detail sections and sub-entry display for clustered/archived content

### Changed

- **Compatibility**:
  - Updated package version to `2.0.0`
  - Verified compatibility updated for Foundry VTT v14 while keeping minimum compatibility at v13

## [1.0.6] - 2026-02-12

### Fixed

- **CSS Namespace Conflicts**: Fixed archive viewer CSS selectors that were causing conflicts with Foundry VTT's chat interface
  - Namespaced `.message-header` selector under `.original-messages-dialog` to prevent chat header styling conflicts
  - Namespaced `.message-list`, `.original-message`, `.timestamp`, `.message-content` selectors
  - Namespaced `.chat-message-wrapper` selector
  - All archive viewer CSS is now properly scoped to prevent global conflicts

## [1.0.5] - 2026-01-28

### Changed

- Attempt to fix forge issues

## [1.0.4] - 2026-01-28

### Changed

- Remove jQuery usage; use native DOM/events

### Fixed

- Original Message: sender/flavor labels no longer white-on-light

## [1.0.0] - 2026-01-19

### Added

- Initial release of Chat Trimmer & Summarizer
- Combat encounter detection and compression algorithm
- Message classification system (combat, dialogue, rolls, items, system, OOC, critical)
- Archive management system using Journal Entries
- Archive Viewer application with search and filter capabilities
- Manual trim button in chat interface
- Auto-trim functionality based on message count and time thresholds
- Settings panel for configuring compression behavior
- Statistics tracking (compression ratio, combat count, damage, etc.)
- Original message viewing from summaries
- Handlebars templates for archive display
- Full styling for archive viewer and settings
- Console API for programmatic access
- Support for Foundry VTT v11, v12, v13

### Features

- Algorithm-based pattern recognition (no LLM required)
- 80-90% compression ratio
- Searchable archives
- Session-based organization
- Critical message preservation
- Item transfer tracking
- Combat round-by-round breakdown
- Key moment extraction
- Participant tracking

### Technical

- ES Module architecture
- Async/await pattern for smooth performance
- Background processing support
- Efficient data storage using flags
- Comprehensive error handling

## [1.0.1] - 2026-01-25

### Added

- **System Category**: Added new "System" category filter to replace confusing "all/unknown" entries
  - System messages (notifications, round handlers, etc.) now properly categorized
  - Added visual styling with gray border for system entries
  - Localization support added for System category

- **Key Events Enhancements**:
  - Key events are now clickable to view original messages
  - Critical success/failure indicators automatically added to event text
  - Color-coded visual styling (green for successes, red for failures)
  - Filtered out gibberish/empty events (minimum 5 characters required)
  - Bold text styling for critical events

- **Participants List Improvements**:
  - Participants now sorted with Players first, then NPCs alphabetically
  - Added scrollable container with max-height of 200px
  - Custom scrollbar styling for better aesthetics

- **Check Request Formatting**:
  - `@Check[skill|dc:X]` syntax now displays as "Skill Check Request" with dice icon
  - Better readability for skill check messages in archives

### Fixed

- **Original Message Dialog Text Contrast**: Completely resolved white-on-white text visibility issue
  - Implemented ultra-aggressive CSS approach: force all text to dark by default
  - Selectively restore light text only on confirmed dark background elements (tags, badges, buttons)
  - Override all inline color styles that could cause white text (including rgba formats)
  - Better visibility for dice rolls, results, formulas, and check elements
  - Enhanced styling for PF2e-specific elements with proper contrast
  - Added comprehensive targeting of card elements (card, message-card, chat-card)
  - Explicit dark text rules for all card child elements (span, div, p, label, strong, em)
  - Special handling for degree-of-success, DC, and result elements
  - Fixed trait badges showing black text on black backgrounds by excluding them from dark text rules
  - Trait/badge/tag child elements now properly maintain light text on dark backgrounds
  - Excluded flavor-text elements (which have dark backgrounds) from forced dark text rules
  - Added comprehensive :not() exclusions to prevent traits/badges/tags from being forced dark
  - Flavor text elements forced to light text (#f0f0f0) while respecting native backgrounds
  - Message sender elements explicitly set to dark text to prevent white-on-white issues
  - Portrait images and containers fully transparent - no backgrounds or filters applied
  - Uses CSS :has() selector to ensure all image wrapper elements are transparent
  - Excluded flavor-text from inline color style overrides to prevent white text being forced dark
  - Added dark semi-transparent background to flavor text for guaranteed contrast
  - Enhanced portrait container transparency rules to target all child elements and wrappers

- **Trade Message Categorization**: Trade/merchant messages no longer incorrectly appear under "Emotes"
  - Added detection for trade patterns (sells, buys, merchant)
  - Trade messages now properly categorized under "Items"
  - Improved item transfer detection

- **Critical Miss Detection**: "Critical Miss" events now properly detected and styled with red coloring
  - Added "critical miss" to failure detection keywords (previously only detected "critical fail" and "fumble")
  - Critical misses now get proper eventType classification as "critical-failure"
  - Consistent styling with critical successes (same structure, red vs green colors)

### Improved

- **Auto-Trim System**:
  - Added new "Automatic Trim Method" dropdown setting for clearer UX
  - Choose between: Disabled (manual only), By Message Count, or By Time Elapsed
  - Removed 50-message minimum requirement for time-based auto-trim
  - Added "Pause Timer When Game Paused" setting for time-based trimming
  - Time-based trimming can use real-world time or respect game pause state
  - Default: timer continues regardless of pause (real-world time)
  - Default method set to "Disabled" (manual trim only)
  - Better logging to show which method triggered the auto-trim

- **Message Categorization System**:
  - Enhanced detection of trade/sell/buy messages
  - Better handling of EMOTE-style messages that should be Items
  - More accurate keyword matching for item transfers

- **Visual Polish**:
  - Improved CSS for key events hover states
  - Better color contrast for critical events
  - Consistent styling across all category types

- **Combat and Action Formatting**:
  - Strike/attack displays now include the actor's name (e.g., "Calder: Longsword Strike → Flint")
  - Weapon/strike type extraction from multiple sources (flags, flavor text)
  - Parses flavor text to extract weapon name when not in flags
  - Strips HTML tags from flavor text before parsing to prevent HTML leakage in key events
  - Improved regex pattern to match weapon name after last colon in flavor text (more flexible)
  - Validates extracted weapon names (length < 30 chars, no sentence-ending periods)
  - Automatically appends "Strike" suffix if not already present in extracted name
  - Damage roll displays now include the actor's name
  - Spell cast displays now include the caster's name
  - Skill check/roll displays now include the actor's name
  - More informative combat log entries showing who performed each action with what weapon

### Technical

- Added `eventType` field to key events for CSS styling
- Improved participant detection using `actor.hasPlayerOwner`
- Enhanced message parsing with regex for check requests
- Better text sanitization with emoji filtering
- Added `autoTrimMethod` setting replacing old boolean `autoTrimEnable`
- Added `pauseTimerWithGame` setting to control time-based trim behavior during pause
- Time-based trimming checks `game.paused` state when pause setting is enabled
- Hidden unused settings (Dialogue Compression, Skill Check Clustering, Preserve Item Transfers) until features are implemented
- Added `ChatTrimmer.debugStyles()` console utility for diagnosing CSS issues in Original Message dialogs
  - Click-to-inspect functionality logs computed styles, backgrounds, and CSS class matches
  - Helps identify text contrast issues and conflicting CSS rules

## [Unreleased]

### Planned for Phase 4

- Export to PDF/JSON/TXT
- Undo operation
- Custom compression rules
- Archive retention policies
- Advanced search with regex
- Multi-language support
