import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";

/**
 * Gives an activation code to every imported sample tutor (the 11 real-name
 * DECSAI/LSI tutors added by importTutorsCsv.ts) that doesn't have one yet, so
 * they can be activated and logged into like any other test account. Safe to
 * run more than once: an already-activated or already-coded tutor is skipped.
 *
 * Run from the server folder: npx tsx src/scripts/activateImportedTutors.ts
 */

function randomCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function main() {
  await connectDB();

  const tutors = await User.find({
    email: { $regex: /@fake\.tfestudio\.es$/ },
    isActivated: false,
  }).select("+activationCode");

  let given = 0;
  let skipped = 0;
  const results: { email: string; code: string }[] = [];

  for (const tutor of tutors) {
    if (tutor.activationCode) {
      skipped++;
      continue;
    }
    const code = randomCode();
    tutor.activationCode = code;
    await tutor.save();
    results.push({ email: tutor.email, code });
    given++;
  }

  console.log(`\nActivation codes given: ${given}. Already had one (skipped): ${skipped}.\n`);
  for (const r of results) {
    console.log(`${r.email} -> ${r.code}`);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error("Failed:", err);
  process.exit(1);
});