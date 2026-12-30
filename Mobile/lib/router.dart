import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'api/client.dart';
import 'screens/login_screen.dart';
import 'screens/home_screen.dart';
import 'screens/campaigns_screen.dart';
import 'screens/campaign_characters_screen.dart';
import 'screens/character_sheet_screen.dart';

final appRouter = GoRouter(
  initialLocation: '/',
  redirect: (context, state) {
    final path = state.matchedLocation;
    if (isLoggedIn) return path == '/login' ? '/campaigns' : null;
    return path == '/' || path == '/login' ? null : '/login';
  },
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => const HomeScreen(),
    ),
    GoRoute(
      path: '/login',
      builder: (context, state) => const LoginScreen(),
    ),
    GoRoute(
      path: '/campaigns',
      builder: (context, state) => const CampaignsScreen(),
    ),
    GoRoute(
      path: '/campaign/:id',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return CampaignCharactersScreen(campaignId: id);
      },
    ),
    GoRoute(
      path: '/character/:id',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return CharacterSheetScreen(characterId: id);
      },
    ),
  ],
);
