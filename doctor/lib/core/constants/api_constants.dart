import 'package:flutter_dotenv/flutter_dotenv.dart';

class ApiConstants {
  static String get baseUrl =>
      dotenv.env['API_BASE_URL'] ?? 'https://hello-baby-backend.vercel.app';

  static const String signup = '/api/v1/auth/signup';
  static const String signin = '/api/v1/auth/signin';
  static const String verifyOtp = '/api/v1/auth/verify-otp';
  static const String resendOtp = '/api/v1/auth/resend-otp';
  static const String googleAuth = '/api/v1/auth/google';
  static const String forgotPasswordRequestOtp =
      '/api/v1/auth/forgot-password/request-otp';
  static const String forgotPasswordVerifyOtp =
      '/api/v1/auth/forgot-password/verify-otp';
  static const String forgotPasswordReset =
      '/api/v1/auth/forgot-password/reset';
  static const String logout = '/api/v1/auth/logout';
  static const String dashboard = '/api/v1/dashboard';
  static const String doctorProfile = '/api/v1/doctors/profile';
  static const String agreements = '/api/v1/agreements';
  static const String conversations = '/api/v1/chat/conversations';
  static const String messages = '/api/v1/chat/messages';
  static const String verificationUpload =
      '/api/v1/verification/doctor/documents';
  static const String verificationStatus =
      '/api/v1/verification/doctor/status';
}
