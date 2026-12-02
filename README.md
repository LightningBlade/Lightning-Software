# Lightning Software ⚡

**One app. One edition. Maximum capability, minimum resource use.**

A modular Windows desktop companion designed to stay lightweight on older PCs, including systems with 2 GB RAM. It brings system information, diagnostics, file utilities, privacy guidance, security status, productivity tools and optional cloud services into one application.

> Foundation release: this repository establishes the desktop shell, website, CI build and Cloudflare Worker starter. It is not yet a finished antivirus, AI service, password vault, backup provider or production auto-updater. Do not rely on unimplemented modules for protection or data recovery.

## Design goals
- One universal edition; features adapt to available resources without separate downloads.
- Target under 2 GB RAM for the complete application process tree. This is an engineering target, not a measured guarantee.
- Lazy-load modules; no bundled AI model; no unnecessary background daemon.
- Core dashboard and local utilities work offline.
- Cloud features are optional and show when connectivity is unavailable.
- Never disable Microsoft Defender, Windows Firewall or Windows security controls.

## Technology
Tauri 2 + Rust, vanilla HTML/CSS/JavaScript, Vite, GitHub Actions and an optional Cloudflare Worker API.

## Build on Windows
Install stable Rust, Node.js LTS, Microsoft C++ Build Tools and WebView2 prerequisites.

```powershell
npm install
npm run tauri dev
npm run tauri build
```

Pushes and pull requests run the Windows build workflow. Push a tag such as `v0.1.0` to publish the installer as a GitHub Release.

## Cloud API
See `cloud/worker/`. It is an optional Cloudflare Worker starter with a health endpoint. Configure `ALLOWED_ORIGIN` before deployment. It does not store passwords or implement Google sign-in. Add a real identity provider and server-side authorization before introducing accounts or private user data.

## Updates
The workflow publishes versioned installer artifacts. Unattended signed updates are not enabled yet: production deployment requires a Tauri updater signing key, protected secrets, signed manifests, release testing and rollback. Until then, install the latest GitHub Release manually.

## Security and privacy
Local system information is read-only. No kernel driver, process injection, stealth behavior or security-product disabling. Never upload files, passwords or personal data without explicit consent. Keep Defender and Firewall enabled.

## Compatibility
Initial target: supported 64-bit Windows 10/11 systems with WebView2. Older Windows versions and 32-bit Windows are not claimed as supported. Test on actual minimum hardware before promising compatibility.

## License
MIT. See [LICENSE](LICENSE).
