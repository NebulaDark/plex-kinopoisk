# Install plex-kinopoisk

[Русский](INSTALL.md) · **English**

[Home](README.en.md) · [Network](#network) · [First launch](#start) · [Connect Plex](#plex) · [Upgrade](#upgrade) · [Troubleshooting](docs/troubleshooting.en.md)

This guide covers **v0.3.0 Cinema**. The final check is a request from Plex for a specific library item. A successful search in the panel confirms access to Kinopoisk, but does not update Plex by itself.

> [!WARNING]
> Already running the service? Start with [upgrading](#upgrade). New installations have password protection turned off. Keep port `8765` off the public internet and restrict access at the network level before setup.

## 1. Prepare Plex, an API key and Docker

- Check **Plex Media Server** on the server itself. You need version 1.43 or later with **Metadata Agents**. Sign in to Plex Web as the server owner. [Plex’s introduction to custom metadata providers](https://forums.plex.tv/t/announcement-custom-metadata-providers/934384/).
- Get an API key from your [Kinopoisk Unofficial](https://kinopoiskapiunofficial.tech/) profile. You will enter it in the panel. You do not need a Yandex password or a Plex token.
- Install Docker where **plex-kinopoisk** will run. Your media files can stay where they are.

| Platform | Setup |
| --- | --- |
| Windows | Check the [Docker Desktop requirements](https://docs.docker.com/desktop/setup/install/windows-install/) for your Windows edition and build. Install Docker Desktop with WSL 2, start it in Linux container mode and open PowerShell. |
| Debian or Ubuntu | Install Docker Engine and the Compose plugin for [Debian](https://docs.docker.com/engine/install/debian/) or [Ubuntu](https://docs.docker.com/engine/install/ubuntu/). Open a terminal on the server. Prefix Docker commands with `sudo` if your setup requires it. |

```sh
docker version
docker compose version
```

The first command should show both **Client** and **Server**. The second should print the Compose version. If only the client appears, start Docker Desktop or the Docker service and try again.

## 2. Get the project

Choose **one** method.

**Without Git.** [Download the v0.3.0 ZIP](https://github.com/NebulaDark/plex-kinopoisk/archive/refs/tags/v0.3.0.zip). Extract it into a new folder. Open a terminal in the folder containing `compose.yaml` and `Dockerfile`. In Windows File Explorer, open that folder, type `powershell` in the address bar and press Enter.

**With Git.** These commands use the main branch. For the exact release, insert `--branch v0.3.0` after `git clone`.

```sh
git clone https://github.com/NebulaDark/plex-kinopoisk.git
cd plex-kinopoisk
```

Create `.env` **only on a fresh installation**. If it already exists, review it first.

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
notepad .env
```

**Linux**

```bash
cp .env.example .env
nano .env
```

You can use any text editor. On Windows, make sure the file is named `.env` without a `.txt` extension.

<a id="network"></a>
## 3. Choose the network address

`BIND_ADDRESS` sets the listening address on the **Docker host**. In these examples the Docker VM is `192.168.1.50` and the Plex computer is `192.168.1.25`. Substitute your own addresses.

| Where Plex Media Server runs | Value in `.env` | Service address for Plex |
| --- | --- | --- |
| A native application on the Docker host | `BIND_ADDRESS=127.0.0.1` | `http://127.0.0.1:8765` |
| A separate computer, such as a Windows PC with Docker on a Debian VM | `BIND_ADDRESS=192.168.1.50` | `http://192.168.1.50:8765` |
| Its own container | A private Docker host address reachable from the Plex container | For example, `http://192.168.1.50:8765`. Inside the Plex container, `127.0.0.1` points back to Plex itself. |

Keep `PORT=8765` or pick a free port and change it in every URL. Save the file. Reserve the VM address on your router. For network access allow incoming TCP connections only from Plex and your admin devices. Check the [Docker port publishing rules](https://docs.docker.com/engine/network/port-publishing/) against your network restrictions.

<a id="start"></a>
## 4. Start the service

Run the following commands in the directory containing `compose.yaml`. If a command fails, [resolve the error](docs/troubleshooting.en.md#startup) before continuing.

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
```

Docker downloads a base image on the first build. Wait for `kinopoisk` to change from `starting` to `healthy`. Run `docker compose ps` again after 30 seconds.

1. Append `/health` to the address from the table. On the example VM, open `http://192.168.1.50:8765/health`. Look for `"ok": true` and the version number.
2. Remove `/health` to open the panel. Select **English** at the top. For network access, [set up HTTPS and a password](docs/panel.en.md#security) before entering secrets. If the remote service only listens on loopback, use an [SSH tunnel](docs/panel.en.md#tunnel).
3. In **Sources**, find **Kinopoisk**. Enter the **Kinopoisk Unofficial** key, click **Save changes**, then **Verify**. On a phone, use **Menu** to access the sections.
4. In **Search**, choose **Movies**, enter `kp-301` and click **Search**. Open the result for *The Matrix* and check the year and summary. If you see no result, [check the API key](docs/troubleshooting.en.md#source).

<details>
<summary>What saved keys look like in Sources</summary>

![Sources with two saved API keys](docs/assets/sources-en.png)

</details>

<a id="plex"></a>
## 5. Register providers in Plex

A **provider** supplies metadata at a URL. An **agent** selects the providers to use. Each **library** needs an agent. Complete all three steps.

In the panel, open **Connect Plex** and copy the addresses. Test them **from the Plex server**. If using a tunnel, replace the browser’s local address with one Plex can reach. For HTTPS use `https://` and the name on your certificate.

| Library | Example URL for a VM | Registered name |
| --- | --- | --- |
| Movies | `http://192.168.1.50:8765/providers/movies` | Kinopoisk Movies |
| TV shows | `http://192.168.1.50:8765/providers/shows` | Kinopoisk Shows |

![Connect Plex with separate copy buttons for movie and show provider URLs](docs/assets/connect-en.png)

*The screenshot shows local URLs. For a VM, substitute its address as shown in the table.*

Each URL should return XML or JSON containing `MediaProvider` and `identifier`. In Plex Web open **Settings → your server → Metadata Agents**. Skip the legacy Agents section. Click **Add Provider**, paste one URL and save. Repeat for the other library type if needed.

## 6. Create an agent for each library type

For the first test use Kinopoisk as the only source so you can tell where the metadata came from. Under **Metadata Agents**, click **Add Agent**.

| Field | Movies | TV shows |
| --- | --- | --- |
| Name | `Kinopoisk — Films` | `Kinopoisk — TV` |
| Primary metadata provider | Kinopoisk Movies | Kinopoisk Shows |
| Additional Providers | Leave empty | Leave empty |

Click **Save** for each agent. Confirm that the new names appear in the lower list of agents.

**To keep Plex matching**, set **Plex Movie** or **Plex Series** as primary. Under **Additional Providers**, choose the matching Kinopoisk provider, click **+** and move it up in the provider order for metadata priority. The primary provider determines matches and item identifiers. Test the combination in a small library first.

## 7. Assign the agent and check one item

1. Create a test library with one familiar movie or show. If using an existing library, record its settings first.
2. From that library’s **⋯** menu open **Manage Library → Edit → Advanced**. Check the library name at the top.
3. Keep the **Plex Movie** or **Plex TV Series** scanner. In the separate **Agent** field select the custom agent you created. Save, reopen the settings and confirm the selection.
4. If the file is missing, run **Scan Library Files**. For an existing item choose **⋯ → Refresh Metadata**. If Plex chose the wrong title, use **Fix Match**.
5. In Cinema open **Logs → Refresh**. Look for a new request to `/providers/movies/…` or `/providers/shows/…`. Check the poster and summary in Plex. For a show, open a season and one episode too.

If no request appears or the item stays unchanged, [follow the diagnostic steps](docs/troubleshooting.en.md#metadata). Refreshing the whole library may change many items and consume your API quota. Check one first.

## Upgrade

Version 0.3.0 removes sign-in by admin token. Restrict access to the port before upgrading. After startup check **Security → Panel access**. If you have not set a password, the panel will be open.

<a id="rename"></a>
### Migrating from the previous name

If your Compose project is already `plex-kinopoisk` with service `kinopoisk`, follow the [normal upgrade](docs/operations.en.md#update). Changing the project name can create a separate volume. Changing the identifier can cause Plex to treat the provider as new.

**Before replacing files**, open `/providers/movies` from the Plex host. Record the `identifier` without the final `.movies` and [back up the old installation](docs/operations.en.md#backup). For TV shows remove `.shows` instead. Then [transfer the data](docs/operations.en.md#migrate). Keep the original volume for rollback.

### Normal upgrade

[Git or ZIP upgrades, restart, backup and recovery](docs/operations.en.md) · [Access and HTTPS](docs/panel.en.md#security) · [Common issues](docs/troubleshooting.en.md)
