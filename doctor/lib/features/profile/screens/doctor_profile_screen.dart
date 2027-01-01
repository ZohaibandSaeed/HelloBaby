import 'dart:convert';
import 'package:flutter/material.dart';
import '../../../core/constants/api_constants.dart';
import '../../../core/services/api_client.dart';

class DoctorProfileScreen extends StatefulWidget {
  const DoctorProfileScreen({super.key});

  @override
  State<DoctorProfileScreen> createState() => _DoctorProfileScreenState();
}

class _DoctorProfileScreenState extends State<DoctorProfileScreen> {
  static const Color primaryColor = Color(0xFFE7D7BC);
  static const Color backgroundColor = Color(0xFFFFFEFC);
  static const Color cardColor = Color(0xFFF5EBDD);

  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _specializationController = TextEditingController();
  final _experienceController = TextEditingController();
  final _bioController = TextEditingController();

  bool _isLoading = true;
  bool _isSaving = false;
  String _email = '';
  bool _isVerified = false;
  String _verificationStatus = 'DOCUMENTS_REQUIRED';

  @override
  void initState() {
    super.initState();
    _fetchProfile();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _specializationController.dispose();
    _experienceController.dispose();
    _bioController.dispose();
    super.dispose();
  }

  Future<void> _fetchProfile() async {
    setState(() => _isLoading = true);
    try {
      final res = await ApiClient.get(ApiConstants.doctorProfile);
      if (res.statusCode == 200 && mounted) {
        final data = jsonDecode(res.body);
        final profile = data['profile'] as Map<String, dynamic>? ?? {};
        _nameController.text = profile['fullName'] ?? '';
        _phoneController.text = profile['phone'] ?? '';
        _specializationController.text = profile['specialization'] ?? '';
        _experienceController.text =
            profile['experienceYears']?.toString() ?? '';
        _bioController.text = profile['bio'] ?? '';
        setState(() {
          _email = profile['user']?['email'] ?? '';
          _isVerified = profile['isVerified'] == true;
          _verificationStatus =
              profile['verificationStatus'] ?? 'DOCUMENTS_REQUIRED';
        });
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _saveProfile() async {
    final fullName = _nameController.text.trim();
    if (fullName.length < 2) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Full name must be at least 2 characters')),
      );
      return;
    }

    final body = <String, dynamic>{
      'fullName': fullName,
      'phone': _phoneController.text.trim().isEmpty
          ? null
          : _phoneController.text.trim(),
      'specialization': _specializationController.text.trim().isEmpty
          ? null
          : _specializationController.text.trim(),
      'bio': _bioController.text.trim().isEmpty
          ? null
          : _bioController.text.trim(),
    };

    final expText = _experienceController.text.trim();
    if (expText.isNotEmpty) {
      final exp = int.tryParse(expText);
      if (exp == null || exp < 0 || exp > 70) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Enter valid experience years (0-70)')),
        );
        return;
      }
      body['experienceYears'] = exp;
    } else {
      body['experienceYears'] = null;
    }

    setState(() => _isSaving = true);
    try {
      final res = await ApiClient.patch(ApiConstants.doctorProfile, body);
      if (!mounted) return;
      final data = jsonDecode(res.body);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            res.statusCode == 200
                ? (data['message'] ?? 'Profile updated!')
                : (data['error'] ?? 'Failed to update profile'),
          ),
        ),
      );
      if (res.statusCode == 200) {
        await _fetchProfile();
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Network error: $e')),
      );
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: backgroundColor,
      appBar: AppBar(
        title: const Text(
          'My Profile',
          style: TextStyle(
            color: Color.fromARGB(255, 77, 65, 65),
            fontWeight: FontWeight.bold,
          ),
        ),
        backgroundColor: primaryColor,
        foregroundColor: Colors.black,
        elevation: 0,
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: primaryColor))
          : RefreshIndicator(
              color: primaryColor,
              onRefresh: _fetchProfile,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  // Read-only Account Header
                  Card(
                    color: cardColor,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: ListTile(
                      leading: CircleAvatar(
                        backgroundColor: primaryColor,
                        child: Icon(
                          _isVerified
                              ? Icons.verified
                              : Icons.medical_services_outlined,
                          color: _isVerified
                              ? Colors.green.shade800
                              : Colors.black,
                        ),
                      ),
                      title: Text(
                        _email.isNotEmpty ? _email : 'Doctor Account',
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          color: Colors.black,
                        ),
                      ),
                      subtitle: Text(
                        _isVerified
                            ? 'Verified Doctor'
                            : _verificationStatus.replaceAll('_', ' '),
                      ),
                    ),
                  ),

                  const SizedBox(height: 16),

                  _buildField(_nameController, 'Full Name', Icons.person_outline),
                  const SizedBox(height: 12),
                  _buildField(
                    _phoneController,
                    'Phone Number',
                    Icons.phone_outlined,
                    keyboardType: TextInputType.phone,
                  ),
                  const SizedBox(height: 12),
                  _buildField(
                    _specializationController,
                    'Specialization',
                    Icons.medical_information_outlined,
                  ),
                  const SizedBox(height: 12),
                  _buildField(
                    _experienceController,
                    'Experience Years',
                    Icons.work_outline,
                    keyboardType: TextInputType.number,
                  ),
                  const SizedBox(height: 12),
                  _buildField(
                    _bioController,
                    'Bio / Description',
                    Icons.description_outlined,
                    maxLines: 4,
                  ),

                  const SizedBox(height: 24),

                  SizedBox(
                    height: 52,
                    child: FilledButton.icon(
                      style: FilledButton.styleFrom(
                        backgroundColor: primaryColor,
                        foregroundColor: Colors.black,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                      onPressed: _isSaving ? null : _saveProfile,
                      icon: _isSaving
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.black,
                              ),
                            )
                          : const Icon(Icons.save_outlined),
                      label: Text(
                        _isSaving ? 'Saving...' : 'Save Profile',
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _buildField(
    TextEditingController controller,
    String label,
    IconData icon, {
    TextInputType? keyboardType,
    int maxLines = 1,
  }) {
    return TextField(
      controller: controller,
      keyboardType: keyboardType,
      maxLines: maxLines,
      decoration: InputDecoration(
        labelText: label,
        prefixIcon: Icon(icon),
        filled: true,
        fillColor: Colors.white,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: Colors.grey.shade300),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: primaryColor, width: 2),
        ),
      ),
    );
  }
}
