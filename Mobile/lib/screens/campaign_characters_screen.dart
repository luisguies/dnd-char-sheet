import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../api/api_client.dart';
import '../api/types.dart';

class CampaignCharactersScreen extends StatefulWidget {
  const CampaignCharactersScreen({super.key, required this.campaignId});
  final String campaignId;

  @override
  State<CampaignCharactersScreen> createState() => _CampaignCharactersScreenState();
}

class _CampaignCharactersScreenState extends State<CampaignCharactersScreen> {
  List<Character> _characters = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await ApiClient.campaignCharacters(widget.campaignId);
      if (mounted) setState(() {
        _characters = list;
        _loading = false;
        _error = null;
      });
    } catch (e) {
      if (mounted) setState(() {
        _loading = false;
        _error = e.toString();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return Scaffold(
        appBar: AppBar(title: const Text('Characters')),
        body: const Center(child: CircularProgressIndicator()),
      );
    }
    if (_error != null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Characters')),
        body: Center(child: Text('Error: $_error')),
      );
    }
    return Scaffold(
      appBar: AppBar(title: const Text('Characters')),
      body: ListView.builder(
        itemCount: _characters.length,
        itemBuilder: (context, i) {
          final c = _characters[i];
          final s = c.sheet;
          return ListTile(
            title: Text(s.name.isEmpty ? 'Unnamed' : s.name),
            subtitle: Text('Level ${s.level} ${s.characterClass}'),
            onTap: () => context.push('/character/${c.id}'),
          );
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          try {
            final created = await ApiClient.characterCreate(widget.campaignId);
            if (mounted) {
              _characters.add(created);
              setState(() {});
              context.push('/character/${created.id}');
            }
          } catch (_) {}
        },
        child: const Icon(Icons.add),
      ),
    );
  }
}
