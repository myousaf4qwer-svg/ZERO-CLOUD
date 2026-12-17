# ZERO BROWSER

**A ZERO LABS browser project** — a Chromium-powered desktop browser with a focused, dark interface, tabs, bookmarks, downloads, privacy controls, browser proxy routing, and Linux WireGuard integration.

> ZERO BROWSER is an independent browser project. It is not Google Chrome and is not affiliated with Google.

## What is included

- Chromium engine through Electron.
- Multiple tabs, address/search bar, back/forward/reload/home controls.
- Built-in search providers: Google, Bing, DuckDuckGo, Brave Search, Yahoo, Ecosia, Startpage, Qwant, Mojeek, Kagi, Swisscows, Yandex, Baidu and Naver; plus Google Scholar, Google Images, Google News, Wikipedia, YouTube, GitHub, Reddit, Stack Overflow and Openverse.
- Add up to 30 custom HTTPS search engines, including private SearXNG instances, with a `%s` search-term placeholder.
- Bookmarks stored locally in the app profile.
- Download handling and a downloads-folder shortcut.
- Search provider can be changed from the address bar; the selected provider is saved locally.
- Clear browser cache, cookies, and site storage.
- Remote pages run without Node.js integration, with context isolation and Chromium sandboxing.
- **WireGuard on Linux:** import a provider-supplied `.conf` profile and connect/disconnect through the OS authorization dialog (`pkexec` + `wg-quick`).
- **Browser proxy:** optional HTTP or SOCKS5 proxy settings for browser traffic.

## Important: VPN and proxy are different

ZERO BROWSER does **not** operate a VPN network and does not include free VPN servers, a VPN subscription, or an account. For a real VPN connection, you must obtain a WireGuard configuration from a VPN provider or your own server.

On Linux, the WireGuard control uses the system's `wg-quick` and `pkexec`. The imported profile is checked and command-hook directives (such as `PreUp`, `PostUp`, `PreDown`, and `PostDown`) are rejected before it is used. Only import a configuration from a provider you trust. A full-tunnel profile normally includes `AllowedIPs = 0.0.0.0/0, ::/0`; check your provider's instructions. ZERO BROWSER does not currently provide a VPN kill switch or independently certify that DNS/traffic cannot leak.

The HTTP/SOCKS5 option is a **browser-only proxy**, not a device-wide VPN. Proxy credentials are kept in memory for the current app session and are not written to local storage.

## Run on Kali Linux / Debian / Ubuntu

Install Node.js 22 or newer and the system WireGuard tools if you want the WireGuard controls:

```bash
sudo apt update
sudo apt install -y nodejs npm wireguard-tools policykit-1
```

Then from the project folder:

```bash
npm install
npm start
```

If your distribution's Node.js package is too old, install a current Node.js LTS release before running npm.

## Build installers

```bash
npm run dist
```

Linux targets: AppImage and .deb. Windows target: NSIS installer. macOS target: DMG.

GitHub Actions also builds all three platform families when code is pushed to `main`. Tag a release with a version such as `v0.2.0` to create a GitHub Release containing the installers.

## WireGuard setup on Linux

1. Install `wireguard-tools` and a PolicyKit authentication agent.
2. Get a WireGuard `.conf` file from a trusted VPN provider or your own WireGuard server.
3. Open **Secure Route** → **WireGuard** → **Import profile**.
4. Select the profile, then press **Connect** and approve the operating-system authorization prompt.
5. Press **Disconnect** in ZERO BROWSER when finished.

The connection is managed by Linux and may remain active if the browser is closed. Reopen ZERO BROWSER to check the interface status, or disconnect it from the app before closing. On systems without `pkexec` or `wg-quick`, use your operating system's VPN controls.

## Security notes

- Never commit a real WireGuard profile, private key, proxy password, or other secret to GitHub.
- Remote websites run in a sandboxed Chromium view with Node integration disabled.
- Site permissions are denied by default in this initial release.
- Do not treat a VPN icon or connected interface as proof of anonymity. Verify the provider, routing, DNS behavior, and leak protection independently.

## Project status

This is an initial community build. It has not yet undergone an independent security audit, code signing, notarization, or broad cross-platform QA. Review the source and test it before relying on it for sensitive activity.

## License

MIT. See [LICENSE](LICENSE).

**ZERO LABS · Independent Security Office**
