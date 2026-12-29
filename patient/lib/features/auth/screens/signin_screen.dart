// ============================================================================
// SigninScreen
// ----------------------------------------------------------------------------
// Login screen for existing patients of the Hello Baby platform.
//
// Features:
//  - Branded header with the Hello Baby logo and wordmark
//  - Email and password input fields with validation
//  - "Forgot Password?" action (placeholder)
//  - Dark burgundy primary "Sign In" button
//  - "Or continue with:" divider and Google / Apple social buttons
//  - "Don't have an account? Sign Up" navigation link
//
// Authentication flow:
//  - Sends credentials to the backend /signin endpoint
//  - On success, stores the access token locally and navigates to
//    the Patient Dashboard
//  - On failure, displays a snackbar with the server error message
// ============================================================================

import 'dart:convert';

import 'package:flutter/material.dart';

import '../../../core/constants/api_constants.dart';
import '../../../core/services/api_client.dart';
import '../../../core/services/google_auth_service.dart';
import '../../dashboard/screens/patient_dashboard_screen.dart';
import 'forgot_password_screen.dart';
import 'signup_screen.dart';

class SigninScreen extends StatefulWidget {
  const SigninScreen({super.key});

  @override
  State<SigninScreen> createState() => _SigninScreenState();
}

class _SigninScreenState extends State<SigninScreen> {
  // --------------------------------------------------------------------------
  // Text controllers for email and password inputs
  // --------------------------------------------------------------------------
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();

  // --------------------------------------------------------------------------
  // Local UI state
  // --------------------------------------------------------------------------
  bool _isLoading = false; // Disables inputs/buttons during API call
  bool _obscurePassword = true; // Toggles password visibility

  // --------------------------------------------------------------------------
  // Brand color palette (matched to the Hello Baby design)
  // --------------------------------------------------------------------------
  static const Color _burgundy = Color(0xFF49222C);
  static const Color _softPink = Color(0xFFF2D9DF);
  static const Color _fieldFill = Color(0xFFE4E4E4);
  static const Color _dividerColor = Color(0xFFDCDCDC);
  static const Color _inkDark = Color(0xFF1A1A1A);

  // --------------------------------------------------------------------------
  // Dispose controllers to prevent memory leaks
  // --------------------------------------------------------------------------
  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  // --------------------------------------------------------------------------
  // Validates input, calls the backend signin API, and navigates to dashboard
  // on success. Shows a snackbar on validation or server errors.
  // --------------------------------------------------------------------------
  Future<void> _signin() async {
    final email = _emailController.text.trim();
    final password = _passwordController.text;

    // Basic client-side validation
    if (email.isEmpty || password.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter both email and password')),
      );
      return;
    }

    setState(() => _isLoading = true);

