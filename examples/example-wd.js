import wd from "wd";
import FirefoxProfile from "../lib/firefox_profile.js";

(async () => {
  try {
    const fp = new FirefoxProfile();
    fp.setPreference("browser.startup.homepage", "http://saadtazi.com");
    fp.setPreference("browser.startup.page", 1);

    fp.updatePreferences();

    const zippedProfile = await fp.encoded();

    const browser = wd.remote(
      {
        protocol: "http:",
        hostname: "127.0.0.1",
        port: "4444",
      },
      "promiseChain",
    );

    await browser.init({
      browserName: "firefox",
      marionette: true,
      "moz:firefoxOptions": {
        profile: zippedProfile,
      },
    });

    await browser.get("http://en.wikipedia.org");
    console.log("here");
  } catch (err) {
    console.error("rrrrr::", err);
  }
})();
