// ============================================================================
// SignupScreen
// ----------------------------------------------------------------------------
// Account creation screen for new patients of the Hello Baby platform.
//
// Features:
//  - Branded header with the Hello Baby logo and wordmark
//  - Full name, email, and password input fields (password min 8 chars)
//  - Optional age and pregnancy week fields (1-42)
//  - Client-side validation for all inputs
//  - Dark burgundy primary "Create Account" button
//  - "Patient Portal" divider and "Already have an account? Sign In" link
//
// Registration flow:
//  - Sends the collected data to the backend /signup endpoint
//  - On success (HTTP 201), stores the access token locally and navigates
//    to the Patient Dashboard, clearing the navigation stack
//  - On failure, displays a snackbar with the server error message
// ============================================================================

import 'dart:convert';
import 'package:flutter/material.dart';
import '../../../core/constants/api_constants.dart';
import '../../../core/services/api_client.dart';
import '../../dashboard/screens/patient_dashboard_screen.dart';
import 'otp_verification_screen.dart';

class SignupScreen extends StatefulWidget {
  const SignupScreen({super.key});

  @override
  State<SignupScreen> createState() => _SignupScreenState();
}

class _SignupScreenState extends State<SignupScreen> {
  // --------------------------------------------------------------------------
  // Text controllers for all input fields
  // --------------------------------------------------------------------------
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _ageController = TextEditingController();
  final _weekController = TextEditingController();

