import { describe, expect, it } from "vitest";
import { parseRoute } from "./route.ts";

describe("parseRoute", () => {
  it("reads the login screen", () => {
    expect(parseRoute("#/login")).toBe("login");
  });

  it.each(["", "#", "#/", "#/other", "#login"])(
    "reads %j as the list",
    (hash) => {
      expect(parseRoute(hash)).toBe("list");
    },
  );
});
