var FirefoxProfile;
try {
	FirefoxProfile = require("../lib/firefox_profile");
} catch (_e) {
	FirefoxProfile = require("firefox-profile");
}

var t = new FirefoxProfile.Finder();
t.readProfiles(() => {
	console.log(t.profiles);
	console.log(">> ", t.getPath("default"));
	console.log(">> ", t.getPath("test-ext-user"));
});
