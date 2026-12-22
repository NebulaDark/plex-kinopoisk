<h1 align="center">
  <img src="docs/assets/logo.svg" width="80" alt=""><br>
  plex-kinopoisk
</h1>

<p align="center">
  <a href="https://github.com/NebulaDark/plex-kinopoisk/releases/tag/v0.3.0"><img src="docs/assets/version.svg" alt="Release v0.3.0"></a>
  <a href="INSTALL.en.md#plex"><img src="docs/assets/plex.svg" alt="Plex Media Server 1.43+"></a>
  <a href="INSTALL.en.md"><img src="docs/assets/docker.svg" alt="Docker Compose"></a>
  <a href="docs/panel.en.md"><img src="docs/assets/languages.svg" alt="UI RU / EN"></a>
</p>

<p align="center"><a href="README.md">Русский</a> · <strong>English</strong></p>

**Bring Russian titles, summaries, posters and Kinopoisk ratings to Plex.** This Docker service connects to Plex Media Server 1.43+ over HTTP or HTTPS through **Metadata Agents**. It needs no access to your video files or Plex database.

[Download v0.3.0](https://github.com/NebulaDark/plex-kinopoisk/releases/tag/v0.3.0) · [Install on Windows or Linux](INSTALL.en.md) · [Upgrade](docs/operations.en.md#update) · [Troubleshooting](docs/troubleshooting.en.md)

> [!IMPORTANT]
> **The panel opens without a password by default.** Anyone who can reach the port can change settings. Start with `127.0.0.1` and [secure the panel](docs/panel.en.md#security) before allowing network access. The old admin token no longer works. If your Docker project name is changing, [migrate your data first](INSTALL.en.md#rename).

![Cinema dashboard showing the latest Plex request and the status of each source](docs/assets/overview-en.png)

*Cinema with sample data. The titles and settings in these screenshots illustrate a demo installation.*

## How it works

`Plex Media Server → plex-kinopoisk → Kinopoisk Unofficial API`

Plex finds a file in your library and requests metadata. The service matches the title, gathers the details and caches responses from the sources. Plex uses provider priority and field locks to decide which fields and images to display.

| Task | Guide |
| --- | --- |
| Run on the Plex computer or a separate VM | [Installation and network addresses](INSTALL.en.md#network) |
| Connect movies, TV shows, seasons and episodes | [Providers and agents](INSTALL.en.md#plex) |
| Look up a movie by ID or correct a match | [Search and overrides](docs/panel.en.md#search) |
| Choose a rating source and adjust caching or request frequency | [Sources and metadata](docs/panel.en.md#sources) |
| Set a password, configure HTTPS or restrict IP addresses | [Security](docs/panel.en.md#security) |
| Move settings to a different host | [Backup and restore](docs/operations.en.md#backup) |
| Find out why a poster appears in the panel but is missing in Plex | [Diagnose metadata requests](docs/troubleshooting.en.md#metadata) |

## Quick start

For a **new installation** with Git and Docker Compose on a computer running Plex as a native application. For ZIP downloads, remote VMs or Plex in a container, follow the [installation guide](INSTALL.en.md).

```sh
git clone https://github.com/NebulaDark/plex-kinopoisk.git
cd plex-kinopoisk
docker compose up -d --build
docker compose ps
```

1. Wait for `healthy` and open the [Cinema panel](http://127.0.0.1:8765/).
2. In **Sources**, save a [Kinopoisk Unofficial](https://kinopoiskapiunofficial.tech/) API key and click **Verify**. One key is enough to get started.
3. In **Search**, choose **Movies** and enter `kp-301`. Open the result for *The Matrix*.
4. In Plex, [register the providers, create agents and assign them to libraries](INSTALL.en.md#plex). Test one item first.

| Provider | URL for a local installation |
| --- | --- |
| Kinopoisk Movies | `http://127.0.0.1:8765/providers/movies` |
| Kinopoisk Shows | `http://127.0.0.1:8765/providers/shows` |

## Features and limits

- Russian and English panel. The dashboard displays recent successful Plex requests using cached data.
- Movies, TV shows, cast and crew, posters, backgrounds, content ratings and scores. Available fields depend on the source.
- Optional TMDb, Fanart.tv and OMDb integrations. Fanart.tv also needs TMDb for matching.
- Reviews and video links in the panel preview. The `/extras` route returns an empty list. This provider does not play remote trailers inside Plex.

[Project status and checks](PLAN.en.md) · [Plex protocol](https://developer.plex.tv/pms/) · [Report an issue](https://github.com/NebulaDark/plex-kinopoisk/issues)

Independent project with no affiliation to Plex Inc., Yandex or Kinopoisk. Follow each provider’s terms for API and artwork use.
