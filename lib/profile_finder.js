import os from 'os';
import fs from 'fs';
import path from 'path';
import ini from 'ini';
function locateLinuxDirectory() {
    const userHomeDir = process.env.HOME || '';
    const homes = [
        path.join(userHomeDir, 'snap/firefox/common', '.mozilla/firefox'),
        path.join(userHomeDir, 'snap/firefox/common', '.config/mozilla/firefox'),
        path.join(userHomeDir, '.var/app/org.mozilla.firefox', '.mozilla/firefox'),
        path.join(userHomeDir, '.var/app/org.mozilla.firefox', '.config/mozilla/firefox'),
    ];
    for (let i = 0; i < homes.length; i++) {
        const dir = homes[i];
        if (fs.existsSync(dir)) {
            return dir;
        }
    }
    const defaultLocation = path.join(userHomeDir, '.mozilla/firefox');
    if (fs.existsSync(defaultLocation)) {
        return defaultLocation;
    }
    const configDir = path.join(process.env.XDG_CONFIG_HOME || path.join(userHomeDir, '.config'), 'mozilla/firefox');
    if (!fs.existsSync(configDir)) {
        console.warn('detected firefox profile directory:', configDir, 'not found');
    }
    return configDir;
}
export function locateUserDirectory(platform) {
    const plat = platform || os.platform();
    switch (plat) {
        case 'darwin':
            return path.join(process.env.HOME || '', '/Library/Application Support/Firefox');
        case 'linux':
            return locateLinuxDirectory();
        case 'win32':
            return path.join(process.env.APPDATA || '', '/Mozilla/Firefox');
        default:
            throw new Error('unsupported platform ' + plat);
    }
}
export class ProfileFinder {
    directory;
    hasReadProfiles;
    profiles;
    static locateUserDirectory = locateUserDirectory;
    constructor(directory) {
        this.directory = directory || ProfileFinder.locateUserDirectory();
        this.hasReadProfiles = false;
        this.profiles = [];
    }
    readProfiles(cb) {
        if (this.hasReadProfiles) {
            cb(null, this.profiles);
            return;
        }
        const self = this;
        fs.readFile(path.join(this.directory, 'profiles.ini'), { encoding: 'utf8' }, function (err, data) {
            if (err) {
                cb(err);
                return;
            }
            Object.entries(ini.parse(data)).forEach(function ([key, value]) {
                if (typeof key === 'string' && key.match(/^Profile/)) {
                    self.profiles.push(value);
                }
            });
            self.hasReadProfiles = true;
            cb(null, self.profiles);
        });
    }
    getPath(name, cb) {
        const self = this;
        function findInProfiles(name, cb) {
            let pathFound;
            const found = self.profiles.find(function (profile) {
                return profile.Name === name;
            });
            if (found) {
                pathFound = found.IsRelative === '1' || found.IsRelative === 1 || found.IsRelative === true
                    ? path.join(self.directory, found.Path)
                    : found.Path;
            }
            cb &&
                cb(found ? null : new Error('cannot find profile ' + name), pathFound);
            return pathFound;
        }
        if (!this.hasReadProfiles) {
            this.readProfiles(function () {
                findInProfiles(name, cb);
            });
            return undefined;
        }
        return findInProfiles(name, cb);
    }
}
export default ProfileFinder;
//# sourceMappingURL=profile_finder.js.map