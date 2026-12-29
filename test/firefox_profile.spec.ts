import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FirefoxProfile from "../lib/firefox_profile.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const destDir = path.join(__dirname, "dest-dir");
const brandNewProfileExpectedZip = "UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==";

beforeEach(() => {
  if (fs.existsSync(destDir)) {
    fs.rmSync(destDir, { recursive: true });
  }
  fs.mkdirSync(destDir, { recursive: true });
});

afterEach(() => {
  try {
    fs.rmSync(destDir, { recursive: true, force: true });
  } catch {
    // ignore cleanup failures
  }
});

describe("firefox_profile", () => {
  let fp: any;

  beforeEach(() => {
    fp = new FirefoxProfile({});
  });

  afterEach(async () => {
    if (fp?.deleteDir) {
      await fp.deleteDir();
    }
  });

  describe("#constructor", () => {
    it("without parameter, a temp folder will be created", () => {
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
    });

    it("with string parameter, lock files should not be copied over", () => {
      const fp = new FirefoxProfile(path.join(__dirname, "empty-profile"));
      expect(path.basename(fp.profileDir).slice(0, 5)).toBe("copy-");
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      [".parentlock", "lock", "parent.lock"].forEach((lockFile) => {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, "empty.file"))).toBe(true);
    });

    it("should copy the profile into destinationDirectory if specified", () => {
      const fp = new FirefoxProfile({
        profileDirectory: path.join(__dirname, "empty-profile"),
        destinationDirectory: destDir,
      });
      expect(fp.profileDir).toBe(destDir);
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      [".parentlock", "lock", "parent.lock"].forEach((lockFile) => {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, "empty.file"))).toBe(true);
    });
  });

  describe("#Firefox.copy", () => {
    it("should copy successfully using promise-first approach", async () => {
      const fp = await FirefoxProfile.copy(
        path.join(__dirname, "empty-profile"),
      );
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      [".parentlock", "lock", "parent.lock"].forEach((lockFile) => {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, "empty.file"))).toBe(true);
      await fp.deleteDir();
    });

    it("should return an error if no profileDirectory is provided (promise)", async () => {
      await expect(
        FirefoxProfile.copy({ noProfileDirectory: true }),
      ).rejects.toBeInstanceOf(Error);
    });

    it("should support callback-based usage", async () => {
      await new Promise<void>((resolve, reject) => {
        FirefoxProfile.copy(
          path.join(__dirname, "empty-profile"),
          (err, profile) => {
            try {
              expect(err).toBeNull();
              expect(profile).toBeDefined();
              profile?.deleteDir(() => resolve());
            } catch (e) {
              reject(e);
            }
          },
        );
      });
    });
  });

  describe("#Firefox.copyFromUserProfile", () => {
    it("should copy successfully using promise-first approach", async () => {
      const fp = await FirefoxProfile.copyFromUserProfile({
        userProfilePath: __dirname,
        name: "default",
      });
      expect(fs.statSync(fp.profileDir).isDirectory()).toBe(true);
      [".parentlock", "lock", "parent.lock"].forEach((lockFile) => {
        expect(fs.existsSync(path.join(fp.profileDir, lockFile))).toBe(false);
      });
      expect(fs.existsSync(path.join(fp.profileDir, "empty.file"))).toBe(true);
      await fp.deleteDir();
    });

    it("should support callback-based usage", async () => {
      await new Promise<void>((resolve, reject) => {
        FirefoxProfile.copyFromUserProfile(
          { userProfilePath: __dirname, name: "default" },
          (err, profile) => {
            try {
              expect(err).toBeNull();
              expect(profile).toBeDefined();
              profile?.deleteDir(() => resolve());
            } catch (e) {
              reject(e);
            }
          },
        );
      });
    });
  });

  describe("#setPreference", () => {
    it("should correctly store string values", () => {
      fp.setPreference("test.string.value", "test string value");
      expect(fp.defaultPreferences).toHaveProperty(
        "test.string.value",
        '"test string value"',
      );
    });

    it("should correctly store boolean values", () => {
      fp.setPreference("test.true.boolean", true);
      expect(fp.defaultPreferences).toHaveProperty("test.true.boolean", "true");
    });
  });

  describe("#setProxy", () => {
    it("should allow to set manual proxy", () => {
      fp.setProxy({
        proxyType: "manual",
        httpProxy: "http-proxy-server:8080",
      });
      expect(fp.defaultPreferences).toHaveProperty("network.proxy.type", "1");
      expect(fp.defaultPreferences).toHaveProperty(
        "network.proxy.http",
        '"http-proxy-server"',
      );
    });
  });

  describe("#encoded", () => {
    let spy: any;

    beforeEach(() => {
      spy = vi.spyOn(fp, "updatePreferences");
    });
    afterEach(() => {
      spy.mockRestore();
    });

    it("should work with a brand new profile (promise)", async () => {
      const zippedProfileString = await fp.encoded();
      expect(zippedProfileString).toEqual(brandNewProfileExpectedZip);
    });

    it("should support callback-based usage", async () => {
      await new Promise<void>((resolve, reject) => {
        fp.encoded((err: any, base64: string) => {
          try {
            expect(err).toBeNull();
            expect(base64).toEqual(brandNewProfileExpectedZip);
            resolve();
          } catch (e) {
            reject(e);
          }
        });
      });
    });
  });

  describe("#_addonDetails", () => {
    const getAddonDetails = (p: string) => fp._addonDetails(p);

    it("should correctly retrieve addon details", async () => {
      const extDetails: any = await new Promise((resolve) =>
        fp._addonDetails(
          path.join(__dirname, "extensions/test.no-namespace-template.xpi"),
          (err: any, d: any) => resolve(d),
        ),
      );
      expect(extDetails.id).toBe("no-namespace@test.test");
    });
  });

  describe("#addExtension", () => {
    it("should unzip extensions in profile folder", async () => {
      await fp.addExtension(
        path.join(__dirname, "extensions/png-extension.xpi"),
      );
      const extensionDir = path.join(
        fp.profileDir,
        "extensions",
        "id@test.test",
      );
      expect(fs.statSync(extensionDir).isDirectory()).toBe(true);
    });

    it("should support callback-based usage", async () => {
      await new Promise<void>((resolve, reject) => {
        fp.addExtension(
          path.join(__dirname, "extensions/png-extension.xpi"),
          (err: any, details: any) => {
            try {
              expect(err).toBeNull();
              expect(details.id).toBe("id@test.test");
              resolve();
            } catch (e) {
              reject(e);
            }
          },
        );
      });
    });
  });

  describe("#deleteDir", () => {
    it("should delete profile dir", async () => {
      expect(fs.existsSync(fp.path())).toBe(true);
      await fp.deleteDir();
      expect(fs.existsSync(fp.path())).toBe(false);
    });
  });
});