    try {
      final res = await ApiClient.post(ApiConstants.signin, {
        'email': email,
        'password': password,
      });

      final data = jsonDecode(res.body);

      if (res.statusCode == 200) {
        // Persist token for authenticated requests
        await ApiClient.saveToken(data['accessToken']);
        if (!mounted) return;

        // Replace current route so user cannot return to signin via back button
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (_) => const PatientDashboardScreen()),
        );
      } else {
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(data['error'] ?? 'Sign in failed')),
        );
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text('Network error: $e')));
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  // --------------------------------------------------------------------------
  // Placeholder action for the "Forgot Password?" link.
  // --------------------------------------------------------------------------
  void _onForgotPassword() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const ForgotPasswordScreen()),
    );
  }

  // --------------------------------------------------------------------------
  // Placeholder action for social sign-in providers.
  // --------------------------------------------------------------------------
  void _onSocialSignIn(String provider) async {
    if (provider != 'Google') {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('$provider sign-in is not connected yet')),
      );
      return;
    }

    setState(() => _isLoading = true);
    final error = await GoogleAuthService.signInWithGoogle();
    if (!mounted) return;
    setState(() => _isLoading = false);

    if (error == null) {
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => const PatientDashboardScreen()),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(error)),
      );
    }
  }

  // --------------------------------------------------------------------------
  // UI
  // --------------------------------------------------------------------------
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const SizedBox(height: 28),

              // --- Brand Header (Logo + "Hello Baby" wordmark) -------------
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  SizedBox(
                    width: 108,
                    height: 108,
                    child: Image.asset(
                      'assets/images/hello_baby_logo.png',
                      fit: BoxFit.contain,
                      // Fallback UI if the logo asset is missing
                      errorBuilder: (_, _, _) => Stack(
                        alignment: Alignment.center,
                        children: const [
                          Icon(Icons.favorite, size: 102, color: _softPink),
                          Icon(
                            Icons.child_care_outlined,
                            size: 52,
                            color: _burgundy,
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 14),
                  const Text(
                    'Hello\nBaby',
                    style: TextStyle(
                      fontSize: 34,
                      fontWeight: FontWeight.w900,
                      color: _burgundy,
                      height: 1.04,
                      letterSpacing: -0.4,
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 46),

              // --- Heading & subtitle ---------------------------------------
              const Text(
                'Welcome to Log In.',
                style: TextStyle(
                  fontSize: 27,
                  fontWeight: FontWeight.w800,
                  color: _inkDark,
                  letterSpacing: -0.3,
                ),
              ),
              const SizedBox(height: 6),
              const Text(
                'Continuous Care for a Healthy Journey.',
                style: TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w400,
                  color: _inkDark,
                ),
              ),

              const SizedBox(height: 30),

              // --- Email field ----------------------------------------------
              _buildInputBox(
                controller: _emailController,
                hintText: 'Email',
                icon: Icons.mail_outline_rounded,
                keyboardType: TextInputType.emailAddress,
              ),

              const SizedBox(height: 14),

              // --- Password field -------------------------------------------
              _buildInputBox(
                controller: _passwordController,
                hintText: 'Password',
                icon: Icons.lock_outline_rounded,
                isPassword: true,
              ),

              const SizedBox(height: 12),

              // --- Forgot Password link -------------------------------------
              Align(
                alignment: Alignment.centerRight,
                child: TextButton(
                  onPressed: _isLoading ? null : _onForgotPassword,
                  style: TextButton.styleFrom(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 2,
                      vertical: 2,
                    ),
                    minimumSize: Size.zero,
                    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  ),
                  child: const Text(
                    'Forgot Password?',
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: _burgundy,
                    ),
                  ),
                ),
              ),

              const SizedBox(height: 24),

              // --- Primary "Sign In" button ---------------------------------
              SizedBox(
                height: 56,
                child: ElevatedButton(
                  onPressed: _isLoading ? null : _signin,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _burgundy,
                    foregroundColor: Colors.white,
                    disabledBackgroundColor: _burgundy.withValues(alpha: 0.65),
                    elevation: 0,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  child: _isLoading
                      ? const SizedBox(
                          height: 22,
                          width: 22,
                          child: CircularProgressIndicator(
                            strokeWidth: 2.2,
                            color: Colors.white,
                          ),
                        )
                      : const Text(
                          'Sign In',
                          style: TextStyle(
                            fontSize: 19,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                ),
              ),

              const SizedBox(height: 28),

              // --- "Or continue with:" divider ------------------------------
              const Row(
                children: [
                  Expanded(
                    child: Divider(color: _dividerColor, thickness: 1.2),
                  ),
                  Padding(
                    padding: EdgeInsets.symmetric(horizontal: 12),
                    child: Text(
                      'Or continue with:',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                        color: _inkDark,
                      ),
                    ),
                  ),
                  Expanded(
                    child: Divider(color: _dividerColor, thickness: 1.2),
                  ),
                ],
              ),

              const SizedBox(height: 16),

              // --- Social login buttons (Google + Apple) --------------------
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  IconButton(
                    onPressed: _isLoading
                        ? null
                        : () => _onSocialSignIn('Google'),
                    icon: SizedBox(
                      width: 28,
                      height: 28,
                      child: CustomPaint(painter: _GoogleGlyphPainter()),
                    ),
                  ),
                  const SizedBox(width: 18),
                  IconButton(
                    onPressed: _isLoading
                        ? null
                        : () => _onSocialSignIn('Apple'),
                    icon: const Icon(
                      Icons.apple,
                      size: 34,
                      color: Colors.black,
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 26),

              // --- Footer: "Don't have an account? Sign Up" -----------------
              Center(
                child: Wrap(
                  alignment: WrapAlignment.center,
                  children: [
                    const Text(
                      "Don't have an account? ",
                      style: TextStyle(
                        fontSize: 13.5,
                        fontWeight: FontWeight.w500,
                        color: _inkDark,
                      ),
                    ),
                    GestureDetector(
                      onTap: _isLoading
                          ? null
                          : () {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => const SignupScreen(),
                                ),
                              );
                            },
                      child: const Text(
                        'Sign Up',
                        style: TextStyle(
                          fontSize: 13.5,
                          fontWeight: FontWeight.w700,
                          color: _burgundy,
                        ),
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 16),
            ],
          ),
        ),
      ),
    );
  }

  // --------------------------------------------------------------------------
  // Reusable grey rounded input field used for email and password.
  // --------------------------------------------------------------------------
  Widget _buildInputBox({
    required TextEditingController controller,
    required String hintText,
    required IconData icon,
    bool isPassword = false,
    TextInputType keyboardType = TextInputType.text,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: _fieldFill,
        borderRadius: BorderRadius.circular(10),
      ),
      child: TextField(
        controller: controller,
        obscureText: isPassword ? _obscurePassword : false,
        keyboardType: keyboardType,
        style: const TextStyle(fontSize: 15, color: _inkDark),
        decoration: InputDecoration(
          border: InputBorder.none,
          hintText: hintText,
          hintStyle: const TextStyle(
            fontSize: 14,
            color: Color(0xFF5A5A5A),
            fontWeight: FontWeight.w500,
          ),
          prefixIcon: Icon(icon, color: _burgundy, size: 22),
          contentPadding: const EdgeInsets.symmetric(
            vertical: 18,
            horizontal: 14,
          ),
          suffixIcon: isPassword
              ? IconButton(
                  icon: Icon(
                    _obscurePassword
                        ? Icons.visibility_off_outlined
                        : Icons.visibility_outlined,
                    color: _burgundy,
                    size: 20,
                  ),
                  onPressed: () =>
                      setState(() => _obscurePassword = !_obscurePassword),
                )
              : null,
        ),
      ),
    );
  }
}

