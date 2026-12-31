import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { searchRecordings } from "./musicbrainz.ts";

const PAPER_BOATS = {
  title: "Paper Boats",
  "artist-credit": [{ name: "The Tin Harbour" }],
};

describe("searchRecordings", () => {
  const request = vi.fn<typeof fetch>();
  const busy = async () => new Response("{}", { status: 503 });
  const found = async () => Response.json({ recordings: [PAPER_BOATS] });

  // One clock for every test, as the time of the next turn is remembered
  beforeAll(() => {
    vi.useFakeTimers();
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    vi.advanceTimersByTime(60_000);
    vi.stubGlobal("fetch", request);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  function search(signal = new AbortController().signal) {
    const result = searchRecordings("paper", signal);
    result.catch(() => {}); // each test checks it once the time has passed
    return result;
  }

  it("tries again while MusicBrainz is busy", async () => {
    request.mockImplementationOnce(busy).mockImplementationOnce(found);
    const result = search();
    await vi.advanceTimersByTimeAsync(1000);
    expect(request).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(await result).toEqual([PAPER_BOATS]);
  });

  it("keeps searches made together a second apart", async () => {
    request.mockImplementation(found);
    const both = Promise.all([search(), search()]);
    await vi.advanceTimersByTimeAsync(1000);
    expect(request).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(request).toHaveBeenCalledTimes(2);
    await both;
  });

  it("gives up after eight tries", async () => {
    request.mockImplementation(busy);
    const result = search();
    await vi.advanceTimersByTimeAsync(20_000);
    await expect(result).rejects.toThrow("503");
    expect(request).toHaveBeenCalledTimes(8);
  });

  it("doesn't repeat a request refused for another reason", async () => {
    request.mockImplementation(async () => new Response("", { status: 400 }));
    const result = search();
    await vi.advanceTimersByTimeAsync(20_000);
    await expect(result).rejects.toThrow("400");
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("stops trying once it's cancelled", async () => {
    request.mockImplementation(busy);
    const controller = new AbortController();
    const result = search(controller.signal);
    await vi.advanceTimersByTimeAsync(500);
    controller.abort();
    await vi.advanceTimersByTimeAsync(20_000);
    await expect(result).rejects.toThrow();
    expect(request).toHaveBeenCalledTimes(1);
  });
});
