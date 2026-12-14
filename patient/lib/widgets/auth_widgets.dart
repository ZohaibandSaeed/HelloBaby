import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:google_fonts/google_fonts.dart';

import '../theme/app_theme.dart';

/// Auth pages ka common background colour
const Color kAuthBackground = Color(0xFFFDFBF7);

/// Logo: heart + baby image + "Hello Baby" text.
/// `assets/images/logo.png` mein sirf icon hona chahiye (text nahi).
class AuthLogo extends StatelessWidget {
  const AuthLogo({super.key});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Image.asset(
          'assets/images/logo.png',
          width: 110,
          height: 120,
          fit: BoxFit.contain,
        ),
        const SizedBox(width: 12),
        Text(
          'Hello\nBaby',
          style: GoogleFonts.archivoBlack(
            fontSize: 34,
            height: 1.05,
            color: AppColors.maroon,
          ),
        ),
      ],
    );
  }
}

/// Grey rounded input field (design ke mutabiq)
class AuthInputField extends StatelessWidget {
  final TextEditingController controller;
  final String label;
  final IconData icon;
  final bool obscure;
  final Widget? suffix;
  final TextInputType? keyboardType;
  final TextInputAction? textInputAction;
  final int? maxLength;
  final List<TextInputFormatter>? inputFormatters;
  final String? Function(String?)? validator;

  const AuthInputField({
    super.key,
    required this.controller,
    required this.label,
    required this.icon,
    this.obscure = false,
    this.suffix,
    this.keyboardType,
    this.textInputAction,
    this.maxLength,
    this.inputFormatters,
    this.validator,
  });

  @override
  Widget build(BuildContext context) {
    return TextFormField(
      controller: controller,
      obscureText: obscure,
      keyboardType: keyboardType,
      textInputAction: textInputAction,
      maxLength: maxLength,
      inputFormatters: inputFormatters,
      validator: validator,
      cursorColor: AppColors.maroon,
      decoration: InputDecoration(
        labelText: label,
        counterText: '', // maxLength ka counter chhupane ke liye
        labelStyle: const TextStyle(
          color: Color(0xFF555555),
          fontWeight: FontWeight.w600,
        ),
        floatingLabelStyle: const TextStyle(color: AppColors.maroon),
        prefixIcon: Icon(icon, color: AppColors.maroon),
        suffixIcon: suffix,
        filled: true,
        fillColor: AppColors.fieldGrey,
        contentPadding: const EdgeInsets.symmetric(vertical: 20),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: BorderSide.none,
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: AppColors.maroon, width: 1.5),
        ),
      ),
    );
  }
}

/// Maroon full-width button (Sign In / Sign Up)
class AuthPrimaryButton extends StatelessWidget {
  final String text;
  final bool loading;
  final VoidCallback? onPressed;

  const AuthPrimaryButton({
    super.key,
    required this.text,
    required this.onPressed,
    this.loading = false,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 60,
      child: ElevatedButton(
        onPressed: loading ? null : onPressed,
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.maroon,
          foregroundColor: Colors.white,
          disabledBackgroundColor: AppColors.maroon.withOpacity(0.7),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(10),
          ),
        ),
        child: loading
            ? const SizedBox(
                width: 24,
                height: 24,
                child: CircularProgressIndicator(
                  color: Colors.white,
                  strokeWidth: 2.5,
                ),
              )
            : Text(
                text,
                style: const TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.w500,
                ),
              ),
      ),
    );
  }
}

/// ---------- Or continue with: ----------
class AuthOrDivider extends StatelessWidget {
  const AuthOrDivider({super.key});

  @override
  Widget build(BuildContext context) {
    const line = Expanded(child: Divider(color: Color(0xFFCCCCCC)));
    return const Row(
      children: [
        line,
        Padding(
          padding: EdgeInsets.symmetric(horizontal: 12),
          child: Text(
            'Or continue with:',
            style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
          ),
        ),
        line,
      ],
    );
  }
}

/// Google + Apple buttons
class SocialButtons extends StatelessWidget {
  final VoidCallback? onGoogle;
  final VoidCallback? onApple;

  const SocialButtons({super.key, this.onGoogle, this.onApple});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        IconButton(
          iconSize: 30,
          onPressed: onGoogle,
          icon: Image.asset(
            'assets/images/google.png',
            width: 27,
            height: 27,
            fit: BoxFit.contain,
          ),
        ),
        const SizedBox(width: 16),
        IconButton(
          iconSize: 32,
          onPressed: onApple,
          icon: const FaIcon(FontAwesomeIcons.apple, color: Colors.black),
        ),
      ],
    );
  }
}

/// Title + subtitle (Welcome to Log In / Create Your Account)
class AuthHeading extends StatelessWidget {
  final String title;
  final String subtitle;

  const AuthHeading({super.key, required this.title, required this.subtitle});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(left: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: GoogleFonts.acme(
              fontSize: 30,
              color: Colors.black,
              fontWeight: FontWeight.w700,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            subtitle,
            style: const TextStyle(fontSize: 15, color: Colors.black),
          ),
        ],
      ),
    );
  }
}

/// "Don't have an account? Sign Up" / "Already registered? Sign In"
class AuthSwitchLink extends StatelessWidget {
  final String question;
  final String action;
  final VoidCallback onTap;

  const AuthSwitchLink({
    super.key,
    required this.question,
    required this.action,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Text(
          '$question ',
          style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w500),
        ),
        GestureDetector(
          onTap: onTap,
          child: Text(
            action,
            style: const TextStyle(
              fontSize: 16,
              color: AppColors.maroon,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
      ],
    );
  }
}
