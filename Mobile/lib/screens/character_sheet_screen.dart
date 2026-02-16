import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/api_client.dart';
import '../api/types.dart';
import '../api/client.dart';
import 'spell_picker_screen.dart';

class CharacterSheetScreen extends ConsumerStatefulWidget {
  const CharacterSheetScreen({super.key, required this.characterId});
  final String characterId;

  @override
  ConsumerState<CharacterSheetScreen> createState() => _CharacterSheetScreenState();
}

class _CharacterSheetScreenState extends ConsumerState<CharacterSheetScreen> {
  Character? _character;
  bool _loading = true;
  String? _error;
  String? _token;

  @override
  void initState() {
    super.initState();
    _token = null; // TODO: from auth storage
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final c = await ApiClient.characterGet(widget.characterId);
      if (mounted) setState(() {
        _character = c;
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

  Future<void> _patch(Map<String, dynamic> patch) async {
    if (_character == null) return;
    try {
      final updated = await ApiClient.characterPatch(widget.characterId, patch);
      if (mounted) setState(() => _character = updated);
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return Scaffold(
        appBar: AppBar(title: const Text('Character')),
        body: const Center(child: CircularProgressIndicator()),
      );
    }
    if (_error != null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Character')),
        body: Center(child: Text('Error: $_error')),
      );
    }
    final c = _character!;
    final s = c.sheet;
    return DefaultTabController(
      length: 4,
      child: Scaffold(
        appBar: AppBar(
          title: Text(s.name.isEmpty ? 'Character' : s.name),
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Core'),
              Tab(text: 'Combat'),
              Tab(text: 'Spells'),
              Tab(text: 'Notes'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            _CoreTab(sheet: s, onPatch: _patch),
            _CombatTab(sheet: s, onPatch: _patch),
            _SpellsTab(characterId: widget.characterId, sheet: s, onPatch: _patch),
            _NotesTab(sheet: s, onPatch: _patch),
          ],
        ),
      ),
    );
  }
}

class _CoreTab extends StatelessWidget {
  const _CoreTab({required this.sheet, required this.onPatch});
  final CharacterSheet sheet;
  final void Function(Map<String, dynamic>) onPatch;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        _field('Name', sheet.name, (v) => onPatch({'name': v})),
        _field('Class', sheet.characterClass, (v) => onPatch({'class': v})),
        _numberField('Level', sheet.level, 1, 20, (v) => onPatch({'level': v})),
        if (sheet.abilityScores != null) ...[
          const SizedBox(height: 12),
          const Text('Ability scores', style: TextStyle(fontWeight: FontWeight.bold)),
          ...['str', 'dex', 'con', 'int', 'wis', 'cha'].map((key) {
            final val = sheet.abilityScores![key] ?? 10;
            return _numberField(key.toUpperCase(), val, 1, 30, (v) {
              final m = Map<String, int>.from(sheet.abilityScores!);
              m[key] = v;
              onPatch({'abilityScores': m});
            });
          }),
        ],
      ],
    );
  }
}

class _CombatTab extends StatelessWidget {
  const _CombatTab({required this.sheet, required this.onPatch});
  final CharacterSheet sheet;
  final void Function(Map<String, dynamic>) onPatch;

  @override
  Widget build(BuildContext context) {
    final hpCurrent = sheet.hitPointCurrent ?? 0;
    final hpMax = sheet.hitPointMax ?? 0;
    final temp = sheet.tempHitPoints ?? 0;
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        _numberField('AC', sheet.armorClass ?? 10, 0, 99, (v) => onPatch({'armorClass': v})),
        _numberField('Initiative', sheet.initiative ?? 0, -99, 99, (v) => onPatch({'initiative': v})),
        _numberField('Speed', sheet.speed ?? 30, 0, 999, (v) => onPatch({'speed': v})),
        const Divider(),
        const Text('Hit points', style: TextStyle(fontWeight: FontWeight.bold)),
        Row(
          children: [
            Expanded(
              child: _numberField('Current', hpCurrent, 0, 999, (v) => onPatch({'hitPointCurrent': v})),
            ),
            const Text(' / '),
            Expanded(
              child: _numberField('Max', hpMax, 0, 999, (v) => onPatch({'hitPointMax': v})),
            ),
          ],
        ),
        _numberField('Temp HP', temp, 0, 999, (v) => onPatch({'tempHitPoints': v})),
        _field('Hit dice', sheet.hitDice ?? '', (v) => onPatch({'hitDice': v})),
      ],
    );
  }
}

