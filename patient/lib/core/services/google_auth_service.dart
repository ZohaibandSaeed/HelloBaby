import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:google_sign_in/google_sign_in.dart';
import '../constants/api_constants.dart';
import 'api_client.dart';

class GoogleAuthService {
  static bool _initialized = false;

  static Future<void> _ensureInitialized() async {
    if (_initialized) return;
    final webClientId = dotenv.env['GOOGLE_WEB_CLIENT_ID'];
    await GoogleSignIn.instance.initialize(
      clientId: kIsWeb ? webClientId : null,
      serverClientId: kIsWeb ? null : webClientId,
    );
    _initialized = true;
  }

  /// Signs in with Google and authenticates against the backend.
  /// Returns `null` on success, or an error message string on failure.
  static Future<String?> signInWithGoogle() async {
    try {
      await _ensureInitialized();
      final account = await GoogleSignIn.instance.authenticate();
      final idToken = account.authentication.idToken;
      if (idToken == null || idToken.isEmpty) {
        return 'Failed to retrieve Google ID token';
      }

      final res = await ApiClient.post(ApiConstants.googleAuth, {
        'idToken': idToken,
        'role': 'PATIENT',
      });
      final data = jsonDecode(res.body);

      if (res.statusCode == 200) {
        await ApiClient.saveToken(data['accessToken']);
        return null;
      }
      return data['error'] ?? 'Google sign-in failed';
    } on GoogleSignInException catch (e) {
      if (e.code == GoogleSignInExceptionCode.canceled) {
        return 'Google sign-in cancelled';
      }
      return 'Google sign-in error: ${e.description ?? e.code.name}';
    } catch (e) {
      return 'Google sign-in error: $e';
    }
  }
}
