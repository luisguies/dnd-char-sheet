import 'package:dio/dio.dart';
import 'client.dart';
import 'types.dart';

class ApiClient {
  static Future<List<Campaign>> campaignsList() async {
    final r = await dio.get<List>('/api/campaigns');
    return (r.data ?? []).map((e) => Campaign.fromJson(e as Map<String, dynamic>)).toList();
  }

  static Future<Campaign> campaignsCreate(String name) async {
    final r = await dio.post<Map<String, dynamic>>(
      '/api/campaigns',
      data: {'name': name},
    );
    return Campaign.fromJson(r.data!);
  }

  static Future<Campaign> campaignsJoin(String inviteCode) async {
    final r = await dio.post<Map<String, dynamic>>(
      '/api/campaigns/join',
      data: {'inviteCode': inviteCode},
    );
    return Campaign.fromJson(r.data!);
  }

  static Future<List<Character>> campaignCharacters(String campaignId) async {
    final r = await dio.get<List>('/api/campaigns/$campaignId/characters');
    return (r.data ?? []).map((e) => Character.fromJson(e as Map<String, dynamic>)).toList();
  }

  static Future<Character> characterGet(String id) async {
    final r = await dio.get<Map<String, dynamic>>('/api/characters/$id');
    return Character.fromJson(r.data!);
  }

  static Future<Character> characterCreate(String campaignId, [Map<String, dynamic>? sheet]) async {
    final r = await dio.post<Map<String, dynamic>>(
      '/api/characters',
      data: {'campaignId': campaignId, if (sheet != null) 'sheet': sheet},
    );
    return Character.fromJson(r.data!);
  }

  static Future<Character> characterPatch(String id, Map<String, dynamic> patch) async {
    final r = await dio.patch<Map<String, dynamic>>(
      '/api/characters/$id',
      data: patch,
    );
    return Character.fromJson(r.data!);
  }

  static Future<List<SrdSpell>> srdSpells({String? search, int? level}) async {
    final q = <String, dynamic>{};
    if (search != null && search.isNotEmpty) q['search'] = search;
    if (level != null) q['level'] = level;
    final r = await dio.get<List>('/api/srd/spells', queryParameters: q);
    return (r.data ?? []).map((e) => SrdSpell.fromJson(e as Map<String, dynamic>)).toList();
  }
}
