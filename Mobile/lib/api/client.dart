import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';

const String kApiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://localhost:4000',
);

const String _tokenKey = 'accessToken';

final dio = Dio(BaseOptions(
  baseUrl: kApiBaseUrl,
  connectTimeout: const Duration(seconds: 10),
  receiveTimeout: const Duration(seconds: 10),
  headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
));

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

Future<void> saveToken(String token) async {
  setAuthToken(token);
  final prefs = await SharedPreferences.getInstance();
  await prefs.setString(_tokenKey, token);
}

Future<void> clearToken() async {
  setAuthToken(null);
  final prefs = await SharedPreferences.getInstance();
  await prefs.remove(_tokenKey);
}
