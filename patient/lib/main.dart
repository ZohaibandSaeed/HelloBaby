import 'package:flutter/material.dart';

import 'theme/app_theme.dart';
import 'screens/sign_in_page.dart';

void main() => runApp(const HelloBabyApp());

class HelloBabyApp extends StatelessWidget {
  const HelloBabyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Hello Baby',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      home: const SignInPage(),
    );
  }
}