class _SpellsTab extends StatelessWidget {
  const _SpellsTab({required this.characterId, required this.sheet, required this.onPatch});
  final String characterId;
  final CharacterSheet sheet;
  final void Function(Map<String, dynamic>) onPatch;

  @override
  Widget build(BuildContext context) {
    final slots = sheet.spellSlots ?? {};
    final used = sheet.spellSlotsUsed ?? {};
    final slotKeys = ['level1', 'level2', 'level3', 'level4', 'level5', 'level6', 'level7', 'level8', 'level9'];
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Spell slots', style: TextStyle(fontWeight: FontWeight.bold)),
        ...slotKeys.map((key) {
          final total = slots[key] ?? 0;
          if (total == 0) return const SizedBox.shrink();
          final u = used[key] ?? 0;
          final level = key.replaceFirst('level', '');
          return Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Row(
              children: [
                Text('Level $level: '),
                ...List.generate(total, (i) {
                  final isUsed = i < u;
                  return Padding(
                    padding: const EdgeInsets.only(right: 4),
                    child: GestureDetector(
                      onTap: () {
                        final newUsed = Map<String, int>.from(used);
                        newUsed[key] = isUsed ? (u - 1) : (u + 1);
                        onPatch({'spellSlotsUsed': newUsed});
                      },
                      child: Container(
                        width: 24,
                        height: 24,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: isUsed ? Colors.grey : Colors.amber.shade100,
                          border: Border.all(),
                        ),
                      ),
                    ),
                  );
                }),
              ],
            ),
          );
        }),
        const SizedBox(height: 16),
        const Text('Known / prepared spells', style: TextStyle(fontWeight: FontWeight.bold)),
        ListTile(
          title: const Text('Add spell (SRD)'),
          trailing: const Icon(Icons.add),
          onTap: () async {
            final slug = await Navigator.of(context).push<String>(
              MaterialPageRoute(builder: (_) => const SpellPickerScreen()),
            );
            if (slug == null) return;
            final known = List<String>.from(sheet.spellsKnown ?? []);
            if (known.contains(slug)) return;
            known.add(slug);
            onPatch({'spellsKnown': known});
          },
        ),
        ...(sheet.spellsKnown ?? []).map((slug) => ListTile(
          title: Text(slug),
          trailing: IconButton(
            icon: const Icon(Icons.remove_circle_outline),
            onPressed: () {
              final known = List<String>.from(sheet.spellsKnown ?? []);
              known.remove(slug);
              onPatch({'spellsKnown': known});
            },
          ),
        )),
      ],
    );
  }
}

class _NotesTab extends StatefulWidget {
  const _NotesTab({required this.sheet, required this.onPatch});
  final CharacterSheet sheet;
  final void Function(Map<String, dynamic>) onPatch;

  @override
  State<_NotesTab> createState() => _NotesTabState();
}

class _NotesTabState extends State<_NotesTab> {
  late TextEditingController _controller;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController(text: widget.sheet.notes ?? '');
  }

  @override
  void didUpdateWidget(_NotesTab oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.sheet.notes != widget.sheet.notes && _controller.text != (widget.sheet.notes ?? '')) {
      _controller.text = widget.sheet.notes ?? '';
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: TextField(
        controller: _controller,
        maxLines: null,
        decoration: const InputDecoration(
          labelText: 'Notes',
          alignLabelWithHint: true,
        ),
        onChanged: (v) => widget.onPatch({'notes': v}),
      ),
    );
  }
}

Widget _field(String label, String value, void Function(String) onSave) {
  return Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: TextFormField(
      initialValue: value,
      decoration: InputDecoration(labelText: label),
      onChanged: onSave,
    ),
  );
}

Widget _numberField(String label, int value, int min, int max, void Function(int) onSave) {
  return Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: TextFormField(
      initialValue: value.toString(),
      decoration: InputDecoration(labelText: label),
      keyboardType: TextInputType.number,
      onChanged: (v) {
        final n = int.tryParse(v);
        if (n != null && n >= min && n <= max) onSave(n);
      },
    ),
  );
}
