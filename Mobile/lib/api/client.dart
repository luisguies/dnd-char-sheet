import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';

const String kApiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://localhost:4000',
);

const String _tokenKey = 'accessToken';
const String _refreshTokenKey = 'refreshToken';

BaseOptions _baseOptions() => BaseOptions(
      baseUrl: kApiBaseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 10),
      headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
    );

final Dio dio = Dio(_baseOptions())..interceptors.add(_authInterceptor);

/// Client for the `/auth` endpoints. It sends no access token and never retries.
final authDio = Dio(_baseOptions());

/// Called when the server rejects the session and it cannot be renewed.
void Function()? onSessionExpired;

Future<String?>? _refreshing;

bool get isLoggedIn => dio.options.headers.containsKey('Authorization');

final _authInterceptor = InterceptorsWrapper(
  onError: (error, handler) async {
    final request = error.requestOptions;
    if (error.response?.statusCode != 401 || request.extra['retried'] == true) {
      handler.next(error);
      return;
    }

    String? token;
    try {
      final current = dio.options.headers['Authorization'] as String?;
      if (current != null && current != request.headers['Authorization']) {
        // Another request already renewed the token.
        token = current.substring('Bearer '.length);
      } else {
        token = await (_refreshing ??=
            _refreshAccessToken().whenComplete(() => _refreshing = null));
      }
    } on DioException catch (e) {
      // Network or server trouble: keep the session.
      handler.next(e);
      return;
    }

    if (token == null) {
      await clearToken();
      onSessionExpired?.call();
      handler.next(error);
      return;
    }

    request.extra['retried'] = true;
    request.headers['Authorization'] = 'Bearer $token';
    try {
      handler.resolve(await dio.fetch<dynamic>(request));
    } on DioException catch (e) {
      handler.next(e);
    }
  },
);

/// Returns a new access token, or null if the session is over.
Future<String?> _refreshAccessToken() async {
  final prefs = await SharedPreferences.getInstance();
  final refreshToken = prefs.getString(_refreshTokenKey);
  if (refreshToken == null) return null;
  try {
    final r = await authDio.post<Map<String, dynamic>>(
      '/auth/refresh',
      data: {'refreshToken': refreshToken},
    );
    final token = r.data?['accessToken'] as String?;
    if (token != null) await saveToken(token, refreshToken: refreshToken);
    return token;
  } on DioException catch (e) {
    final status = e.response?.statusCode;
    if (status == 400 || status == 401) return null;
    rethrow;
  }
}

void setAuthToken(String? token) {
  if (token == null) {
    dio.options.headers.remove('Authorization');
  } else {
    dio.options.headers['Authorization'] = 'Bearer $token';
  }
}

Future<void> loadStoredToken() async {
  final prefs = await SharedPreferences.getInstance();
  final token = prefs.getString(_tokenKey);
  if (token != null) setAuthToken(token);
}

Future<void> saveToken(String token, {String? refreshToken}) async {
  setAuthToken(token);
  final prefs = await SharedPreferences.getInstance();
  await prefs.setString(_tokenKey, token);
  if (refreshToken != null) {
    await prefs.setString(_refreshTokenKey, refreshToken);
  } else {
    await prefs.remove(_refreshTokenKey);
  }
}

Future<void> clearToken() async {
  setAuthToken(null);
  final prefs = await SharedPreferences.getInstance();
  await prefs.remove(_tokenKey);
  await prefs.remove(_refreshTokenKey);
}
