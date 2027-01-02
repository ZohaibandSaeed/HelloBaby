import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import '../../../core/constants/api_constants.dart';
import '../../../core/services/api_client.dart';

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  // 0 = Enter email, 1 = Enter OTP, 2 = Set new password
  int _step = 0;

  final _emailController = TextEditingController();
  final _otpController = TextEditingController();
  final _newPasswordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();

  bool _isLoading = false;
  bool _isResending = false;
  bool _obscureNew = true;
  bool _obscureConfirm = true;

  String? _resetToken;
  int _secondsLeft = 0;
  Timer? _timer;

  @override
  void dispose() {
    _timer?.cancel();
    _emailController.dispose();
    _otpController.dispose();
    _newPasswordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  void _startTimer(int seconds) {
    _timer?.cancel();
    setState(() => _secondsLeft = seconds);
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      if (_secondsLeft <= 1) {
        timer.cancel();
        setState(() => _secondsLeft = 0);
      } else {
        setState(() => _secondsLeft -= 1);
      }
    });
  }

  String _formatTime(int totalSeconds) {
    final m = (totalSeconds ~/ 60).toString().padLeft(2, '0');
    final s = (totalSeconds % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  void _showSnack(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }

  Future<void> _requestOtp({bool isResend = false}) async {
    final email = _emailController.text.trim();
    if (email.isEmpty || !email.contains('@')) {
      _showSnack('Please enter a valid email address');
      return;
    }

    setState(() => isResend ? _isResending = true : _isLoading = true);
    try {
      final res = await ApiClient.post(ApiConstants.forgotPasswordRequestOtp, {
        'email': email,
      });
      final data = jsonDecode(res.body);
      if (!mounted) return;

      if (res.statusCode == 200) {
        final expiresMinutes = (data['expiresInMinutes'] as int?) ?? 10;
        _startTimer(expiresMinutes * 60);
        setState(() {
          _step = 1;
          if (isResend) _otpController.clear();
        });
        _showSnack(data['message'] ?? 'Verification code sent to your email');
      } else {
        _showSnack(data['error'] ?? 'Could not send reset code');
      }
    } catch (e) {
      _showSnack('Network error: $e');
    } finally {
      if (mounted) {
        setState(() => isResend ? _isResending = false : _isLoading = false);
      }
    }
  }

  Future<void> _verifyOtp() async {
    final email = _emailController.text.trim();
    final otp = _otpController.text.trim();

    if (otp.length != 6) {
      _showSnack('Please enter the 6-digit code');
      return;
    }

    setState(() => _isLoading = true);
    try {
      final res = await ApiClient.post(ApiConstants.forgotPasswordVerifyOtp, {
        'email': email,
        'otp': otp,
      });
      final data = jsonDecode(res.body);
      if (!mounted) return;

      if (res.statusCode == 200 && data['resetToken'] != null) {
        _timer?.cancel();
        setState(() {
          _resetToken = data['resetToken'] as String;
          _step = 2;
        });
        _showSnack(data['message'] ?? 'OTP verified! Set your new password.');
      } else {
        _showSnack(data['error'] ?? 'Invalid or expired code');
      }
    } catch (e) {
      _showSnack('Network error: $e');
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _resetPassword() async {
    final newPassword = _newPasswordController.text;
    final confirmPassword = _confirmPasswordController.text;

    if (_resetToken == null) {
      setState(() => _step = 0);
      _showSnack('Please verify your email OTP first');
      return;
    }
    if (newPassword.length < 8) {
      _showSnack('Password must be at least 8 characters');
      return;
    }
    if (newPassword != confirmPassword) {
      _showSnack('Passwords do not match');
      return;
    }

    setState(() => _isLoading = true);
    try {
      final res = await ApiClient.post(ApiConstants.forgotPasswordReset, {
        'resetToken': _resetToken,
        'newPassword': newPassword,
      });
      final data = jsonDecode(res.body);
      if (!mounted) return;

      if (res.statusCode == 200) {
        _showSnack(data['message'] ?? 'Password reset successfully!');
        Navigator.pop(context);
      } else {
        _showSnack(data['error'] ?? 'Password reset failed');
      }
    } catch (e) {
      _showSnack('Network error: $e');
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  String get _headerTitle {
    if (_step == 1) return 'Verify OTP';
    if (_step == 2) return 'Set New Password';
    return 'Forgot Password?';
  }

  String get _headerSubtitle {
    if (_step == 1) {
      return 'Enter the 6-digit code sent to ${_emailController.text.trim()}';
    }
    if (_step == 2) return 'Create a strong new password for your account';
    return 'Enter your email to receive a 6-digit verification code';
  }

  IconData get _headerIcon {
    if (_step == 1) return Icons.mark_email_read_outlined;
    if (_step == 2) return Icons.lock_outline;
    return Icons.lock_reset;
  }

  Widget _buildStepIndicator() {
    return Row(
      children: [
        _stepDot(0, 'Email'),
        Expanded(child: Divider(color: _step >= 1 ? const Color(0xFFD81B60) : Colors.grey.shade300, thickness: 2)),
        _stepDot(1, 'OTP'),
        Expanded(child: Divider(color: _step >= 2 ? const Color(0xFFD81B60) : Colors.grey.shade300, thickness: 2)),
        _stepDot(2, 'Password'),
      ],
    );
  }

  Widget _stepDot(int index, String label) {
    final active = _step >= index;
    return Column(
      children: [
        CircleAvatar(
          radius: 14,
          backgroundColor: active ? const Color(0xFFD81B60) : Colors.grey.shade300,
          child: Text(
            '${index + 1}',
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
              color: active ? Colors.white : Colors.black54,
            ),
          ),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: active ? FontWeight.w600 : FontWeight.normal,
            color: active ? const Color(0xFFD81B60) : Colors.grey,
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Reset Password')),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFFD81B60), Color(0xFFF06292)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Column(
                  children: [
                    Icon(_headerIcon, size: 48, color: Colors.white),
                    const SizedBox(height: 8),
                    Text(
                      _headerTitle,
                      style: const TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      _headerSubtitle,
                      textAlign: TextAlign.center,
                      style: const TextStyle(color: Colors.white70, fontSize: 13),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              _buildStepIndicator(),
              const SizedBox(height: 24),
              if (_step == 0) ...[
                TextField(
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(
                    labelText: 'Email',
                    prefixIcon: Icon(Icons.email_outlined),
                  ),
                ),
                const SizedBox(height: 24),
                FilledButton(
                  onPressed: _isLoading ? null : () => _requestOtp(),
                  child: _isLoading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : const Text('Send OTP Code', style: TextStyle(fontSize: 16)),
                ),
              ] else if (_step == 1) ...[
                TextField(
                  controller: _otpController,
                  keyboardType: TextInputType.number,
                  maxLength: 6,
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontSize: 24,
                    letterSpacing: 8,
                    fontWeight: FontWeight.bold,
                  ),
                  decoration: const InputDecoration(
                    labelText: '6-Digit OTP Code',
                    hintText: '000000',
                    counterText: '',
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  _secondsLeft > 0
                      ? 'Code expires in ${_formatTime(_secondsLeft)}'
                      : 'Code expired. Please request a new one.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    color: _secondsLeft > 0 ? Colors.grey.shade700 : Colors.red,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                const SizedBox(height: 24),
                FilledButton(
                  onPressed: _isLoading ? null : _verifyOtp,
                  child: _isLoading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : const Text('Verify OTP', style: TextStyle(fontSize: 16)),
                ),
                const SizedBox(height: 8),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    TextButton(
                      onPressed: () {
                        _timer?.cancel();
                        setState(() {
                          _step = 0;
                          _otpController.clear();
                        });
                      },
                      child: const Text('Change Email'),
                    ),
                    TextButton(
                      onPressed: _isResending ? null : () => _requestOtp(isResend: true),
                      child: Text(_isResending ? 'Sending...' : 'Send Code Again'),
                    ),
                  ],
                ),
              ] else ...[
                TextField(
                  controller: _newPasswordController,
                  obscureText: _obscureNew,
                  decoration: InputDecoration(
                    labelText: 'New Password (min 8 chars)',
                    prefixIcon: const Icon(Icons.lock_outline),
                    suffixIcon: IconButton(
                      icon: Icon(
                        _obscureNew ? Icons.visibility_off : Icons.visibility,
                      ),
                      onPressed: () =>
                          setState(() => _obscureNew = !_obscureNew),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: _confirmPasswordController,
                  obscureText: _obscureConfirm,
                  decoration: InputDecoration(
                    labelText: 'Confirm New Password',
                    prefixIcon: const Icon(Icons.lock_outline),
                    suffixIcon: IconButton(
                      icon: Icon(
                        _obscureConfirm ? Icons.visibility_off : Icons.visibility,
                      ),
                      onPressed: () =>
                          setState(() => _obscureConfirm = !_obscureConfirm),
                    ),
                  ),
                ),
                const SizedBox(height: 24),
                FilledButton(
                  onPressed: _isLoading ? null : _resetPassword,
                  child: _isLoading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : const Text('Update Password', style: TextStyle(fontSize: 16)),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
