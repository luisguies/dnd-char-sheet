/// API types aligned with Server OpenAPI / Zod schemas.

class Campaign {
  final String id;
  final String name;
  final String inviteCode;
  Campaign({required this.id, required this.name, required this.inviteCode});

  factory Campaign.fromJson(Map<String, dynamic> json) {
    return Campaign(
      id: json['_id'] as String,
      name: json['name'] as String,
      inviteCode: json['inviteCode'] as String,
    );
  }
}

class CharacterSheet {
  final String name;
  final String characterClass;
  final int level;
  final int? hitPointMax;
  final int? hitPointCurrent;
  final int? tempHitPoints;
  final Map<String, int>? spellSlots;
  final Map<String, int>? spellSlotsUsed;
  final List<String>? spellsKnown;
  final List<String>? spellsPrepared;
  final Map<String, int>? abilityScores;
  final int? armorClass;
  final int? initiative;
  final int? speed;
  final String? hitDice;
  final Map<String, dynamic>? deathSaves;
  final String? notes;

  CharacterSheet({
    this.name = '',
    this.characterClass = '',
    this.level = 1,
    this.hitPointMax,
    this.hitPointCurrent,
    this.tempHitPoints,
    this.spellSlots,
    this.spellSlotsUsed,
    this.spellsKnown,
    this.spellsPrepared,
    this.abilityScores,
    this.armorClass,
    this.initiative,
    this.speed,
    this.hitDice,
    this.deathSaves,
    this.notes,
  });

  factory CharacterSheet.fromJson(Map<String, dynamic> json) {
    return CharacterSheet(
      name: json['name'] as String? ?? '',
      characterClass: json['class'] as String? ?? '',
      level: (json['level'] as num?)?.toInt() ?? 1,
      hitPointMax: (json['hitPointMax'] as num?)?.toInt(),
      hitPointCurrent: (json['hitPointCurrent'] as num?)?.toInt(),
      tempHitPoints: (json['tempHitPoints'] as num?)?.toInt(),
      spellSlots: (json['spellSlots'] as Map<String, dynamic>?)?.map(
        (k, v) => MapEntry(k, (v as num).toInt()),
      ),
      spellSlotsUsed: (json['spellSlotsUsed'] as Map<String, dynamic>?)?.map(
        (k, v) => MapEntry(k, (v as num).toInt()),
      ),
      spellsKnown: (json['spellsKnown'] as List<dynamic>?)?.cast<String>(),
      spellsPrepared: (json['spellsPrepared'] as List<dynamic>?)?.cast<String>(),
      abilityScores: (json['abilityScores'] as Map<String, dynamic>?)?.map(
        (k, v) => MapEntry(k, (v as num).toInt()),
      ),
      armorClass: (json['armorClass'] as num?)?.toInt(),
      initiative: (json['initiative'] as num?)?.toInt(),
      speed: (json['speed'] as num?)?.toInt(),
      hitDice: json['hitDice'] as String?,
      deathSaves: json['deathSaves'] as Map<String, dynamic>?,
      notes: json['notes'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
        'name': name,
        'class': characterClass,
        'level': level,
        'hitPointMax': hitPointMax,
        'hitPointCurrent': hitPointCurrent,
        'tempHitPoints': tempHitPoints,
        'spellSlots': spellSlots,
        'spellSlotsUsed': spellSlotsUsed,
        'spellsKnown': spellsKnown,
        'spellsPrepared': spellsPrepared,
        'abilityScores': abilityScores,
        'armorClass': armorClass,
        'initiative': initiative,
        'speed': speed,
        'hitDice': hitDice,
        'deathSaves': deathSaves,
        'notes': notes,
      };
}

class Character {
  final String id;
  final String campaignId;
  final String ownerUserId;
  final CharacterSheet sheet;
  final String updatedAt;
  final String createdAt;

  Character({
    required this.id,
    required this.campaignId,
    required this.ownerUserId,
    required this.sheet,
    required this.updatedAt,
    required this.createdAt,
  });

  factory Character.fromJson(Map<String, dynamic> json) {
    return Character(
      id: json['_id'] as String,
      campaignId: json['campaignId'] as String,
      ownerUserId: json['ownerUserId'] as String,
      sheet: CharacterSheet.fromJson(
        (json['sheet'] as Map<String, dynamic>?) ?? {},
      ),
      updatedAt: json['updatedAt'] as String,
      createdAt: json['createdAt'] as String,
    );
  }
}

class SrdSpell {
  final String id;
  final String slug;
  final String name;
  final int level;
  final String? school;
  final String? description;

  SrdSpell({
    required this.id,
    required this.slug,
    required this.name,
    required this.level,
    this.school,
    this.description,
  });

  factory SrdSpell.fromJson(Map<String, dynamic> json) {
    return SrdSpell(
      id: json['_id'] as String,
      slug: json['slug'] as String,
      name: json['name'] as String,
      level: (json['level'] as num).toInt(),
      school: json['school'] as String?,
      description: json['description'] as String?,
    );
  }
}
