import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppColors {
  static const maroon = Color(0xFF4E272D); // buttons, headings, icons
  static const rose = Color(0xFFA65D5D); // welcome script text
  static const blush = Color(0xFFE8C8CE); // logo heart / soft accents
  static const fieldGrey = Color(0xFFD9D9D9); // input background
  static const cream = Color(0xFFF5F1E8); // cards
  static const background = Colors.white;
}

class AppTheme {
  static ThemeData get light {
    final base = ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(
        seedColor: AppColors.maroon,
        primary: AppColors.maroon,
        surface: AppColors.background,
      ),
      scaffoldBackgroundColor: AppColors.background,
    );
    return base.copyWith(
      textTheme: GoogleFonts.interTextTheme(base.textTheme)
          .apply(bodyColor: Colors.black, displayColor: AppColors.maroon),
    );
  }
}