// ============================================================================
// _GoogleGlyphPainter
// ----------------------------------------------------------------------------
// Custom painter that draws a simplified four-color Google "G" glyph using
// arcs and a horizontal bar. Used as a lightweight placeholder so the app
// does not depend on external icon assets for the social button.
// ============================================================================
class _GoogleGlyphPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.width * 0.44;
    final stroke = size.width * 0.2;
    final rect = Rect.fromCircle(center: center, radius: radius - stroke / 2);

    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke;

    // Blue segment
    paint.color = const Color(0xFF4285F4);
    canvas.drawArc(rect, -0.35, 1.35, false, paint);

    // Green segment
    paint.color = const Color(0xFF34A853);
    canvas.drawArc(rect, 0.95, 1.25, false, paint);

    // Yellow segment
    paint.color = const Color(0xFFFBBC05);
    canvas.drawArc(rect, 2.2, 1.05, false, paint);

    // Red segment
    paint.color = const Color(0xFFEA4335);
    canvas.drawArc(rect, 3.25, 2.2, false, paint);

    // Horizontal bar (crossbar of the "G")
    canvas.drawRect(
      Rect.fromLTWH(center.dx, center.dy - stroke / 2, radius, stroke),
      Paint()..color = const Color(0xFF4285F4),
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
