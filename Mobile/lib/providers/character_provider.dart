import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/api_client.dart';
import '../api/types.dart';

final characterIdProvider = StateProvider<String?>((ref) => null);

final characterProvider = FutureProvider.family<Character?, String>((ref, id) async {
  return ApiClient.characterGet(id);
});
