import path from "node:path";

export const dest = new URL("dest-dir", import.meta.url);
export const brandNewProfile = {
  expectedZip: "UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==",
};
export const emptyProfile = {
  path: new URL("empty-profile", import.meta.url),
  zipExerpts: [
    "EMAAAAAAAAAAAAAAAAKAAAAZ",
    "WEMAAAAAAgAAAAAAAAAKAAAAAAAAAAAAAAAAAAAAAA",
    "AAAADoAAAAAAA==",
  ],
};
export const profileWithFirebug = {
  extensions: [new URL("extensions/firebug-2.0.6.xpi", import.meta.url)],
};
