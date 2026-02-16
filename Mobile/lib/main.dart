import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'app.dart';
import 'api/client.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await loadStoredToken();
  runApp(const ProviderScope(child: App()));
}
