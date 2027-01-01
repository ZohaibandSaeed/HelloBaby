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

  static const List<String> _days = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
  ];

  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _specializationController = TextEditingController();
  final _experienceController = TextEditingController();
  final _bioController = TextEditingController();
  final _hospitalNameController = TextEditingController();
  final _hospitalAddressController = TextEditingController();
  final _hospitalPhoneController = TextEditingController();
  final _cityController = TextEditingController();
  final _feeController = TextEditingController();

  final Map<String, Map<String, dynamic>> _availability = {
    for (final d in _days)
      d: {'isOpen': false, 'startTime': '09:00', 'endTime': '17:00'},
  };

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
    _hospitalNameController.dispose();
    _hospitalAddressController.dispose();
    _hospitalPhoneController.dispose();
    _cityController.dispose();
    _feeController.dispose();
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
        _hospitalNameController.text = profile['hospitalName'] ?? '';
        _hospitalAddressController.text = profile['hospitalAddress'] ?? '';
        _hospitalPhoneController.text = profile['hospitalPhone'] ?? '';
        _cityController.text = profile['city'] ?? '';
        _feeController.text = profile['consultationFee']?.toString() ?? '';

        final avail = profile['availability'];
        if (avail is Map<String, dynamic>) {
          for (final d in _days) {
            final dayData = avail[d];
            if (dayData is Map<String, dynamic>) {
              _availability[d] = {
                'isOpen': dayData['isOpen'] == true,
                'startTime': dayData['startTime'] ?? '09:00',
                'endTime': dayData['endTime'] ?? '17:00',
              };
            }
          }
        }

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

  Future<void> _pickTime(String day, String field) async {
    final current = (_availability[day]?[field] as String?) ?? '09:00';
    final parts = current.split(':');
    final initial = TimeOfDay(
      hour: int.tryParse(parts[0]) ?? 9,
      minute: parts.length > 1 ? (int.tryParse(parts[1]) ?? 0) : 0,
    );

    final picked = await showTimePicker(
      context: context,
      initialTime: initial,
    );
    if (picked != null) {
      final hh = picked.hour.toString().padLeft(2, '0');
      final mm = picked.minute.toString().padLeft(2, '0');
      setState(() {
        _availability[day]![field] = '$hh:$mm';
      });
    }
  }

  String? _nullIfEmpty(TextEditingController c) {
    final val = c.text.trim();
    return val.isEmpty ? null : val;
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
      'phone': _nullIfEmpty(_phoneController),
      'specialization': _nullIfEmpty(_specializationController),
      'bio': _nullIfEmpty(_bioController),
      'hospitalName': _nullIfEmpty(_hospitalNameController),
      'hospitalAddress': _nullIfEmpty(_hospitalAddressController),
      'hospitalPhone': _nullIfEmpty(_hospitalPhoneController),
      'city': _nullIfEmpty(_cityController),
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

    final feeText = _feeController.text.trim();
    if (feeText.isNotEmpty) {
      final fee = double.tryParse(feeText);
      if (fee == null || fee < 0) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Enter a valid consultation fee')),
        );
        return;
      }
      body['consultationFee'] = fee;
    } else {
      body['consultationFee'] = null;
    }

    body['availability'] = {
      for (final d in _days)
        d: {
          'isOpen': _availability[d]!['isOpen'] == true,
          'startTime': _availability[d]!['isOpen'] == true
              ? _availability[d]!['startTime']
              : null,
          'endTime': _availability[d]!['isOpen'] == true
              ? _availability[d]!['endTime']
              : null,
        },
    };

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

  String _capitalize(String s) =>
      s.isEmpty ? s : '${s[0].toUpperCase()}${s.substring(1)}';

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
                  // Account Header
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

                  const SizedBox(height: 20),
                  _sectionTitle('Personal Details'),
                  const SizedBox(height: 10),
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
                  _sectionTitle('Hospital Details'),
                  const SizedBox(height: 10),
                  _buildField(
                    _hospitalNameController,
                    'Hospital Name',
                    Icons.local_hospital_outlined,
                  ),
                  const SizedBox(height: 12),
                  _buildField(
                    _hospitalAddressController,
                    'Hospital Address / Location',
                    Icons.location_on_outlined,
                  ),
                  const SizedBox(height: 12),
                  _buildField(
                    _hospitalPhoneController,
                    'Hospital Contact Number',
                    Icons.call_outlined,
                    keyboardType: TextInputType.phone,
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: _buildField(
                          _cityController,
                          'City',
                          Icons.location_city_outlined,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: _buildField(
                          _feeController,
                          'Consultation Fee',
                          Icons.payments_outlined,
                          keyboardType: TextInputType.number,
                        ),
                      ),
                    ],
                  ),

                  const SizedBox(height: 24),
                  _sectionTitle('Weekly Availability'),
                  const SizedBox(height: 10),
                  ..._days.map((day) {
                    final info = _availability[day]!;
                    final isOpen = info['isOpen'] == true;
                    return Card(
                      color: cardColor,
                      margin: const EdgeInsets.only(bottom: 8),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 6,
                        ),
                        child: Column(
                          children: [
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    _capitalize(day),
                                    style: const TextStyle(
                                      fontWeight: FontWeight.bold,
                                      fontSize: 15,
                                      color: Colors.black,
                                    ),
                                  ),
                                ),
                                Text(
                                  isOpen ? 'Available' : 'Off',
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: isOpen
                                        ? Colors.green.shade800
                                        : Colors.grey.shade600,
                                  ),
                                ),
                                Switch(
                                  value: isOpen,
                                  activeThumbColor: Colors.black,
                                  activeTrackColor: primaryColor,
                                  onChanged: (val) {
                                    setState(() {
                                      _availability[day]!['isOpen'] = val;
                                    });
                                  },
                                ),
                              ],
                            ),
                            if (isOpen)
                              Padding(
                                padding: const EdgeInsets.only(bottom: 6),
                                child: Row(
                                  children: [
                                    Expanded(
                                      child: OutlinedButton.icon(
                                        icon: const Icon(
                                          Icons.schedule,
                                          size: 16,
                                          color: Colors.black,
                                        ),
                                        label: Text(
                                          'Start: ${info['startTime']}',
                                          style: const TextStyle(
                                            color: Colors.black,
                                          ),
                                        ),
                                        onPressed: () =>
                                            _pickTime(day, 'startTime'),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: OutlinedButton.icon(
                                        icon: const Icon(
                                          Icons.schedule,
                                          size: 16,
                                          color: Colors.black,
                                        ),
                                        label: Text(
                                          'End: ${info['endTime']}',
                                          style: const TextStyle(
                                            color: Colors.black,
                                          ),
                                        ),
                                        onPressed: () =>
                                            _pickTime(day, 'endTime'),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                          ],
                        ),
                      ),
                    );
                  }),

                  const SizedBox(height: 20),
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
                  const SizedBox(height: 16),
                ],
              ),
            ),
    );
  }

  Widget _sectionTitle(String text) {
    return Text(
      text,
      style: const TextStyle(
        fontSize: 17,
        fontWeight: FontWeight.bold,
        color: Colors.black,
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
