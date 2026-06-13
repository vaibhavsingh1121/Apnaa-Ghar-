Quick ways to let a friend access the local dev site

Prerequisite: Start the app from the repo root:

```powershell
npm run dev
```

Option A — Same local network (easy, no extra tools)

1. On your machine run:
```powershell
ipconfig
```
Find the `IPv4` address for your active adapter (e.g. 192.168.1.42).
2. Ensure the dev server is running (it binds to 0.0.0.0).
3. On your friend's laptop open a browser to:

http://<YOUR_LAN_IP>:3000

4. If the page is blocked, open port 3000 in Windows Firewall (run as admin):
```powershell
netsh advfirewall firewall add rule name="NextDev3000" dir=in action=allow protocol=TCP localport=3000
```

Option B — Remote friend (ngrok, simplest for non-LAN access)

1. Install ngrok from https://ngrok.com/download and sign up for a free account (optional, to get a stable URL).
2. Run the app locally:
```powershell
npm run dev
```
3. Start ngrok (from a terminal):
```powershell
ngrok http 3000
```
4. ngrok prints a public forwarding URL (https://...). Share that URL with your friend.

Notes
- ngrok exposes your local server to the public internet — avoid sharing sensitive pages.
- If port 3000 is in use, the app will pick another port; ngrok should point to the actual port shown by `npm run dev`.
