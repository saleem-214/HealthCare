/**
 * Import function triggers from their respective submodules:
 *
 * const {onCall} = require("firebase-functions/v2/https");
 * const {onDocumentWritten} = require("firebase-functions/v2/firestore");
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

//const {setGlobalOptions} = require("firebase-functions");
//const {onRequest} = require("firebase-functions/https");
//const logger = require("firebase-functions/logger");

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
//setGlobalOptions({ maxInstances: 10 });

// Create and deploy your first functions
// https://firebase.google.com/docs/functions/get-started

// exports.helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });
const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();
const messaging = admin.messaging();

// Scheduled function every 1 minute
exports.sendMedicationReminders = functions.pubsub.schedule("* * * * *").onRun(async (context) => {
  const now = new Date();
  const currentDate = now.toISOString().split("T")[0];
  const currentTime = now.toTimeString().slice(0, 5); // "HH:MM"

  const medsSnapshot = await db.collection("medications")
    .where("date", "==", currentDate)
    .where("time", "==", currentTime)
    .where("taken", "==", false)
    .get();

  if (medsSnapshot.empty) {
    console.log("No due medications at this time.");
    return null;
  }

  const reminders = [];

  for (const doc of medsSnapshot.docs) {
    const data = doc.data();
    const uid = data.patientUid;

    const tokenDoc = await db.collection("patient-tokens").doc(uid).get();
    if (!tokenDoc.exists) continue;

    const token = tokenDoc.data().token;

    const message = {
      notification: {
        title: "💊 Medication Reminder",
        body: `Time to take ${data.medicationName} (${data.dosage})`
      },
      token: token
    };

    reminders.push(messaging.send(message));
  }

  await Promise.all(reminders);
  console.log(`✅ Sent ${reminders.length} reminders`);
  return null;
});
