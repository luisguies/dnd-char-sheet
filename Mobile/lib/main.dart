import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'app.dart';
import 'api/client.dart';
import 'router.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await loadStoredToken();
  onSessionExpired = () => appRouter.go('/login');
  runApp(const ProviderScope(child: App()));
}
