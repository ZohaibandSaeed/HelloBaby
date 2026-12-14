/// Abhi yeh sirf demo (fake) service hai.
/// Backend tayyar hone par in functions ke andar asli API calls lagayen.
class AuthService {
  /// User ki email par OTP bhejta hai.
  /// TODO: Backend API call (ya Supabase signInWithOtp) yahan lagayen.
  static Future<void> sendOtp(String email) async {
    await Future.delayed(const Duration(seconds: 1));
  }

  /// OTP verify karke account banata hai.
  /// TODO: Backend API call yahan lagayen. Ghalat OTP par Exception throw karein.
  static Future<void> signUp({
    required String email,
    required String password,
    required String otp,
  }) async {
    await Future.delayed(const Duration(seconds: 1));
  }

  /// Sign in
  /// TODO: Backend API call yahan lagayen.
  static Future<void> signIn({
    required String email,
    required String password,
  }) async {
    await Future.delayed(const Duration(seconds: 1));
  }
}
