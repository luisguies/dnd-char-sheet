import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../api/client.dart';

const String kApiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://localhost:4000',
);

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _tokenController = TextEditingController();

  @override
  void dispose() {
    _tokenController.dispose();
    super.dispose();
  }

  Future<void> _saveToken() async {
    final token = _tokenController.text.trim();
    if (token.isEmpty) return;
    await saveToken(token);
    if (mounted) context.go('/campaigns');
  }

  @override
  Widget build(BuildContext context) {
    final loginUrl = '$kApiBaseUrl/auth/discord/start';
    return Scaffold(
      appBar: AppBar(title: const Text('Log in')),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          const Text('Log in with Discord (opens in browser):'),
          const SizedBox(height: 8),
          FilledButton(
            onPressed: () => context.go('/'),
            child: const Text('Open Discord login'),
          ),
          const SizedBox(height: 24),
          const Text('Or paste access token (from web app after Discord login):'),
          const SizedBox(height: 8),
          TextField(
            controller: _tokenController,
            decoration: const InputDecoration(
              hintText: 'Paste token',
              border: OutlineInputBorder(),
            ),
            maxLines: 2,
          ),
          const SizedBox(height: 8),
          FilledButton.tonal(
            onPressed: _saveToken,
            child: const Text('Use token'),
          ),
          const SizedBox(height: 16),
          TextButton(
            onPressed: () => context.go('/'),
            child: const Text('Back'),
          ),
        ],
      ),
    );
  }
}
