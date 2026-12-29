import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import ini from "ini";

function locateLinuxDirectory(): string {
  const userHomeDir = process.env.HOME || "";

  const homes = [
    path.join(userHomeDir, "snap/firefox/common", ".mozilla/firefox"),
    path.join(userHomeDir, "snap/firefox/common", ".config/mozilla/firefox"),
    path.join(userHomeDir, ".var/app/org.mozilla.firefox", ".mozilla/firefox"),
    path.join(
      userHomeDir,
      ".var/app/org.mozilla.firefox",
      ".config/mozilla/firefox",
    ),
  ];
  for (let i = 0; i < homes.length; i++) {
    const dir = homes[i];
    if (fs.existsSync(dir)) {
      return dir;
    }
  }
  const defaultLocation = path.join(userHomeDir, ".mozilla/firefox");

  if (fs.existsSync(defaultLocation)) {
    return defaultLocation;
  }

  const configDir = path.join(
    process.env.XDG_CONFIG_HOME || path.join(userHomeDir, ".config"),
    "mozilla/firefox",
  );

  if (!fs.existsSync(configDir)) {
    console.warn("detected firefox profile directory:", configDir, "not found");
  }

  return configDir;
}

export function locateUserDirectory(platform?: string): string {
  const plat = platform || os.platform();
  switch (plat) {
    case "darwin":
      return path.join(
        process.env.HOME || "",
        "/Library/Application Support/Firefox",
      );
    case "linux":
      return locateLinuxDirectory();
    case "win32":
      return path.join(process.env.APPDATA || "", "/Mozilla/Firefox");
    default:
      throw new Error(`unsupported platform ${plat}`);
  }
}

export class ProfileFinder {
  directory: string;
  hasReadProfiles: boolean;
  profiles: any[];

  static locateUserDirectory = locateUserDirectory;

  constructor(directory?: string) {
    this.directory = directory || ProfileFinder.locateUserDirectory();
    this.hasReadProfiles = false;
    this.profiles = [];
  }

  readProfiles(cb: (err: Error | null, profiles?: any[]) => void): void {
    if (this.hasReadProfiles) {
      cb(null, this.profiles);
      return;
    }
    fs.readFile(
      path.join(this.directory, "profiles.ini"),
      { encoding: "utf8" },
      (err, data) => {
        if (err) {
          cb(err);
          return;
        }
        Object.entries(ini.parse(data)).forEach(
          ([key, value]: [string, any]) => {
            if (typeof key === "string" && key.match(/^Profile/)) {
              this.profiles.push(value);
            }
          },
        );
        this.hasReadProfiles = true;
        cb(null, this.profiles);
      },
    );
  }

  getPath(
    name: string,
    cb?: (err: Error | null, path?: string) => void,
  ): string | undefined {
    const self = this;
    function findInProfiles(
      name: string,
      cb?: (err: Error | null, path?: string) => void,
    ): string | undefined {
      let pathFound: string | undefined;
      const found = self.profiles.find((profile: any) => profile.Name === name);
      if (found) {
        pathFound =
          found.IsRelative === "1" ||
          found.IsRelative === 1 ||
          found.IsRelative === true
            ? path.join(self.directory, found.Path)
            : found.Path;
      }
      cb?.(found ? null : new Error(`cannot find profile ${name}`), pathFound);
      return pathFound;
    }
    if (!this.hasReadProfiles) {
      this.readProfiles(() => {
        findInProfiles(name, cb);
      });
      return undefined;
    }
    return findInProfiles(name, cb);
  }
}

export default ProfileFinder;
