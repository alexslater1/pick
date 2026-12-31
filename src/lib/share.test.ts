import { describe, expect, it } from "vitest";
import { readShare } from "./share.ts";

const LINK = "https://youtu.be/abc123DEF45?si=xYz_789";

function share(fields: Record<string, string>) {
  return readShare(`?${new URLSearchParams(fields)}`);
}

describe("readShare", () => {
  it("reads a link from the text, as Android sends it", () => {
    expect(share({ title: "Paper Boats tutorial", text: LINK })).toEqual({
      link: LINK,
      title: "Paper Boats tutorial",
    });
  });

  it.each(["title", "text", "url"])("finds a link in %s", (field) => {
    expect(share({ [field]: LINK })).toEqual({ link: LINK, title: null });
  });

  it("splits a title and link sent together", () => {
    expect(share({ text: `Paper Boats tutorial\n${LINK}` })).toEqual({
      link: LINK,
      title: "Paper Boats tutorial",
    });
  });

  it("keeps the title when there's no link", () => {
    expect(share({ title: "Paper Boats", text: "" })).toEqual({
      link: null,
      title: "Paper Boats",
    });
  });

  it("only accepts web links", () => {
    expect(share({ url: "javascript:alert(1)" })?.link).toBeNull();
  });

  it.each(["", "?", "?title=&text=&url=", "?other=1"])(
    "reads %j as nothing shared",
    (query) => {
      expect(readShare(query)).toBeNull();
    },
  );
});
