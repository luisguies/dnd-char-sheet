import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('D&D Character Sheet')),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text('Welcome'),
            const SizedBox(height: 16),
            FilledButton(
              onPressed: () => context.go('/login'),
              child: const Text('Log in'),
            ),
            const SizedBox(height: 8),
            FilledButton.tonal(
              onPressed: () => context.go('/campaigns'),
              child: const Text('My campaigns'),
            ),
          ],
        ),
      ),
    );
  }
}
