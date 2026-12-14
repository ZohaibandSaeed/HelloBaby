import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../services/auth_service.dart';
import '../theme/app_theme.dart';
import '../widgets/auth_widgets.dart';
import 'sign_in_page.dart';

class SignUpPage extends StatefulWidget {
  const SignUpPage({super.key});

  @override
  State<SignUpPage> createState() => _SignUpPageState();
}

class _SignUpPageState extends State<SignUpPage> {
  static const int _resendSeconds = 60;

  final _formKey = GlobalKey<FormState>();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();
  final _otpCtrl = TextEditingController();

  bool _obscurePass = true;
  bool _obscureConfirm = true;
  bool _loading = false;
  bool _sendingOtp = false;

  Timer? _timer;
  int _secondsLeft = 0; // 0 = code bhej sakte hain

  static final _emailRegex = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$');

  @override
  void dispose() {
    _timer?.cancel();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _confirmCtrl.dispose();
    _otpCtrl.dispose();
    super.dispose();
  }

  void _snack(String msg) {
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(msg)));
  }

  void _startTimer() {
    _timer?.cancel();
    setState(() => _secondsLeft = _resendSeconds);
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (!mounted) return t.cancel();
      if (_secondsLeft <= 1) {
        t.cancel();
        setState(() => _secondsLeft = 0);
      } else {
        setState(() => _secondsLeft--);
      }
    });
  }

  Future<void> _sendOtp() async {
    final email = _emailCtrl.text.trim();
    if (!_emailRegex.hasMatch(email)) {
      _snack('Please enter a valid email first');
      return;
    }
    setState(() => _sendingOtp = true);
    try {
      await AuthService.sendOtp(email);
      if (!mounted) return;
      _snack('Code sent to $email');
      _startTimer();
    } catch (e) {
      if (!mounted) return;
      _snack('Could not send code: $e');
    } finally {
      if (mounted) setState(() => _sendingOtp = false);
    }
  }

  Future<void> _signUp() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    try {
      await AuthService.signUp(
        email: _emailCtrl.text.trim(),
        password: _passCtrl.text,
        otp: _otpCtrl.text.trim(),
      );
      if (!mounted) return;
      _snack('Account created successfully (demo)');
      // TODO: Home page ya sign in page par navigate karein
    } catch (e) {
      if (!mounted) return;
      _snack('Sign up failed: $e');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _openSignIn() {
    Navigator.of(context)
        .pushReplacement(MaterialPageRoute(builder: (_) => const SignInPage()));
  }

  Widget _sendCodeButton() {
    final canSend = _secondsLeft == 0 && !_sendingOtp;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: TextButton(
        onPressed: canSend ? _sendOtp : null,
        child: _sendingOtp
            ? const SizedBox(
                width: 16,
                height: 16,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  color: AppColors.maroon,
                ),
              )
            : Text(
                _secondsLeft > 0 ? 'Resend in ${_secondsLeft}s' : 'Send Code',
                style: TextStyle(
                  color: canSend ? AppColors.maroon : Colors.grey.shade600,
                  fontWeight: FontWeight.w600,
                  fontSize: 14,
                ),
              ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: kAuthBackground,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const SizedBox(height: 16),
                    const Center(child: AuthLogo()),
                    const SizedBox(height: 32),
                    const AuthHeading(
                      title: 'Create Your Account',
                      subtitle: 'Join us for healthy journey.',
                    ),
                    const SizedBox(height: 28),

                    // Email
                    AuthInputField(
                      controller: _emailCtrl,
                      label: 'Email',
                      icon: Icons.mail_outline,
                      keyboardType: TextInputType.emailAddress,
                      textInputAction: TextInputAction.next,
                      validator: (v) {
                        if (v == null || v.trim().isEmpty) {
                          return 'Enter Email';
                        }
                        if (!_emailRegex.hasMatch(v.trim())) {
                          return 'Enter correct email';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 14),

                    // Password
                    AuthInputField(
                      controller: _passCtrl,
                      label: 'Password',
                      icon: Icons.lock_outline,
                      obscure: _obscurePass,
                      textInputAction: TextInputAction.next,
                      suffix: IconButton(
                        icon: Icon(
                          _obscurePass
                              ? Icons.visibility_off
                              : Icons.visibility,
                          color: AppColors.maroon,
                          size: 20,
                        ),
                        onPressed: () =>
                            setState(() => _obscurePass = !_obscurePass),
                      ),
                      validator: (v) => (v == null || v.length < 6)
                          ? 'Please enter at least 6 characters'
                          : null,
                    ),
                    const SizedBox(height: 14),

                    // Verify password
                    AuthInputField(
                      controller: _confirmCtrl,
                      label: 'Verify Password',
                      icon: Icons.lock_reset_outlined,
                      obscure: _obscureConfirm,
                      textInputAction: TextInputAction.next,
                      suffix: IconButton(
                        icon: Icon(
                          _obscureConfirm
                              ? Icons.visibility_off
                              : Icons.visibility,
                          color: AppColors.maroon,
                          size: 20,
                        ),
                        onPressed: () =>
                            setState(() => _obscureConfirm = !_obscureConfirm),
                      ),
                      validator: (v) {
                        if (v == null || v.isEmpty) {
                          return 'Please verify your password';
                        }
                        if (v != _passCtrl.text) {
                          return 'Passwords do not match';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 14),

                    // OTP code + Send Code
                    AuthInputField(
                      controller: _otpCtrl,
                      label: 'OTP Code',
                      icon: Icons.verified_user_outlined,
                      keyboardType: TextInputType.number,
                      textInputAction: TextInputAction.done,
                      maxLength: 6,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      suffix: _sendCodeButton(),
                      validator: (v) {
                        if (v == null || v.trim().isEmpty) {
                          return 'Enter the code sent to your email';
                        }
                        if (v.trim().length != 6) {
                          return 'Code must be 6 digits';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 28),

                    AuthPrimaryButton(
                      text: 'Sign Up',
                      loading: _loading,
                      onPressed: _signUp,
                    ),
                    const SizedBox(height: 28),
                    const AuthOrDivider(),
                    const SizedBox(height: 18),
                    SocialButtons(
                      onGoogle: () {
                        /* TODO: Google sign up */
                      },
                      onApple: () {
                        /* TODO: Apple sign up */
                      },
                    ),
                    const SizedBox(height: 24),
                    AuthSwitchLink(
                      question: 'Already registered?',
                      action: 'Sign In',
                      onTap: _openSignIn,
                    ),
                    const SizedBox(height: 16),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
