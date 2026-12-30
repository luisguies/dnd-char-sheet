import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:dnd_char_sheet_mobile/api/auth.dart';
import 'package:dnd_char_sheet_mobile/api/client.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _FakeAdapter implements HttpClientAdapter {
  _FakeAdapter(this.handler);
  final (int, Object) Function(RequestOptions) handler;

  @override
  Future<ResponseBody> fetch(RequestOptions options, Stream<Uint8List>? _, Future<void>? __) async {
    final (status, body) = handler(options);
    return ResponseBody.fromString(jsonEncode(body), status, headers: {
      Headers.contentTypeHeader: [Headers.jsonContentType],
    });
  }

  @override
  void close({bool force = false}) {}
}

void _serve(Dio client, (int, Object) Function(RequestOptions) handler) {
  client.httpClientAdapter = _FakeAdapter(handler);
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    onSessionExpired = null;
    await clearToken();
  });

  test('PKCE challenge matches the RFC 7636 example', () {
    expect(
      pkceChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'),
      'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    );
  });

  test('Discord login exchanges the code and stores tokens', () async {
    late Map<String, String> start;
    _serve(authDio, (o) {
      final body = o.data as Map;
      if (body.isEmpty) return (400, {'error': 'invalid'});
      expect(body['code'], 'abc');
      expect(pkceChallenge(body['codeVerifier'] as String), start['code_challenge']);
      return (200, {'accessToken': 'a1', 'refreshToken': 'r1'});
    });

    final ok = await loginWithDiscord(browserAuth: (url) async {
      start = Uri.parse(url).queryParameters;
      return 'dndcharsheet://auth?code=abc&state=${start['state']}';
    });

    expect(ok, isTrue);
    expect(dio.options.headers['Authorization'], 'Bearer a1');
    final prefs = await SharedPreferences.getInstance();
    expect(prefs.getString('refreshToken'), 'r1');
  });

  test('Cancelling the browser leaves the user logged out', () async {
    _serve(authDio, (_) => (400, {}));
    final ok = await loginWithDiscord(
      browserAuth: (_) async => throw PlatformException(code: 'CANCELED'),
    );
    expect(ok, isFalse);
    expect(isLoggedIn, isFalse);
  });

  test('A callback with the wrong state is rejected', () async {
    _serve(authDio, (_) => (400, {}));
    await expectLater(
      loginWithDiscord(browserAuth: (_) async => 'dndcharsheet://auth?code=abc&state=x'),
      throwsA(isA<LoginException>()),
    );
    expect(isLoggedIn, isFalse);
  });

  test('An outdated server is reported before opening the browser', () async {
    _serve(authDio, (_) => (404, {}));
    await expectLater(
      loginWithDiscord(browserAuth: (_) async => fail('browser opened')),
      throwsA(isA<LoginException>()),
    );
  });

  test('An expired access token is renewed and the request retried', () async {
    await saveToken('old', refreshToken: 'r1');
    var refreshes = 0;
    _serve(authDio, (_) {
      refreshes++;
      return (200, {'accessToken': 'new'});
    });
    _serve(dio, (o) => o.headers['Authorization'] == 'Bearer new' ? (200, ['ok']) : (401, {}));

    final results = await Future.wait([dio.get<List>('/x'), dio.get<List>('/y')]);
    expect(results.map((r) => r.data), [['ok'], ['ok']]);
    expect(refreshes, 1);
  });

  test('A rejected session is cleared', () async {
    await saveToken('old', refreshToken: 'r1');
    var expired = false;
    onSessionExpired = () => expired = true;
    _serve(authDio, (_) => (401, {}));
    _serve(dio, (_) => (401, {}));

    await expectLater(dio.get<List>('/x'), throwsA(isA<DioException>()));
    expect(expired, isTrue);
    expect(isLoggedIn, isFalse);
  });
}
