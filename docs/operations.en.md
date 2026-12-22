# Maintain plex-kinopoisk

[Русский](operations.md) · **English**

[Home](../README.en.md) · [Backup](#backup) · [Upgrade](#update) · [Migration](#migrate) · [Restore](#restore) · [Startup](#boot)

Run commands on the Docker host in the project directory. For long commands containing `sh -ec`, use Bash or PowerShell 7.3+ with standard native argument passing. Run one command at a time and stop if it fails. If you mount certificate files, replace `docker compose` throughout with `docker compose -f compose.yaml -f compose.https.yaml`.

## Everyday operations

| Task | Command |
| --- | --- |
| Check status, published address and port | `docker compose ps --all` |
| Read recent startup messages | `docker compose logs --tail 100 kinopoisk` |
| Stop and resume later | `docker compose stop`, then `docker compose start` |
| Apply a certificate saved in the panel | `docker compose restart kinopoisk` |
| Apply changes to `.env` | `docker compose up -d` |
| Rebuild after a code change | `docker compose up -d --build` |

`docker compose down` removes the container and network but keeps the named volume. Run `docker compose up -d` to recreate the container. **Do not add `-v`**. That option also removes the volume holding your settings.

## Backup

By default, the volume `plex-kinopoisk_kinopoisk-data` is mounted at `/data`. Its actual name depends on the Compose project. Use the container ID to select the correct data.

| What to save | Contents |
| --- | --- |
| `/data/settings.json` | Settings, API keys and proxy details |
| `/data/auth.json` and `/data/tls.json`, if present | Credentials with a password hash, certificate and private key saved through the panel |
| `/data/cache.sqlite3` and associated files | Match overrides, cache and logs |
| Separately on the host | `.env`, custom Compose files, external certificates, proxy and startup configuration |

> [!CAUTION]
> The archive contains secrets and is not encrypted. Keep it in a private folder outside the project and any shared directories. It does not contain Plex settings or your videos.

1. Make a new, empty backup folder such as `C:\Backups\plex-2026-01-15` or `/srv/backups/plex-2026-01-15`. Copy `.env` and external files there. Record the version shown by `/health`. When changing the project name, [record the provider identifier](../INSTALL.en.md#rename) before shutdown.
2. Run `docker compose ps --all -q`. The standard project returns a single ID. If there are multiple containers, use `docker compose ps --all` to identify the application container.
3. Replace `CONTAINER_ID` in both commands below. The first prints an `IMAGE_ID` starting with `sha256:`. In the second output, find the mount whose `Destination` is `/data`. Record `Name` for a named volume or `Source` for a host directory.

```sh
docker inspect --format '{{.Image}}' CONTAINER_ID
docker inspect --format '{{json .Mounts}}' CONTAINER_ID
```

4. Stop the service to pause database writes. Replace `CONTAINER_ID`, `IMAGE_ID` and `BACKUP_DIR` with the values above and the absolute backup folder path. Keep the quotes around the `--mount` argument.

```sh
docker compose stop
docker run --rm --network none --user 0 --volumes-from CONTAINER_ID:ro --mount "type=bind,src=BACKUP_DIR,dst=/backup" IMAGE_ID sh -ec 'umask 077 && test -f /data/cache.sqlite3 && test ! -e /backup/data.tar.gz && tar -czf /backup/data.tar.gz -C /data . && tar -tzf /backup/data.tar.gz'
```

5. The file list should include `./cache.sqlite3`. If keys have been saved, check for `./settings.json`. On Linux an archive created by root with mode `0600` is readable only by root. The command refuses to overwrite an existing `data.tar.gz`.
6. For a routine backup, run `docker compose start` even if the backup failed. For migration, leave the original container stopped. Only proceed with a verified backup.

<a id="update"></a>
## Normal upgrade

[Back up your data](#backup) first. Use `docker compose ps` and `docker compose config --services` to check the project and service. If either name is changing, [migrate first](#migrate). When upgrading from token sign-in, restrict network access before starting the new version and [enable a password](panel.en.md#password) after startup.

**Git on main.** Run `git status -sb`. Save local changes separately before updating. For a clean `main` branch tracking `origin/main`, run `git pull --ff-only`.

**Git at a specific version.** To install a [release](https://github.com/NebulaDark/plex-kinopoisk/releases) in a clean checkout, run `git fetch --tags origin` and then, for example, `git switch --detach v0.3.0`. Use `git switch main` to go back to the main branch.

**ZIP.** Extract the new version into a separate directory and transfer `.env` and your custom configuration. Keep the Docker project name, the `/data` mount and any `PLEX_PROVIDER_PREFIX` setting. Change into the new directory. Update any service paths that refer to the old one.

Finish with these commands for any of the methods above.

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
```

Check the version in `/health`, sign-in, the saved key indicator and [one item in Plex](../INSTALL.en.md#plex). If settings appear empty, check the volume name against your notes before entering any keys again.

<a id="migrate"></a>
## Migrate after a Docker project rename

These steps assume a named volume and a new `plex-kinopoisk` project with service `kinopoisk` **on the same host**. For a different host, [restore the archive](#restore). If `/data` already points to a host folder, keep that mount in Compose instead of copying a volume.

1. Before shutdown, record the `identifier` from `/providers/movies` without its final `.movies`, or from `/providers/shows` without `.shows`. Note the startup service used by the old installation and disable its automatic startup during migration.
2. [Make a backup](#backup) and leave the old container stopped. Keep the original directory. Prepare the new directory using the [installation guide](../INSTALL.en.md), stopping before launch.
3. Transfer `.env`. Add `PLEX_PROVIDER_PREFIX=` followed by the full prefix you recorded. This preserves identifiers for providers already registered with Plex. On a fresh installation leave this setting commented out.
4. Run these commands in the new directory. The `create` command prepares the container without starting the app.

```sh
docker compose build kinopoisk
docker compose create kinopoisk
docker compose ps --all -q kinopoisk
```

5. The last command prints `NEW_ID`. Check `docker inspect --format '{{json .Mounts}}' NEW_ID`. The volume mounted at `/data` must differ from the original. Replace `OLD_VOLUME` with the source volume name and `NEW_ID` with the new container ID. The command mounts the source read-only.

```sh
docker run --rm --network none --user 0 --volumes-from NEW_ID --mount type=volume,src=OLD_VOLUME,dst=/old,readonly plex-kinopoisk:local sh -ec 'test -f /old/cache.sqlite3 && test -z "$(ls -A /data)" && cp -a /old/. /data/ && cmp /old/cache.sqlite3 /data/cache.sqlite3'
```

6. Run `docker compose up -d` only after a successful copy. Check `healthy`, panel access, keys, overrides and both provider identifiers. [Reinstall the startup service](#boot) if needed. Keep the original volume for rollback.

**Roll back the migration.** Run `docker compose stop` in the new directory. In the original one, run `docker compose start` and restore its startup configuration. Changes made since migration remain on the new volume.

## Restore

Restore only your own trusted archive into an **empty volume**. For a rehearsal on the same host, create a separate project directory and edit a copy of `.env`. Set `COMPOSE_PROJECT_NAME=plex-kinopoisk-restore`, `BIND_ADDRESS=127.0.0.1` and a free port such as `PORT=18765`. Check that the project name is unused and that it does not mount your live volume. On a clean replacement host, transfer the original `.env` and external files.

1. Prepare the corresponding application version. Run `docker compose build kinopoisk`, then `docker compose create kinopoisk`. Do not start the service before extraction.
2. Get `NEW_ID` with `docker compose ps --all -q kinopoisk`. Check the `/data` mount with `docker inspect`. Substitute the ID and the directory containing `data.tar.gz` below.

```sh
docker run --rm --network none --user 0 --volumes-from NEW_ID --mount "type=bind,src=BACKUP_DIR,dst=/backup,readonly" plex-kinopoisk:local sh -ec 'test -z "$(ls -A /data)" && tar -xzf /backup/data.tar.gz -C /data && test -f /data/cache.sqlite3'
```

3. If extraction fails, check the path, the presence of `cache.sqlite3` in the archive and whether the target is empty. Do not clear the live volume.
4. On success, run `docker compose up -d` and `docker compose ps`. Check sign-in, settings, match overrides and logs. If the restored service uses a certificate, use HTTPS and a matching hostname. When moving from the old project name, keep the old Plex identifier prefix in `.env`.

<a id="boot"></a>
## Automatic startup and configuration

The default restart policy is `unless-stopped`. Docker must start after a reboot. If the VM gets its IP address late, use the [systemd example](../deploy/plex-kinopoisk.service) and the [address check](../deploy/wait_for_bind_address.py).

Build the image first. In a copy of the unit, set the correct user, group and absolute paths in `WorkingDirectory`, `EnvironmentFile` and `ExecStartPre`. Check the user’s Docker access, Python 3 availability and the `ExecStart` command, including both Compose files for file-based HTTPS. Save the unit as `/etc/systemd/system/plex-kinopoisk.service`.

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now plex-kinopoisk.service
systemctl status plex-kinopoisk.service
docker compose ps
```

A one-shot unit may show `active (exited)`. Check the container separately. The example has no `ExecStop`, so use Compose to stop the container.

The [environment template](../.env.example) applies at container creation. `BIND_ADDRESS` and `PORT` set the host address and port. The internal port stays at `8765`. See [HTTPS](panel.en.md#https) for `COOKIE_SECURE`, `TLS_CERT_FILE_HOST` and `TLS_KEY_FILE_HOST`. The server accepts `MAX_HTTP_WORKERS` from 4 to 128, but the default `compose.yaml` does not pass that setting through from `.env`. The default is 32 workers.

[Docker volumes](https://docs.docker.com/engine/storage/volumes/) · [Compose project names](https://docs.docker.com/compose/how-tos/project-name/)
