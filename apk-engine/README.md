# Sokara APK engine

Private, opt-in Android APK inspection and controlled rebuild service for APKs you own or are authorized to modify. This service does not execute APKs, upload them to third parties, or recover original signing keys.

## Capabilities

- APK ZIP structure and expansion limits.
- AAPT manifest metadata and permissions.
- SHA-256 and cryptographic signature verification with apksigner.
- JADX reconstructed Java and Apktool Smali/resources.
- Export decoded source and report as ZIP.
- Apply explicit complete-file edits to existing decoded text files.
- Rebuild with Apktool, align with zipalign, sign with an authorized key, verify signature.
- No native-code decompilation or original source recovery; JADX output is approximate.
- Java source is for inspection; rebuild edits must target decoded Smali/XML/resources.
- No automated AI agent is included: an AI client must prepare complete edited file contents and submit them.

## Build and run

docker build -t sokara-apk-engine ./apk-engine

Create a signing key for your own apps with Android keytool. Mount the keystore read-only at /keys/sokara.jks. Do not commit keys or passwords.

docker run --rm -p 127.0.0.1:8000:8000 --memory=3g --cpus=2 --pids-limit=256 --security-opt=no-new-privileges --cap-drop=ALL --read-only --tmpfs /tmp:rw,noexec,nosuid,size=2g -e SOKARA_TOKEN=YOUR_LONG_RANDOM_TOKEN -e SOKARA_ORIGINS=https://YOUR_SOKARA_DOMAIN -e SOKARA_KEY_PASSWORD=YOUR_KEY_PASSWORD -v /private/path/sokara.jks:/keys/sokara.jks:ro sokara-apk-engine

Use a private TLS reverse proxy for remote access. Do not expose publicly without isolation, rate limiting and security review. The container build and runtime have not been tested.

## API

GET /health — readiness and signing status.

POST /analyze — multipart field file. Returns a ZIP with report.json, decoded/ and java/.

POST /build — multipart fields file (original APK) and edits (JSON file). Returns a signed APK.

Send Authorization: Bearer YOUR_LONG_RANDOM_TOKEN for POST requests. Edits are a JSON object mapping existing decoded relative paths to full replacement text, e.g. {"smali/com/example/app/MainActivity.smali":"complete modified smali text"}.

No new files or deletions are supported. A new signing key changes the signing identity; updates over an existing installation require the original authorized signing key or uninstalling the old version. Test on a disposable device. Native libraries, obfuscation and commercial game engines may prevent meaningful reconstruction.

APK max 100 MiB, expanded max 1 GiB, 20,000 entries, edits max 4 MiB and 100 files. Subprocess timeout 240 seconds each. Production requires concurrency limits, resource isolation and storage quotas. A cloud deployment requires a compatible host; committing these files does not deploy the service.
