# Project status and verification plan

[Русский](PLAN.md) · **English**

[Home](README.en.md) · [Installation](INSTALL.en.md) · [Latest release](https://github.com/NebulaDark/plex-kinopoisk/releases/latest)

## Included in v0.3.0 Cinema

- Two HTTP providers for Plex movies and TV shows. Neither needs access to your media files or Plex database.
- Search, exact match overrides, seasons and episodes, item previews and artwork. Additional sources are optional.
- Russian and English panel, key verification, a dashboard using cached data and a request log.
- Optional panel password, IP restrictions for provider routes and HTTPS from the panel or files on the host.
- Docker Compose installation and upgrades, plus an example Linux startup service.

See the [panel guide](docs/panel.en.md) for defaults and limits. Remote trailers through the Plex `/extras` route remain unsupported.

## Checks before a release

From the repository root, run the tests using Python 3.13 or a separate Docker image. The tag `plex-kinopoisk:check` keeps the live installation’s image intact.

```sh
python -m unittest discover -v
```

```sh
docker compose config --quiet
docker build -t plex-kinopoisk:check .
docker run --rm --network none --read-only --tmpfs /tmp:mode=1777 plex-kinopoisk:check python -m unittest discover -v
```

Tests use fixtures. They cannot verify a real API key, certificate trust or the Plex library configuration.

| Manual check in a test environment | Pass condition |
| --- | --- |
| [First launch](INSTALL.en.md#start) | The container becomes `healthy` and `/health` reports the application version |
| [Search and matching](docs/panel.en.md#search) | Title search and `kp-301` find the intended item, and an override can be added and removed |
| [Plex library](INSTALL.en.md#plex) | Movie and episode refreshes appear in the log. Plex shows the right items, seasons and artwork |
| [Access controls](docs/panel.en.md#security) | A private window requires sign-in when enabled. Allowed clients receive the provider description and blocked clients receive `403` |
| [HTTPS](docs/panel.en.md#https) | Verify hostname access, certificate replacement and restart. Test TLS termination at a proxy separately |
| [Recovery](docs/operations.en.md#restore) | Restoring to a new volume brings back keys, sign-in settings and overrides |

## Next checks

- Expand automated coverage for session expiry, sign-out, login rate limits and password resets.
- Test migration from the old project name and preservation of Plex identifiers on a separate volume.
- Repeat ZIP installation and archive recovery on Docker Desktop for Windows and Docker Engine on Debian.
- Check internal documentation links whenever headings or paths change.

These are scenarios for future releases. Record the platform, outcome and remaining limits for each check in the release report.
