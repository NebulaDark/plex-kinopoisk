<h1 align="center">
  <img src="docs/assets/logo.svg" width="80" alt=""><br>
  plex-kinopoisk
</h1>

<p align="center">
  <a href="https://github.com/NebulaDark/plex-kinopoisk/releases/tag/v0.3.0"><img src="docs/assets/version.svg" alt="Release v0.3.0"></a>
  <a href="INSTALL.md#plex"><img src="docs/assets/plex.svg" alt="Plex Media Server 1.43+"></a>
  <a href="INSTALL.md"><img src="docs/assets/docker.svg" alt="Docker Compose"></a>
  <a href="docs/panel.md"><img src="docs/assets/languages.svg" alt="UI RU / EN"></a>
</p>

<p align="center"><strong>Русский</strong> · <a href="README.en.md">English</a></p>

**Русские названия, описания, постеры и рейтинги КиноПоиска в Plex.** Сервис работает в Docker и отвечает Plex Media Server 1.43+ по HTTP или HTTPS. Подключается через **Metadata Agents**. Ему не нужен доступ к видеофайлам или базе Plex.

[Скачать v0.3.0](https://github.com/NebulaDark/plex-kinopoisk/releases/tag/v0.3.0) · [Установить на Windows или Linux](INSTALL.md) · [Обновить установку](docs/operations.md#update) · [Решить проблему](docs/troubleshooting.md)

> [!IMPORTANT]
> При первом запуске **панель открыта без пароля**. Любой, кому доступен порт, может менять настройки. Начните с `127.0.0.1`. Для доступа по сети [настройте защиту](docs/panel.md#security). При переходе со старой версии ключ администратора больше не действует. Если меняется имя проекта Docker, [сначала перенесите данные](INSTALL.md#переход-с-предыдущего-имени).

![Панель Cinema с последним запросом Plex и состоянием источников](docs/assets/overview-ru.png)

*Панель Cinema с демонстрационными данными. Фильмы и настройки на снимках приведены для примера.*

## Как это работает

`Plex Media Server → plex-kinopoisk → Kinopoisk Unofficial API`

Plex находит файл в библиотеке и запрашивает метаданные. Сервис ищет совпадение, собирает карточку и сохраняет ответы источников в кэше. Plex сам решает, какие поля и изображения показать с учётом приоритета провайдеров и заблокированных полей.

| Что хотите сделать | Куда перейти |
| --- | --- |
| Запустить сервис на компьютере с Plex или на отдельной VM | [Установка и выбор адреса](INSTALL.md#network) |
| Подключить фильмы, сериалы, сезоны и эпизоды | [Два провайдера и два агента Plex](INSTALL.md#plex) |
| Найти фильм по ID или исправить совпадение | [Поиск и точное сопоставление](docs/panel.md#search) |
| Выбрать рейтинг, настроить кэш и частоту запросов | [Источники и метаданные](docs/panel.md#sources) |
| Включить пароль, HTTPS или список разрешённых IP | [Безопасность](docs/panel.md#security) |
| Сохранить настройки или восстановить их на другом хосте | [Резервная копия и восстановление](docs/operations.md#backup) |
| Разобраться, почему в панели есть постер, а в Plex его нет | [Диагностика по журналу](docs/troubleshooting.md#metadata) |

## Быстрый старт

Для **новой установки** с Git и работающим Docker Compose на том же компьютере, где Plex запущен как обычное приложение. Для ZIP, удалённой VM и Plex в контейнере используйте [пошаговую инструкцию](INSTALL.md).

```sh
git clone https://github.com/NebulaDark/plex-kinopoisk.git
cd plex-kinopoisk
docker compose up -d --build
docker compose ps
```

1. Дождитесь `healthy` и откройте [панель Cinema](http://127.0.0.1:8765/).
2. В **Источниках** сохраните ключ [Kinopoisk Unofficial](https://kinopoiskapiunofficial.tech/) и нажмите **Проверить**. Для первого запуска достаточно одного ключа.
3. В **Поиске** выберите **Фильмы** и введите `kp-301`. Должна открываться карточка «Матрицы».
4. В Plex [добавьте провайдеров, создайте агентов и назначьте их библиотекам](INSTALL.md#plex). Начните с одной тестовой карточки.

| Что подключить | Адрес для локальной установки |
| --- | --- |
| Kinopoisk Movies | `http://127.0.0.1:8765/providers/movies` |
| Kinopoisk Shows | `http://127.0.0.1:8765/providers/shows` |

## Возможности и ограничения

- Панель на русском и английском языках. В обзоре видны последние успешные запросы Plex с карточками из кэша.
- Фильмы и сериалы, актёры, съёмочная группа, постеры, фоны, возрастная маркировка и рейтинги. Заполнение зависит от данных источника.
- Дополнительные источники TMDb, Fanart.tv и OMDb подключаются по отдельности. Для изображений Fanart.tv нужен также TMDb.
- Видео и рецензии можно посмотреть в предпросмотре. Маршрут `/extras` возвращает пустой список. Воспроизведение удалённых трейлеров в Plex через этот провайдер не поддерживается.

[Проверки и план проекта](PLAN.md) · [Протокол Plex](https://developer.plex.tv/pms/) · [Сообщить о проблеме](https://github.com/NebulaDark/plex-kinopoisk/issues)

Независимый проект. Он не связан с Plex Inc., Яндексом или КиноПоиском. Учитывайте условия использования API и изображений выбранных источников.
