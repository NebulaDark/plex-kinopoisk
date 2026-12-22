# Обслуживание plex-kinopoisk

**Русский** · [English](operations.en.md)

[Главная](../README.md) · [Резервная копия](#backup) · [Обновление](#update) · [Перенос](#migrate) · [Восстановление](#restore) · [Автозапуск](#boot)

Команды выполняйте на хосте Docker в каталоге проекта. Для длинных команд с `sh -ec` используйте Bash или PowerShell 7.3+ с обычной передачей аргументов. Запускайте по одной строке и останавливайтесь при ошибке. Если сертификаты подключены через файлы, во всех командах заменяйте `docker compose` на `docker compose -f compose.yaml -f compose.https.yaml`.

## Повседневные операции

| Задача | Команда |
| --- | --- |
| Состояние, опубликованный адрес и порт | `docker compose ps --all` |
| Последние сообщения запуска | `docker compose logs --tail 100 kinopoisk` |
| Остановить и позже возобновить | `docker compose stop`, затем `docker compose start` |
| Применить сертификат из панели | `docker compose restart kinopoisk` |
| Применить изменённый `.env` | `docker compose up -d` |
| Пересобрать после изменения кода | `docker compose up -d --build` |

`docker compose down` удаляет контейнер и сеть, оставляя именованный том. Для повторного создания выполните `docker compose up -d`. **Не добавляйте `-v`**. Этот флаг удаляет и том с настройками.

<a id="backup"></a>
## Резервная копия

В стандартной установке том `plex-kinopoisk_kinopoisk-data` подключён как `/data`. Реальное имя зависит от проекта Compose. Используйте ID контейнера, чтобы не скопировать чужой или пустой том.

| Что сохранить | Что находится внутри |
| --- | --- |
| `/data/settings.json` | Настройки, API-ключи и параметры прокси |
| `/data/auth.json`, `/data/tls.json`, если созданы | Данные входа с хэшем пароля, сертификат и приватный ключ из панели |
| `/data/cache.sqlite3` и сопутствующие файлы | Ручные соответствия, кэш и журнал |
| Отдельно на хосте | `.env`, собственные файлы Compose, внешние сертификаты, настройки прокси и службы |

> [!CAUTION]
> Архив содержит секреты и сам по себе не зашифрован. Храните его в закрытой папке вне проекта и вне общедоступных каталогов. Настройки Plex и сами видео в архив не входят.

1. Создайте пустую папку для одной копии, например `C:\Backups\plex-2026-01-15` или `/srv/backups/plex-2026-01-15`. Сохраните там копию `.env` и внешние файлы. Запишите версию из `/health`. При смене имени [запишите идентификатор провайдера](../INSTALL.md#переход-с-предыдущего-имени) до остановки.
2. Выполните `docker compose ps --all -q`. В стандартном проекте выводится один ID. Если контейнеров несколько, сверьтесь с `docker compose ps --all` и выберите только контейнер приложения.
3. Подставьте его ID вместо `CONTAINER_ID` в обе команды. Первая выведет `IMAGE_ID` вида `sha256:…`. Во второй найдите объект с `Destination` равным `/data`. Для именованного тома запишите `Name`, для папки хоста — `Source`.

```sh
docker inspect --format '{{.Image}}' CONTAINER_ID
docker inspect --format '{{json .Mounts}}' CONTAINER_ID
```

4. Остановите запись в базу. Подставьте `CONTAINER_ID`, `IMAGE_ID` и абсолютный путь к созданной папке вместо `BACKUP_DIR`. Оставьте кавычки вокруг параметра `--mount`.

```sh
docker compose stop
docker run --rm --network none --user 0 --volumes-from CONTAINER_ID:ro --mount "type=bind,src=BACKUP_DIR,dst=/backup" IMAGE_ID sh -ec 'umask 077 && test -f /data/cache.sqlite3 && test ! -e /backup/data.tar.gz && tar -czf /backup/data.tar.gz -C /data . && tar -tzf /backup/data.tar.gz'
```

5. Дождитесь списка файлов с `./cache.sqlite3`. Если ключи уже сохранены, проверьте наличие `./settings.json`. В Linux при запуске от root архив с правами `0600` может читать только root. Существующий `data.tar.gz` команда не перезапишет.
6. Для обычной копии выполните `docker compose start`, даже если создание архива не удалось. При переносе оставьте исходный контейнер остановленным до завершения работ. Не продолжайте перенос с непроверенной копией.

<a id="update"></a>
## Обычное обновление

Сначала [сохраните данные](#backup). Проверьте проект и сервис командой `docker compose ps` и `docker compose config --services`. При смене имени проекта или сервиса сначала выполните [перенос](#migrate). При переходе с входа по токену ограничьте сеть до запуска новой версии и [включите пароль](panel.md#password) после запуска.

**Git, ветка main.** Выполните `git status -sb`. Если видите свои изменения, сохраните их отдельно перед обновлением. Для чистой ветки `main` с настроенным `origin/main` выполните `git pull --ff-only`.

**Git, фиксированная версия.** Для установки конкретного [релиза](https://github.com/NebulaDark/plex-kinopoisk/releases) в чистой рабочей копии выполните `git fetch --tags origin`, затем, например, `git switch --detach v0.3.0`. Для возврата к основной ветке используйте `git switch main`.

**ZIP.** Распакуйте новую версию в отдельную папку, перенесите `.env` и свои настройки. Оставьте прежними имя проекта Docker, подключение `/data` и `PLEX_PROVIDER_PREFIX`, если он задан. Перейдите в новую папку. Обновите путь в службе автозапуска, если папка изменилась.

После любого из вариантов выполните команды ниже.

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
```

Проверьте версию в `/health`, вход в панель, наличие сохранённого ключа и [одну карточку в Plex](../INSTALL.md#plex). Если панель неожиданно пустая, не вводите ключи заново. Сверьте подключённый том с записанным именем.

<a id="migrate"></a>
## Перенос после смены имени Docker

Эти шаги рассчитаны на именованный том и новый проект `plex-kinopoisk` с сервисом `kinopoisk` **на том же хосте**. Для другого хоста используйте [восстановление архива](#restore). Если `/data` был папкой хоста, сохраните её подключение в Compose вместо копирования тома.

1. До остановки сохраните значение `identifier` из `/providers/movies` без последнего `.movies` или из `/providers/shows` без `.shows`. Запишите, какая служба запускает старую установку. Отключите её автозапуск на время переноса.
2. [Сделайте копию](#backup) и оставьте старый контейнер остановленным. Сохраните прежнюю папку. Подготовьте новую по [инструкции](../INSTALL.md), пока без запуска.
3. Перенесите `.env`. Добавьте строку `PLEX_PROVIDER_PREFIX=` и после знака равенства вставьте записанный префикс целиком. Это сохранит идентификаторы уже зарегистрированных провайдеров. При новой установке оставьте переменную закомментированной.
4. В новой папке выполните следующие команды. `create` подготавливает контейнер без запуска приложения.

```sh
docker compose build kinopoisk
docker compose create kinopoisk
docker compose ps --all -q kinopoisk
```

5. Последняя команда выдаст `NEW_ID`. Проверьте `docker inspect --format '{{json .Mounts}}' NEW_ID`. Том `/data` должен отличаться от исходного. Подставьте имя исходного тома вместо `OLD_VOLUME` и ID нового контейнера вместо `NEW_ID`. Исходный том подключается только для чтения.

```sh
docker run --rm --network none --user 0 --volumes-from NEW_ID --mount type=volume,src=OLD_VOLUME,dst=/old,readonly plex-kinopoisk:local sh -ec 'test -f /old/cache.sqlite3 && test -z "$(ls -A /data)" && cp -a /old/. /data/ && cmp /old/cache.sqlite3 /data/cache.sqlite3'
```

6. Только после успешного копирования выполните `docker compose up -d`. Проверьте `healthy`, вход, ключи, точные соответствия и прежние `identifier` провайдеров. При необходимости [переустановите службу](#boot). Сохраните прежний том для отката.

**Откат переноса.** Остановите новый проект командой `docker compose stop` в новой папке. В прежней папке выполните `docker compose start` и восстановите её автозапуск. Изменения, сделанные после переноса, останутся в новом томе.

<a id="restore"></a>
## Восстановление из архива

Восстанавливайте только собственный доверенный архив в **пустой том**. Для проверки на том же компьютере задайте в отдельной папке с копией `.env` значения `COMPOSE_PROJECT_NAME=plex-kinopoisk-restore`, `BIND_ADDRESS=127.0.0.1` и свободный `PORT=18765`. Убедитесь, что этот проект не занят. Не подключайте к нему рабочий том. Для полноценного восстановления на чистом хосте перенесите исходный `.env` и внешние файлы.

1. Подготовьте файлы соответствующей версии. Выполните `docker compose build kinopoisk`, затем `docker compose create kinopoisk`. Не запускайте приложение до распаковки.
2. Получите `NEW_ID` командой `docker compose ps --all -q kinopoisk`. Сверьте подключение `/data` через `docker inspect`. Подставьте ID и папку с `data.tar.gz` в команду.

```sh
docker run --rm --network none --user 0 --volumes-from NEW_ID --mount "type=bind,src=BACKUP_DIR,dst=/backup,readonly" plex-kinopoisk:local sh -ec 'test -z "$(ls -A /data)" && tar -xzf /backup/data.tar.gz -C /data && test -f /data/cache.sqlite3'
```

3. Если команда завершилась ошибкой, проверьте путь, наличие `cache.sqlite3` в архиве и пустоту целевого тома. Не очищайте рабочий том.
4. При успехе выполните `docker compose up -d` и `docker compose ps`. Проверьте доступ, настройки, ручные соответствия и журнал. Для копии с сертификатом используйте HTTPS и корректное имя хоста. При переносе со старого имени сохраните прежний префикс идентификатора Plex в `.env`.

<a id="boot"></a>
## Автозапуск и параметры

По умолчанию действует `restart: unless-stopped`. Для запуска после перезагрузки должен работать Docker. На VM с поздним появлением IP можно использовать [пример systemd](../deploy/plex-kinopoisk.service) и [скрипт ожидания адреса](../deploy/wait_for_bind_address.py).

Сначала соберите образ. Укажите в копии службы своего пользователя, группу и абсолютные пути в `WorkingDirectory`, `EnvironmentFile` и `ExecStartPre`. Проверьте доступ пользователя к Docker, наличие Python 3 и команду `ExecStart`, включая файлы HTTPS. Сохраните подготовленную копию как `/etc/systemd/system/plex-kinopoisk.service`.

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now plex-kinopoisk.service
systemctl status plex-kinopoisk.service
docker compose ps
```

Служба однократного запуска может показывать `active (exited)`. Состояние контейнера проверяйте отдельно. У примера нет `ExecStop`, поэтому для остановки контейнера используйте Compose.

Параметры [шаблона .env](../.env.example) действуют при создании контейнера. Переменные `BIND_ADDRESS` и `PORT` задают адрес и порт хоста. Внутренний порт остаётся `8765`. `COOKIE_SECURE`, `TLS_CERT_FILE_HOST` и `TLS_KEY_FILE_HOST` описаны в [разделе HTTPS](panel.md#https). Сервер поддерживает `MAX_HTTP_WORKERS` от 4 до 128, но стандартный `compose.yaml` не передаёт эту переменную из `.env`. По умолчанию используется 32 обработчика.

[Справка Docker о томах](https://docs.docker.com/engine/storage/volumes/) · [Выбор имени проекта Compose](https://docs.docker.com/compose/how-tos/project-name/)
