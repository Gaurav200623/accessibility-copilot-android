/**
 * Adds the permissions the app needs to the generated Android project. Safe to run repeatedly.
 * Run automatically by `npm run android:build`.
 */
import fs from 'node:fs';
import path from 'node:path';

const manifest = path.resolve('android/app/src/main/AndroidManifest.xml');
if (!fs.existsSync(manifest)) {
  console.error('android/ folder not found. Run: npx cap add android');
  process.exit(1);
}

let xml = fs.readFileSync(manifest, 'utf8');
const lines = [
  '<uses-permission android:name="android.permission.INTERNET" />',
  '<uses-permission android:name="android.permission.CAMERA" />',
  '<uses-permission android:name="android.permission.RECORD_AUDIO" />',
  '<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />',
  '<uses-feature android:name="android.hardware.camera" android:required="false" />',
  '<uses-feature android:name="android.hardware.microphone" android:required="false" />',
];
const missing = lines.filter((l) => !xml.includes(l.match(/android:name="([^"]+)"/)[1]));
if (missing.length) {
  xml = xml.replace('</manifest>', `    ${missing.join('\n    ')}\n</manifest>`);
  fs.writeFileSync(manifest, xml);
  console.log(`Added ${missing.length} manifest entries.`);
} else {
  console.log('Manifest already has the required permissions.');
}
