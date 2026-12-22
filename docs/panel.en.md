# Cinema panel

[Русский](panel.md) · **English**

[Home](../README.en.md) · [Connect Plex](../INSTALL.en.md#plex) · [Search](#search) · [Security](#security) · [Troubleshooting](troubleshooting.en.md)

Open the service URL in a browser. On a phone, tap **Menu**. The language selector changes the interface. Set the default language for titles separately in **Metadata**. Plex can override it with `X-Plex-Language`. If a translation is missing, the service falls back to an available title.

<a id="sources"></a>
## Sources and metadata

| Source | What it adds | Requirements |
| --- | --- | --- |
| [Kinopoisk Unofficial](https://kinopoiskapiunofficial.tech/) | Core metadata, search, seasons, cast, images and ratings | Required API key |
| [TMDb](https://www.themoviedb.org/) | Collections, studios, extra artwork, ratings and videos | v3 API key and a match by IMDb ID |
| [Fanart.tv](https://fanart.tv/) | Additional posters, backgrounds and logos | Fanart.tv key and TMDb configured to obtain IDs |
| [OMDb](https://www.omdbapi.com/) | Rotten Tomatoes ratings when present in the response | OMDb key and the item’s IMDb ID |

In **Sources**, a gold border also appears while typing a key. Look for **Key saved** to confirm storage. Leaving a field blank keeps its previous value. Use **Remove** to clear it. The proxy setting here applies to outgoing API requests. Use an `http://` or `https://` URL.

**Verify** becomes available once you save the key and any proxy edits. This calls the source directly and counts towards its quota. Reloading the page clears the verification result. The key stays on the server.

### Manage API usage

Open **Metadata → Matching and requests**. Start with the defaults and save changes after adjusting them.

| Setting | Default | Range | Effect |
| --- | ---: | ---: | --- |
| Requests per second | 2 | 0.2–10 | Shared rate for outgoing requests to external sources. Your account’s daily quota stays the same. |
| Cache lifetime, hours | 24 | 1–720 | Longer lifetimes reduce repeated requests. |
| Maximum search pages | 3 | 1–10 | Reduce this if the first page usually contains the right title. |
| Automatic matching threshold | 85 | 50–100 | Raise this to avoid false matches. Higher thresholds may leave more titles for manual selection. |

One item may require several API calls. If quota is tight, disable extra artwork, cast or similar titles you do not need. Saving general settings or removing a key clears cached responses. New requests will use quota again.

**Overview** shows up to five recent movies and shows from successful Plex requests and the active cache. Episodes are grouped under their show. The dashboard itself makes no external API calls. Opening a preview can fetch more details. Manual searches do not appear in the recent list.

<a id="search"></a>
## Search and match overrides

Select the correct library type before you search.

| Task | What to enter |
| --- | --- |
| Distinguish remakes | Enter `The Matrix` and `1999` in the separate title and year fields |
| Look up a Kinopoisk ID | `kp-301` |
| Search by URL | `https://www.kinopoisk.ru/film/301/` |
| Map an external ID | In **Exact match override**, enter `imdb://tt0133093` on the left and the number `301` on the right |

![Search for The Matrix by kp-301 and the exact match override form](assets/preview-en.png)

For URLs and `kp-…`, enable **Metadata → Matching and requests → Recognize kp-ID in title and path**. Use only one distinct ID across the title and path. Automatic IMDb lookup works when Plex sends `imdb://tt…` as the `guid`.

**If Plex picked the wrong movie**

1. Open the correct item by `kp-…` in **Search**. The percentage in search results measures match confidence, not the movie’s rating.
2. If Kinopoisk handles matching, use **Exact match override**. Enter the exact title the service receives or an external ID, plus the numeric Kinopoisk ID. Click **Save changes**. A title rule can affect remakes with the same name. Prefer an external ID in that case.
3. In Plex open the item menu and choose **Fix Match**. If Plex is the primary provider, correct the original match through Plex. A metadata refresh alone can keep the existing identifier.
4. Check **Logs**. You can remove a mistaken rule from the list beneath the form.

When the top two automatic candidates above the threshold differ by less than two points, the service leaves the choice to you. Manual search can still return multiple candidates.

## Security

| Control | Scope | Takes effect |
| --- | --- | --- |
| Password | Panel management and admin API | On save |
| Allowed IP addresses or networks | Requests under `/providers/…` | On save |
| HTTPS | Traffic between client and server | After a restart for certificates saved in the panel |

The panel, both providers and `/health` share one port. Provider IP rules leave the panel and `/health` accessible. Plex does not use the panel password. Use network rules to restrict the entire port.

<details>
<summary>Where to find access controls in the panel</summary>

![Demo certificate fields, provider IP list and password form](assets/security-en.png)

</details>

<a id="tunnel"></a>
### First connection to a remote VM

If the service listens on `127.0.0.1:8765` on a VM with SSH access, run this on your computer. Replace the username and address.

```sh
ssh -N -L 127.0.0.1:18765:127.0.0.1:8765 user@192.168.1.50
```

Keep the terminal open and visit `http://127.0.0.1:18765`. SSH protects the connection to the VM. If the service binds to the VM’s LAN address, replace the **second** `127.0.0.1` in the command with that address. Close the tunnel with Ctrl+C when finished. To allow direct connections from a separate Plex server, [set the VM address](../INSTALL.en.md#network) and run `docker compose up -d`. Do not copy the tunnel URL into Plex.

<a id="password"></a>
### Password protection

1. Use a local connection, an SSH tunnel or HTTPS. Open **Security → Panel access**.
2. Select **Require a password to open the panel**. Enter a username, choose a password of 12–128 characters and confirm it. Click **Save access setting**.
3. Open a private window to check sign-in. Sessions last up to eight hours. Restarting the service ends them.
4. To change the password, enter the current one and the new one twice. Turning protection off lets anyone who can reach the port manage the service. Saved credentials remain available for reuse.

[Reset a forgotten password](troubleshooting.en.md#password)

### Allowed IP addresses and networks

Go to **Security → Plex API access restriction** and enter the **Plex server’s** address, such as `192.168.1.25`. For a network, use CIDR such as `192.168.2.0/24`. Add up to 64 IPv4 or IPv6 entries, separated by commas or newlines. An empty field removes the restriction.

Click **Save access restriction** and test both provider URLs from Plex. A client outside the list should receive `403 ip_not_allowed`. The service checks its direct peer. Docker or a reverse proxy may change the address it sees. If you allow the proxy’s IP, restrict the original clients at the proxy. The service ignores `X-Forwarded-For` for this check.

## HTTPS

Choose one method. Use the hostname on the certificate. Both the browser and the Plex server must trust the chain. Docker’s `healthy` status does not check certificate trust.

### Certificate through the panel

1. Use a local or protected connection. Go to **Security → HTTPS / SSL**. Plain HTTP over a network exposes the private key in transit.
2. Paste the server certificate and intermediate chain in PEM format, including BEGIN and END lines. Paste the matching unencrypted PEM private key into the second field.
3. Click **Save certificate**. The service checks the pair and saves it in `/data/tls.json`. The form does not display the private key again.
4. Run `docker compose restart kinopoisk`. Open `https://media.example.org:8765/health` with your hostname. The port now serves HTTPS.
5. Update both provider URLs in Plex and check one item.

Repeat these steps for replacement. After **Remove saved certificate** and a restart, the service falls back to certificate files mounted through Compose, if present. Otherwise it returns to HTTP. Your browser may remember an HSTS policy for this hostname.

### Files on the Docker host

Set absolute paths in `.env`. The container user with UID `10001` needs read access. Keep the key outside the repository.

```dotenv
TLS_CERT_FILE_HOST=/etc/plex-kinopoisk/fullchain.pem
TLS_KEY_FILE_HOST=/etc/plex-kinopoisk/privkey.pem
```

```sh
docker compose -f compose.yaml -f compose.https.yaml up -d --build
```

A pair saved through the panel takes precedence. Keep both `-f` arguments for subsequent Compose operations, including the startup service. After replacing files, add `--force-recreate` to the command to mount them again.

### HTTPS at a reverse proxy

When a proxy terminates HTTPS, block direct client access to the application port. Forward the original `Host` including any nonstandard port. Set `COOKIE_SECURE=1` in `.env` and run `docker compose up -d`. This sets the Secure flag on session cookies. Configure HTTPS itself on the proxy and use the external HTTPS URL in both the browser and Plex.

[Maintenance and backups](operations.en.md) · [Troubleshooting](troubleshooting.en.md)