  // --------------------------------------------------------------------------
  // Local UI state
  // --------------------------------------------------------------------------
  bool _isLoading = false;       // Disables buttons during API calls
  bool _obscurePassword = true;  // Toggles password visibility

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
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _ageController.dispose();
    _weekController.dispose();
    super.dispose();
  }

  // --------------------------------------------------------------------------
  // Validates input, calls the backend signup API, and navigates to the
  // Patient Dashboard on success.
  // --------------------------------------------------------------------------
  Future<void> _signup() async {
    final fullName = _nameController.text.trim();
    final email = _emailController.text.trim();
    final password = _passwordController.text;

    // --- Required field validation ----------------------------------------
    if (fullName.isEmpty || email.isEmpty || password.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Please fill in name, email, and password')),
      );
      return;
    }

    // --- Password length validation ---------------------------------------
    if (password.length < 8) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Password must be at least 8 characters')),
      );
      return;
    }

    // --- Optional age validation ------------------------------------------
    final ageText = _ageController.text.trim();
    final age = ageText.isEmpty ? null : int.tryParse(ageText);
    if (ageText.isNotEmpty && age == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid age')),
      );
      return;
    }

    // --- Optional pregnancy week validation (1-42) ------------------------
    final weekText = _weekController.text.trim();
    final week = weekText.isEmpty ? null : int.tryParse(weekText);
    if (weekText.isNotEmpty && (week == null || week < 1 || week > 42)) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Pregnancy week must be between 1 and 42')),
      );
      return;
    }

    setState(() => _isLoading = true);

    try {
      // --- Build request payload ------------------------------------------
      final body = <String, dynamic>{
        'fullName': fullName,
        'email': email,
        'password': password,
        'role': 'PATIENT',
      };
      if (age != null) body['age'] = age;
      if (week != null) body['pregnancyWeek'] = week;

      // --- Call backend signup endpoint -----------------------------------
      final res = await ApiClient.post(ApiConstants.signup, body);
      final data = jsonDecode(res.body);

      if (res.statusCode == 201) {
        if (!mounted) return;
        if (data['requiresOtp'] == true) {
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => OtpVerificationScreen(
                email: data['email'] ?? email,
                expiresInMinutes: data['expiresInMinutes'] ?? 10,
              ),
            ),
          );
          return;
        }
        // Fallback if backend returns token directly
        await ApiClient.saveToken(data['accessToken']);
        if (!mounted) return;
        Navigator.pushAndRemoveUntil(
          context,
          MaterialPageRoute(builder: (_) => const PatientDashboardScreen()),
          (_) => false,
        );
      } else {
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(data['error'] ?? 'Sign up failed')),
        );
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Network error: $e')),
      );
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  // --------------------------------------------------------------------------
  // UI
  // --------------------------------------------------------------------------
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        elevation: 0,
        iconTheme: const IconThemeData(color: _burgundy),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 8),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // --- Brand Header (Logo + "Hello Baby" wordmark) -------------
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  SizedBox(
                    width: 96,
                    height: 96,
                    child: Image.asset(
                      'assets/images/hello_baby_logo.png',
                      fit: BoxFit.contain,
                      // Fallback UI if the logo asset is missing
                      errorBuilder: (_, _, _) => Stack(
                        alignment: Alignment.center,
                        children: const [
                          Icon(Icons.favorite, size: 90, color: _softPink),
                          Icon(
                            Icons.child_care_outlined,
                            size: 46,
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
                      fontSize: 32,
                      fontWeight: FontWeight.w900,
                      color: _burgundy,
                      height: 1.04,
                      letterSpacing: -0.4,
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 28),

              // --- Heading & subtitle ---------------------------------------
              const Text(
                'Create Account.',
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

              const SizedBox(height: 24),

              // --- Full name field ------------------------------------------
              _buildInputBox(
                controller: _nameController,
                hintText: 'Full Name',
                icon: Icons.person_outline_rounded,
                textInputAction: TextInputAction.next,
              ),

              const SizedBox(height: 14),

              // --- Email field ----------------------------------------------
              _buildInputBox(
                controller: _emailController,
                hintText: 'Email',
                icon: Icons.mail_outline_rounded,
                keyboardType: TextInputType.emailAddress,
                textInputAction: TextInputAction.next,
              ),

              const SizedBox(height: 14),

              // --- Password field -------------------------------------------
              _buildInputBox(
                controller: _passwordController,
                hintText: 'Password (min 8 chars)',
                icon: Icons.lock_outline_rounded,
                isPassword: true,
                textInputAction: TextInputAction.next,
              ),

              const SizedBox(height: 14),

              // --- Optional age & pregnancy week (side by side) -------------
              Row(
                children: [
                  Expanded(
                    child: _buildInputBox(
                      controller: _ageController,
                      hintText: 'Age (opt.)',
                      icon: Icons.cake_outlined,
                      keyboardType: TextInputType.number,
                      textInputAction: TextInputAction.next,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildInputBox(
                      controller: _weekController,
                      hintText: 'Week 1-42',
                      icon: Icons.calendar_today_outlined,
                      keyboardType: TextInputType.number,
                      textInputAction: TextInputAction.done,
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 26),

              // --- Primary "Create Account" button --------------------------
              SizedBox(
                height: 56,
                child: ElevatedButton(
                  onPressed: _isLoading ? null : _signup,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _burgundy,
                    foregroundColor: Colors.white,
                    disabledBackgroundColor: const Color(0xA649222C),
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
                          'Create Account',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                ),
              ),

              const SizedBox(height: 22),

              // --- "Patient Portal" divider ---------------------------------
              const Row(
                children: [
                  Expanded(
                    child: Divider(color: _dividerColor, thickness: 1.2),
                  ),
                  Padding(
                    padding: EdgeInsets.symmetric(horizontal: 12),
                    child: Text(
                      'Patient Portal',
                      style: TextStyle(
                        fontSize: 12,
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

              // --- Footer: "Already have an account? Sign In" ---------------
              Center(
                child: Wrap(
                  alignment: WrapAlignment.center,
                  children: [
                    const Text(
                      'Already have an account? ',
                      style: TextStyle(
                        fontSize: 13.5,
                        fontWeight: FontWeight.w500,
                        color: _inkDark,
                      ),
                    ),
                    GestureDetector(
                      onTap: _isLoading ? null : () => Navigator.pop(context),
                      child: const Text(
                        'Sign In',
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

              const SizedBox(height: 20),
            ],
          ),
        ),
      ),
    );
  }

  // --------------------------------------------------------------------------
  // Reusable grey rounded input field used across the signup form.
  // --------------------------------------------------------------------------
  Widget _buildInputBox({
    required TextEditingController controller,
    required String hintText,
    required IconData icon,
    bool isPassword = false,
    TextInputType keyboardType = TextInputType.text,
    TextInputAction? textInputAction,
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
        textInputAction: textInputAction,
        style: const TextStyle(fontSize: 15, color: _inkDark),
        decoration: InputDecoration(
          border: InputBorder.none,
          hintText: hintText,
          hintStyle: const TextStyle(
            fontSize: 13.5,
            color: Color(0xFF5A5A5A),
            fontWeight: FontWeight.w500,
          ),
          prefixIcon: Icon(icon, color: _burgundy, size: 22),
          contentPadding: const EdgeInsets.symmetric(
            vertical: 17,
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