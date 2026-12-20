"""Probe the local provider over HTTP or HTTPS."""

import os
import ssl
from http.client import HTTPConnection, HTTPException, HTTPSConnection


def main():
    host = '127.0.0.1'
    port = int(os.environ.get('PORT', '8765'))
    connections = (
        HTTPConnection(host, port, timeout=2),
        HTTPSConnection(host, port, timeout=2, context=ssl._create_unverified_context()),
    )
    for connection in connections:
        try:
            connection.request('GET', '/health')
            return 0 if connection.getresponse().status == 200 else 1
        except (OSError, HTTPException):
            continue
        finally:
            connection.close()
    return 1


if __name__ == '__main__':
    raise SystemExit(main())
