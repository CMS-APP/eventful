const { setGlobalOptions } = require("firebase-functions/v2/options");
const admin = require("firebase-admin");

setGlobalOptions({ region: "europe-west2" });

admin.initializeApp();
