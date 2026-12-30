import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../api/api_client.dart';
import '../api/client.dart';
import '../api/types.dart';

class CampaignsScreen extends StatefulWidget {
  const CampaignsScreen({super.key});

  @override
  State<CampaignsScreen> createState() => _CampaignsScreenState();
}

class _CampaignsScreenState extends State<CampaignsScreen> {
  List<Campaign> _campaigns = [];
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
      final list = await ApiClient.campaignsList();
      if (mounted) setState(() {
        _campaigns = list;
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

  Future<void> _logout() async {
    await clearToken();
    if (mounted) context.go('/login');
  }

  AppBar _appBar() => AppBar(
        title: const Text('Campaigns'),
        actions: [
          IconButton(
            tooltip: 'Log out',
            icon: const Icon(Icons.logout),
            onPressed: _logout,
          ),
        ],
      );

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return Scaffold(
        appBar: _appBar(),
        body: const Center(child: CircularProgressIndicator()),
      );
    }
    if (_error != null) {
      return Scaffold(
        appBar: _appBar(),
        body: Center(child: Text('Error: $_error')),
      );
    }
    return Scaffold(
      appBar: _appBar(),
      body: ListView.builder(
        itemCount: _campaigns.length,
        itemBuilder: (context, i) {
          final c = _campaigns[i];
          return ListTile(
            title: Text(c.name),
            subtitle: Text('Code: ${c.inviteCode}'),
            onTap: () => context.push('/campaign/${c.id}'),
          );
        },
      ),
    );
  }
}
