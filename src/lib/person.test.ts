import { describe, expect, it } from "vitest";
import { askedUsername, personAddress } from "./person.ts";

describe("askedUsername", () => {
  it("reads the username from the address", () => {
    expect(askedUsername("?user=mara-q")).toBe("mara-q");
  });

  it("ignores capitals, as usernames have none", () => {
    expect(askedUsername("?user=Mara-Q")).toBe("mara-q");
  });

  it.each(["", "?user=", "?title=Lanterns"])("finds none in %j", (query) => {
    expect(askedUsername(query)).toBeNull();
  });

  it("reads back the address of a person's page", () => {
    const address = personAddress({
      id: "1",
      username: "mara_q",
      name: "Mara",
    });
    expect(askedUsername(address.slice(2))).toBe("mara_q");
  });
});
