import 'dart:convert';
import 'dart:math';

import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';
import 'package:flutter/services.dart';
import 'package:flutter_web_auth_2/flutter_web_auth_2.dart';

import 'client.dart';

/// Must match `MOBILE_CALLBACK_URL` on the server and the Android manifest.
const String kAuthCallbackScheme = 'dndcharsheet';

typedef BrowserAuth = Future<String> Function(String url);

class LoginException implements Exception {
  const LoginException(this.message);
  final String message;

  @override
  String toString() => message;
}

String _base64Url(List<int> bytes) => base64UrlEncode(bytes).replaceAll('=', '');

String _randomString() {
  final random = Random.secure();
  return _base64Url(List<int>.generate(32, (_) => random.nextInt(256)));
}

String pkceChallenge(String verifier) =>
    _base64Url(sha256.convert(ascii.encode(verifier)).bytes);

Future<String> _openBrowser(String url) => FlutterWebAuth2.authenticate(
      url: url,
      callbackUrlScheme: kAuthCallbackScheme,
    );

/// Signs in with Discord in the browser. Returns false if the user cancelled.
Future<bool> loginWithDiscord({BrowserAuth browserAuth = _openBrowser}) async {
  try {
    await _ensureServerSupportsMobileLogin();

    final verifier = _randomString();
    final state = _randomString();
    final url = Uri.parse('$kApiBaseUrl/auth/discord/start').replace(
      queryParameters: {
        'client': 'mobile',
        'code_challenge': pkceChallenge(verifier),
        'state': state,
      },
    );

    final String result;
    try {
      result = await browserAuth(url.toString());
    } on PlatformException catch (e) {
      if (e.code == 'CANCELED') return false;
      throw const LoginException('Could not open the browser to log in.');
    }

    final params = Uri.parse(result).queryParameters;
    if (params['state'] != state) {
      throw const LoginException('Login response was invalid. Please try again.');
    }
    // Discord returns no code when the user declines on the consent page.
    if (params['error'] == 'missing_code') return false;
    final code = params['code'];
    if (code == null) {
      throw const LoginException('Discord login failed. Please try again.');
    }

    final r = await authDio.post<Map<String, dynamic>>(
      '/auth/mobile/exchange',
      data: {'code': code, 'codeVerifier': verifier},
    );
    await saveToken(
      r.data!['accessToken'] as String,
      refreshToken: r.data!['refreshToken'] as String,
    );
    return true;
  } on DioException catch (e) {
    throw LoginException(
      e.response == null
          ? 'Could not reach the server. Check your connection.'
          : 'Login failed. Please try again.',
    );
  }
}

/// Older servers ignore mobile login and would strand the user on the website.
Future<void> _ensureServerSupportsMobileLogin() async {
  final r = await authDio.post<dynamic>(
    '/auth/mobile/exchange',
    data: <String, dynamic>{},
    options: Options(validateStatus: (s) => s == 400 || s == 404),
  );
  if (r.statusCode == 404) {
    throw const LoginException(
      'The server needs to be updated before Discord login works in the app.',
    );
  }
}
