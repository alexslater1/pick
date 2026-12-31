import { describe, expect, it } from "vitest";
import { addHash, editHash, parseRoute } from "./route.ts";

describe("parseRoute", () => {
  it("reads the login screen", () => {
    expect(parseRoute("#/login")).toEqual({ screen: "login" });
  });

  it("reads an empty form", () => {
    expect(parseRoute("#/add")).toEqual({ screen: "add", link: "", title: "" });
  });

  it("reads back what was shared", () => {
    const link = "https://www.youtube.com/watch?v=abc123DEF45&t=10#top";
    const title = "Rock & Roll? 100% #1";
    expect(parseRoute(addHash({ link, title }))).toEqual({
      screen: "add",
      link,
      title,
    });
    expect(parseRoute(addHash({ link, title: null }))).toEqual({
      screen: "add",
      link,
      title: "",
    });
  });

  it("reads which song to edit", () => {
    expect(parseRoute(editHash(12))).toEqual({ screen: "edit", id: 12 });
  });

  it.each(["", "#", "#/", "#/other", "#login", "#/edit", "#/edit/x"])(
    "reads %j as the list",
    (hash) => {
      expect(parseRoute(hash)).toEqual({ screen: "list" });
    },
  );
});
