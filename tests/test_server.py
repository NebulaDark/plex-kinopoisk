import json
import tempfile
import threading
import unittest
from http.client import HTTPConnection
from http.server import ThreadingHTTPServer

from app.server import Application, handler


class ServerTests(unittest.TestCase):
    credentials = {'username': 'admin', 'password': 'test-password-123'}

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.app = Application(self.tmp.name)
        self.server = ThreadingHTTPServer(('127.0.0.1', 0), handler(self.app))
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown(); self.server.server_close(); self.thread.join()
        self.app.store.db.close(); self.tmp.cleanup()

    def request(self, method, path, body=None, headers=None):
        conn = HTTPConnection('127.0.0.1', self.server.server_port, timeout=5)
        payload = json.dumps(body).encode() if body is not None else None
        all_headers = dict(headers or {})
        if body is not None:
            all_headers['Content-Type'] = 'application/json'
            all_headers['Content-Length'] = str(len(payload))
        conn.request(method, path, payload, all_headers)
        response = conn.getresponse(); data = response.read(); conn.close()
        return response.status, response.getheaders(), data

    def test_health(self):
        status, _, data = self.request('GET', '/health')
        self.assertEqual(200, status)
        self.assertTrue(json.loads(data)['ok'])

    def test_settings_page_is_public(self):
        status, _, data = self.request('GET', '/')
        self.assertEqual(200, status)
        self.assertIn(b'plex-kinopoisk', data)

    def test_favicon_is_public_and_linked_from_the_login_page(self):
        self.app.store.configure_auth(True, **self.credentials)
        _, _, page = self.request('GET', '/')
        self.assertIn(b'<link rel="icon" href="/favicon.ico"', page)

        status, headers, icon = self.request('GET', '/favicon.ico')
        self.assertEqual(200, status)
        self.assertIn(('Content-Type', 'image/x-icon'), headers)
        self.assertTrue(icon.startswith(bytes((0, 0, 1, 0))))

        status, headers, body = self.request('HEAD', '/favicon.ico')
        self.assertEqual(200, status)
        self.assertIn(('Content-Length', str(len(icon))), headers)
        self.assertEqual(b'', body)

    def test_movie_manifest_json(self):
        status, _, data = self.request('GET', '/providers/movies', headers={'Accept':'application/json'})
        body = json.loads(data)['MediaProvider']
        self.assertEqual(200, status)
        self.assertEqual([1], [x['type'] for x in body['Types']])
        self.assertEqual(
            [
                {'type': 'metadata', 'key': '/library/metadata'},
                {'type': 'match', 'key': '/library/metadata/matches'},
            ],
            body['Feature'],
        )

    def test_show_manifest_xml(self):
        status, headers, data = self.request('GET', '/providers/shows', headers={'Accept':'application/xml'})
        self.assertEqual(200, status)
        self.assertIn(('Content-Type', 'application/xml; charset=utf-8'), headers)
        self.assertIn(b'<MediaProvider', data)
        self.assertIn(b'tv.plex.agents.custom.plexkinopoisk.shows', data)

    def test_accepts_route_saved_by_version_010_agent(self):
        self.app.providers['movies'].match = lambda body, lang: []
        status, _, data = self.request(
            'POST',
            '/providers/movies/providers/movies/library/metadata/matches',
            {'type': 1, 'title': 'Матрица'},
            {'Accept': 'application/json'},
        )
        self.assertEqual(200, status)
        self.assertEqual(0, json.loads(data)['MediaContainer']['size'])

    def test_extras_returns_valid_empty_container(self):
        for path in (
            '/providers/movies/library/metadata/kp-838/extras',
            '/providers/movies/providers/movies/library/metadata/kp-838/extras',
            '/providers/shows/library/metadata/kp-471505/extras',
        ):
            with self.subTest(path=path):
                status, _, data = self.request('GET', path, headers={'Accept':'application/json'})
                self.assertEqual(200, status)
                self.assertEqual([], json.loads(data)['MediaContainer']['Metadata'])

    def test_settings_require_login_and_hide_key(self):
        self.app.store.configure_auth(True, **self.credentials)
        status, _, _ = self.request('GET', '/api/settings')
        self.assertEqual(401, status)
        status, headers, _ = self.request('POST', '/api/login', self.credentials)
        self.assertEqual(200, status)
        cookie = next(v for k,v in headers if k == 'Set-Cookie').split(';',1)[0]
        status, _, data = self.request('POST', '/api/settings', {'kp_key':'very-secret'}, {'Cookie':cookie})
        self.assertEqual(200, status)
        self.assertNotIn(b'very-secret', data)
        self.assertTrue(json.loads(data)['kp_key_configured'])

    def test_request_logs_require_login_and_never_store_query_values(self):
        self.app.store.configure_auth(True, **self.credentials)
        self.request('GET', '/providers/movies?api_key=must-not-be-logged',
                     headers={'Accept':'application/json'})
        self.request('GET', '/not-a-route/also-must-not-be-logged')
        status, _, _ = self.request('GET', '/api/logs')
        self.assertEqual(401, status)
        status, headers, _ = self.request('POST', '/api/login', self.credentials)
        cookie = next(v for k,v in headers if k == 'Set-Cookie').split(';',1)[0]
        status, _, data = self.request('GET', '/api/logs?limit=20', headers={'Cookie':cookie})
        self.assertEqual(200, status)
        decoded=data.decode()
        self.assertIn('/providers/movies',decoded)
        self.assertNotIn('must-not-be-logged',decoded)
        self.assertNotIn('/not-a-route',decoded)

    def test_status_reports_transport(self):
        status, _, data = self.request('GET', '/api/status')
        self.assertEqual(200, status)
        self.assertFalse(json.loads(data)['tls'])

    def test_tls_mode_secures_session_cookie_and_sets_hsts(self):
        self.app.store.configure_auth(True, **self.credentials)
        self.app.tls_enabled = True
        status, headers, _ = self.request('POST', '/api/login', self.credentials)
        self.assertEqual(200, status)
        cookie = next(v for k,v in headers if k == 'Set-Cookie')
        self.assertIn('; Secure', cookie)
        self.assertIn(('Strict-Transport-Security','max-age=31536000'), headers)

    def test_rejects_cross_origin_admin_request(self):
        self.app.store.configure_auth(True, **self.credentials)
        status, _, _ = self.request('POST', '/api/login', self.credentials,
                                    {'Origin':'http://evil.example'})
        self.assertEqual(401, status)

    def test_enabling_panel_auth_revokes_open_access(self):
        status, _, _ = self.request('GET', '/api/settings')
        self.assertEqual(200, status)
        status, _, data = self.request('POST', '/api/auth', {
            'enabled': True, **self.credentials,
            'password_confirm': self.credentials['password'],
        })
        self.assertEqual(200, status)
        self.assertTrue(json.loads(data)['enabled'])
        self.assertEqual(401, self.request('GET', '/api/settings')[0])

    def test_provider_allowlist_leaves_panel_and_health_available(self):
        self.app.store.update({'provider_ip_allowlist': '::1/128'})
        self.assertEqual(403, self.request('GET', '/providers/movies')[0])
        self.assertEqual(403, self.request('GET', '/providers/shows')[0])
        self.assertEqual(200, self.request('GET', '/api/settings')[0])
        self.assertEqual(200, self.request('GET', '/health')[0])
        self.app.store.update({'provider_ip_allowlist': '127.0.0.1/32'})
        self.assertEqual(200, self.request('GET', '/providers/movies')[0])
        self.assertEqual(200, self.request('GET', '/providers/shows')[0])


if __name__ == '__main__': unittest.main()
