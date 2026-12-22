# Troubleshooting

[Русский](troubleshooting.md) · **English**

[Installation](../INSTALL.en.md) · [Panel](panel.en.md) · [Maintenance](operations.en.md)

Work through these checks in order. Fix the first failure before moving on. Use your own address, port and protocol in the examples.

| Check | Expected result | If it fails |
| --- | --- | --- |
| `docker compose ps --all` | The `kinopoisk` container is `healthy` | [Startup](#startup) |
| Open `http://192.168.1.50:8765/health` from the Plex host | The response includes `ok` set to `true` and the version | [Network and HTTPS](#network) |
| Open `/providers/movies` and `/providers/shows` from the Plex host | Both responses contain `MediaProvider` | [URLs and IP rules](#network) |
| **Sources → Verify**, then **Search → Movies → kp-301** | The key works and the movie preview opens | [Data source](#source) |
| Refresh one item in Plex | A metadata request appears in the log and Plex updates the item | [Library and agent](#metadata) |

<a id="startup"></a>
## The container will not start

Run these in the folder containing `compose.yaml`. For certificate files on the host, include [both Compose files](panel.en.md#https).

```sh
docker compose config --quiet
docker compose ps --all
docker compose logs --tail 100 kinopoisk
```

- **Compose file not found.** Change to the extracted folder containing `compose.yaml` and `Dockerfile`.
- **Cannot connect to Docker.** Start Docker Desktop or the Docker service. Look for the Server section in `docker version`.
- **Port already in use.** Check `docker ps` for published ports. Pick a free `PORT` in `.env`, run `docker compose up -d` and update both Plex URLs.
- **Cannot assign requested address.** Check that `BIND_ADDRESS` belongs to the Docker host. Use `ipconfig` on Windows or `ip -br address` on Linux. For errors only during VM boot, see [automatic startup](operations.en.md#boot).
- **Saved keys disappeared.** Check the project name and `/data` volume. If the project name changed, follow the [migration guide](operations.en.md#migrate). Keep the original volume.

<a id="network"></a>
## The panel opens but Plex rejects the provider

1. Open the full provider URL from the Plex host. Use the service URL followed by `/providers/movies` or `/providers/shows`. The panel root, Plex port `32400` and `/health` are unsuitable for registration.
2. If you used `localhost` or an SSH tunnel, [pick an address reachable by Plex](../INSTALL.en.md#network). For containerized Plex, check access from its network. Confirm the hostname resolves there.
3. For `403 ip_not_allowed`, open **Security → Plex API access restriction**. Check the address of the Plex server or proxy. A successful `/health` response does not imply provider access.
4. After enabling HTTPS, check that Plex uses `https://`, trusts the certificate chain and connects using the certified hostname. Restart after saving a certificate in the panel. If an external file cannot be read, check UID `10001` permissions and [both paths](panel.en.md#https).

<a id="source"></a>
## API key verification fails

Save key and proxy changes before clicking **Verify**. Start with Kinopoisk Unofficial alone. Check the source name and event time under **Logs**. The upstream API status may differ from the response sent to Plex.

| Message | What to check |
| --- | --- |
| `key_required` | Does this source show **Key saved**? |
| `401` or `403` from a source | Key for that particular source, account status and access to the requested feature |
| `429` from a source | Check account limits. Pause bulk refreshes, [lower the request rate](panel.en.md#sources) and wait for quota to reset |
| `connection_error` | Outbound connectivity, DNS, system clock and HTTP/HTTPS proxy configuration |
| `404` or `not_found` | ID, movie or show type, season and episode availability |
| `503 source_error` | Look for a related source event. External API requests can fail even with a `healthy` container |

<a id="metadata"></a>
## Search works but Plex still shows a frame instead of a poster

1. Open the **specific library** holding the item. If a file is in both Movies and a test library, each has its own settings and metadata.
2. Under **Advanced**, compare **Agent** with the [agent you created](../INSTALL.en.md#plex). Changing the scanner does not assign a provider. Check provider priority within the agent too.
3. Note the time. Open the menu on **one item** and select **Refresh Metadata**. A scan primarily looks for file changes. [Plex explains the two operations separately](https://support.plex.tv/articles/200289306-scanning-vs-refreshing-a-library/).
4. In **Logs**, select **All events** and click **Refresh**. Find requests from that time.

| What the log shows | Next step |
| --- | --- |
| Only `/api/preview` | This is a panel search. Check the library agent and provider access from Plex. |
| Only `/providers/movies` or `/providers/shows` | Plex read the provider description. Confirm the agent was saved and selected for this library. |
| `…/matches` returned `200` but no item request followed | An empty result can still be successful. Check the year, type and [correct the match](panel.en.md#search). |
| `…/library/metadata/kp-…` returned `200` | Compare the ID and preview. If the data is correct there, check field locks in Plex, poster selection, source priority and whether Plex can reach the image URL. |
| `…/extras` returned `200` with no videos | An empty list is expected for this version. Find video links in the panel preview. |

**Errors only** hides successful requests. The panel fetches the latest 100 log entries. The server keeps up to 250, including time, method, recognized path and status. This log excludes request bodies, headers and query parameters. The path may include the movie ID.

<a id="password"></a>
## Forgotten password or repeated sign-in prompts

Check your keyboard layout and username. After repeated failures, wait a minute. Sessions end after eight hours or a restart. If sign-in immediately expires, check HTTPS and `COOKIE_SECURE`. For `origin_rejected`, confirm that the proxy preserves the original `Host` including the port.

To reset credentials in a running container, use the following command from the project directory. The username is visible, but password input is hidden.

```sh
docker compose exec -it kinopoisk python -m app.auth_admin
```

After `Credentials saved`, run `docker compose restart kinopoisk`. The command keeps the current protection mode. If protection was off, [enable it separately](panel.en.md#password). Keep the volume and authentication file.

## Reporting an issue

In [GitHub Issues](https://github.com/NebulaDark/plex-kinopoisk/issues), include the version from `/health`, Plex Media Server version, OS, where Plex runs relative to Docker, the library type and one example title with its year. Describe the expected result and include a redacted request status. Remove addresses, private paths and account details. Never attach `.env`, a `/data` backup, keys, passwords, cookies or Plex tokens.
