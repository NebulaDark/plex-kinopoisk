"""Reset or set the local plex-kinopoisk panel password from the container console.

Run with: docker compose exec -it kinopoisk python -m app.auth_admin
The password is read interactively and is never echoed or logged.
"""
import getpass
import os

from .storage import Store


def main():
    store = Store(os.getenv('DATA_DIR', '/data'))
    username = input('Administrator username: ').strip()
    password = getpass.getpass('New password (12–128 characters): ')
    confirmation = getpass.getpass('Repeat new password: ')
    if password != confirmation:
        raise SystemExit('Passwords do not match.')
    try:
        store.configure_auth(store.auth_enabled(), username, password)
    except ValueError as exc:
        raise SystemExit('Invalid username or password length.') from exc
    raise SystemExit(
        'Credentials saved. Restart the container to apply the change: '
        'docker compose restart kinopoisk'
    )


if __name__ == '__main__':
    main()
