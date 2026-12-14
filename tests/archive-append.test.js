import {
  ArchiveManager,
  mergeSearchIndex,
} from "../scripts/archive-manager.js";
import { runAutoTrim } from "../scripts/utils/auto-trim.js";

const entry = (id, timestamp) => ({ id, timestamp, type: "message" });

function flagged(flags) {
  return (scope, key) => (scope === "chat-trimmer" ? flags[key] : undefined);
}

function journalArchive(flags, pages = []) {
  const archive = {
    id: "journal-1",
    name: "Session 1",
    getFlag: jest.fn(flagged(flags)),
    pages: {
      contents: pages,
      get size() {
        return pages.length;
      },
      find: (fn) => pages.find(fn),
    },
    createEmbeddedDocuments: jest.fn(async () => []),
    update: jest.fn(async () => archive),
  };
  return archive;
}

const appended = {
  entries: [entry("new-1", 300)],
  originalMessageCount: 4,
  stats: { totalRolls: 2 },
  searchIndex: { keywords: ["goblin", "fire"], actors: ["Ezren"], scenes: [] },
};

beforeAll(() => {
  global.CONST.JOURNAL_ENTRY_PAGE_FORMATS = { HTML: 1 };
});

afterEach(() => {
  delete global.fetch;
  delete game.users;
});

describe("appending to a journal archive", () => {
  test("adds one page for the new entries and never rewrites the old ones", async () => {
    const summary = { id: "summary-page", name: "Summary" };
    const archive = journalArchive(
      {
        storageType: "journal",
        entries: [entry("old-1", 100), entry("old-2", 200)],
        originalMessageCount: 10,
        compressedEntryCount: 2,
        statistics: { totalRolls: 3 },
        searchIndex: { keywords: ["goblin"], actors: ["Ezren"], scenes: [] },
      },
      [summary, { id: "entries-page", name: "Archive Entries" }],
    );

    await new ArchiveManager().appendToArchive(archive, appended);

    const [type, [page]] = archive.createEmbeddedDocuments.mock.calls[0];
    expect(type).toBe("JournalEntryPage");
    expect(page.flags["chat-trimmer"].entries).toEqual(appended.entries);

    const update = archive.update.mock.calls[0][0];
    expect(update.flags["chat-trimmer"].entries).toBeUndefined();
    expect(update.flags["chat-trimmer"]).toMatchObject({
      originalMessageCount: 14,
      compressedEntryCount: 3,
      statistics: expect.objectContaining({ totalRolls: 5 }),
    });
    expect(update.flags["chat-trimmer"].searchIndex.keywords).toEqual([
      "goblin",
      "fire",
    ]);
    expect(update.pages).toEqual([
      { _id: "summary-page", "text.content": expect.stringContaining("14") },
    ]);
  });

  test("reads the original entries and every appended page in time order", async () => {
    const archive = journalArchive(
      { storageType: "journal", entries: [entry("a", 100), entry("c", 300)] },
      [
        { name: "Summary", getFlag: () => undefined },
        {
          name: "Archive Entries (2)",
          getFlag: flagged({ entries: [entry("b", 200)] }),
        },
      ],
    );

    const entries = await new ArchiveManager().getArchiveEntries(archive);

    expect(entries.map((e) => e.id)).toEqual(["a", "b", "c"]);
  });
});

describe("appending to an external archive", () => {
  test("uploads only the new entries as a part file and lists it in the index", async () => {
    const record = {
      id: "ext-1",
      name: "Session 1",
      storageType: "external",
      filePath: "worlds/test-world/chat-trimmer-archives/archive-1-abc.json",
      originalMessageCount: 10,
      compressedEntryCount: 2,
    };
    game.settings.get = jest.fn((scope, key) =>
      key === "archiveIndex" ? [record] : 0,
    );
    game.settings.set = jest.fn();
    const manager = new ArchiveManager();
    manager._saveToExternalFile = jest.fn(
      async (data, name) => `worlds/test-world/chat-trimmer-archives/${name}`,
    );
    const archive = {
      id: "ext-1",
      name: "Session 1",
      getFlag: flagged(record),
    };

    await manager.appendToArchive(archive, appended);

    expect(manager._saveToExternalFile).toHaveBeenCalledTimes(1);
    const [data, name] = manager._saveToExternalFile.mock.calls[0];
    expect(data).toEqual({ entries: appended.entries });
    expect(name).toMatch(/^archive-1-abc-part-.+\.json$/);
    const [savedIndex] = game.settings.set.mock.calls
      .find(([, key]) => key === "archiveIndex")
      .slice(2);
    expect(savedIndex[0]).toMatchObject({
      compressedEntryCount: 3,
      parts: [`worlds/test-world/chat-trimmer-archives/${name}`],
    });
  });

  test("reads the archive file plus its parts in time order", async () => {
    const files = {
      "main.json": { entries: [entry("a", 100), entry("c", 300)] },
      "part.json": { entries: [entry("b", 200)] },
    };
    global.fetch = jest.fn(async (path) => ({
      ok: true,
      json: async () => files[path],
    }));
    const archive = {
      getFlag: flagged({
        storageType: "external",
        filePath: "main.json",
        parts: ["part.json"],
      }),
    };

    const entries = await new ArchiveManager().getArchiveEntries(archive);

    expect(entries.map((e) => e.id)).toEqual(["a", "b", "c"]);
  });
});

describe("mergeSearchIndex", () => {
  test("keeps each keyword once", () => {
    expect(
      mergeSearchIndex({ keywords: ["a", "b"] }, { keywords: ["b", "c"] })
        .keywords,
    ).toEqual(["a", "b", "c"]);
  });
});

describe("runAutoTrim with two GMs", () => {
  test("only the active GM trims", async () => {
    const trimmer = { trim: jest.fn(async () => ({})) };
    game.users = { activeGM: { id: "other-gm" } };
    game.user.id = "me";

    await runAutoTrim(trimmer);

    expect(trimmer.trim).not.toHaveBeenCalled();
  });
});
