import 'package:flutter/material.dart';
import '../api/api_client.dart';
import '../api/types.dart';

class SpellPickerScreen extends StatefulWidget {
  const SpellPickerScreen({super.key});

  @override
  State<SpellPickerScreen> createState() => _SpellPickerScreenState();
}

class _SpellPickerScreenState extends State<SpellPickerScreen> {
  List<SrdSpell> _spells = [];
  List<SrdSpell> _filtered = [];
  bool _loading = true;
  String _search = '';
  int? _levelFilter;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await ApiClient.srdSpells(level: _levelFilter);
      if (mounted) {
        setState(() {
          _spells = list;
          _applyFilter();
          _loading = false;
        });
      }
    } catch (e) {
      if (mounted) setState(() {
        _loading = false;
        _filtered = [];
      });
    }
  }

  void _applyFilter() {
    var list = _spells;
    if (_search.trim().isNotEmpty) {
      final q = _search.trim().toLowerCase();
      list = list.where((s) => s.name.toLowerCase().contains(q)).toList();
    }
    _filtered = list;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('SRD Spells'),
        actions: [
          IconButton(
            icon: const Icon(Icons.close),
            onPressed: () => Navigator.of(context).pop(),
          ),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(8),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    decoration: const InputDecoration(
                      hintText: 'Search',
                      border: OutlineInputBorder(),
                      isDense: true,
                    ),
                    onChanged: (v) {
                      setState(() {
                        _search = v;
                        _applyFilter();
                      });
                    },
                  ),
                ),
                DropdownButton<int?>(
                  value: _levelFilter,
                  hint: const Text('Level'),
                  items: [
                    const DropdownMenuItem(value: null, child: Text('All')),
                    ...List.generate(10, (i) => DropdownMenuItem(value: i, child: Text('$i'))),
                  ],
                  onChanged: (v) {
                    setState(() {
                      _levelFilter = v;
                      _load();
                    });
                  },
                ),
              ],
            ),
          ),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : ListView.builder(
                    itemCount: _filtered.length,
                    itemBuilder: (context, i) {
                      final s = _filtered[i];
                      return ListTile(
                        title: Text(s.name),
                        subtitle: Text('Level ${s.level}${s.school != null ? ' · ${s.school}' : ''}'),
                        onTap: () => Navigator.of(context).pop(s.slug),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
