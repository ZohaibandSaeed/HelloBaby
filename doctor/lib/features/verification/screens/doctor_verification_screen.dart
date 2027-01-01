import 'dart:convert';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import '../../../core/constants/api_constants.dart';
import '../../../core/services/api_client.dart';

class DoctorVerificationScreen extends StatefulWidget {
  const DoctorVerificationScreen({super.key});

  @override
  State<DoctorVerificationScreen> createState() =>
      _DoctorVerificationScreenState();
}

class _DoctorVerificationScreenState extends State<DoctorVerificationScreen> {
  static const Color primaryColor = Color(0xFFE7D7BC);
  static const Color backgroundColor = Color(0xFFFFFEFC);
  static const Color cardColor = Color(0xFFF5EBDD);

  bool _isLoading = true;
  bool _isSubmitting = false;

  String _status = 'DOCUMENTS_REQUIRED';
  bool _isVerified = false;
  bool _canReupload = true;
  Map<String, dynamic>? _latestVerification;

  final Map<String, PlatformFile> _selectedFiles = {};

  static const List<Map<String, dynamic>> _docFields = [
    {
      'key': 'cnicFront',
      'label': 'CNIC Front',
      'required': true,
      'hint': 'Clear front photo or PDF of CNIC',
    },
    {
      'key': 'mbbsDegree',
      'label': 'MBBS Degree',
      'required': true,
      'hint': 'MBBS degree certificate (Image/PDF)',
    },
    {
      'key': 'specializationDegree',
      'label': 'Specialization Degree',
      'required': true,
      'hint': 'FCPS / MCPS / MS degree certificate',
    },
    {
      'key': 'cnicBack',
      'label': 'CNIC Back (Optional)',
      'required': false,
      'hint': 'Back side of CNIC',
    },
    {
      'key': 'otherDoc',
      'label': 'Other Document (Optional)',
      'required': false,
      'hint': 'PMDC license or supporting document',
    },
  ];

  @override
  void initState() {
    super.initState();
    _fetchStatus();
  }

  Future<void> _fetchStatus() async {
    setState(() => _isLoading = true);
    try {
      final res = await ApiClient.get(ApiConstants.verificationStatus);
      if (res.statusCode == 200 && mounted) {
        final data = jsonDecode(res.body);
        setState(() {
          _status = data['verificationStatus'] ?? 'DOCUMENTS_REQUIRED';
          _isVerified = data['isVerified'] == true;
          _canReupload = data['canReupload'] == true;
          _latestVerification =
              data['latestVerification'] as Map<String, dynamic>?;
        });
      }
    } catch (_) {
      // Keep default state on network error
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _pickFile(String fieldKey) async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
      withData: true,
    );

    if (result != null && result.files.isNotEmpty) {
      setState(() {
        _selectedFiles[fieldKey] = result.files.first;
      });
    }
  }

  Future<void> _submitDocuments() async {
    for (final field in _docFields) {
      if (field['required'] == true &&
          !_selectedFiles.containsKey(field['key'])) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Please select ${field['label']}')),
        );
        return;
      }
    }

    setState(() => _isSubmitting = true);
    try {
      final res = await ApiClient.postMultipart(
        ApiConstants.verificationUpload,
        _selectedFiles,
      );
      if (!mounted) return;
      final data = jsonDecode(res.body);

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            res.statusCode == 201
                ? (data['message'] ?? 'Documents uploaded successfully')
                : (data['error'] ?? 'Upload failed'),
          ),
        ),
      );

      if (res.statusCode == 201) {
        _selectedFiles.clear();
        await _fetchStatus();
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Upload error: $e')),
      );
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  Color _statusColor() {
    switch (_status) {
      case 'ADMIN_APPROVED':
      case 'AUTO_APPROVED':
        return Colors.green.shade700;
      case 'ADMIN_REJECTED':
      case 'AUTO_BLOCKED':
        return Colors.red.shade700;
      case 'PENDING_OCR':
        return Colors.orange.shade800;
      default:
        return Colors.black87;
    }
  }

  @override
  Widget build(BuildContext context) {
    final ocrSummary = _latestVerification?['ocrSummary'] as String?;
    final adminRemarks = _latestVerification?['adminRemarks'] as String?;

    return Scaffold(
      backgroundColor: backgroundColor,
      appBar: AppBar(
        title: const Text(
          'Document Verification',
          style: TextStyle(
            color: Color.fromARGB(255, 77, 65, 65),
            fontWeight: FontWeight.bold,
          ),
        ),
        backgroundColor: primaryColor,
        foregroundColor: Colors.black,
        elevation: 0,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _fetchStatus,
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: primaryColor))
          : RefreshIndicator(
              color: primaryColor,
              onRefresh: _fetchStatus,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  // Status Banner
                  Card(
                    color: cardColor,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Icon(
                                _isVerified
                                    ? Icons.verified
                                    : Icons.verified_user_outlined,
                                color: _statusColor(),
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  'Status: ${_status.replaceAll('_', ' ')}',
                                  style: TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.bold,
                                    color: _statusColor(),
                                  ),
                                ),
                              ),
                            ],
                          ),
                          if (ocrSummary != null && ocrSummary.isNotEmpty) ...[
                            const SizedBox(height: 8),
                            Text(
                              'OCR Check: $ocrSummary',
                              style: const TextStyle(color: Colors.black87),
                            ),
                          ],
                          if (adminRemarks != null &&
                              adminRemarks.isNotEmpty) ...[
                            const SizedBox(height: 6),
                            Text(
                              'Admin Remarks: $adminRemarks',
                              style: TextStyle(
                                color: Colors.grey.shade800,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                  ),

                  const SizedBox(height: 16),

                  if (_canReupload) ...[
                    const Text(
                      'Upload Verification Documents',
                      style: TextStyle(
                        fontSize: 17,
                        fontWeight: FontWeight.bold,
                        color: Colors.black,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'JPG, PNG, WEBP, or PDF (max 10MB each)',
                      style: TextStyle(
                        color: Colors.grey.shade600,
                        fontSize: 13,
                      ),
                    ),
                    const SizedBox(height: 12),

                    ..._docFields.map((field) {
                      final key = field['key'] as String;
                      final selected = _selectedFiles[key];
                      final isReq = field['required'] == true;

                      return Card(
                        color: cardColor,
                        margin: const EdgeInsets.only(bottom: 10),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: ListTile(
                          leading: CircleAvatar(
                            backgroundColor:
                                selected != null ? Colors.green.shade100 : primaryColor,
                            child: Icon(
                              selected != null
                                  ? Icons.check
                                  : Icons.upload_file,
                              color: selected != null
                                  ? Colors.green.shade800
                                  : Colors.black,
                            ),
                          ),
                          title: Text(
                            isReq ? '${field['label']} *' : field['label'],
                            style: const TextStyle(
                              fontWeight: FontWeight.bold,
                              color: Colors.black,
                            ),
                          ),
                          subtitle: Text(
                            selected != null ? selected.name : field['hint'],
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          trailing: TextButton(
                            onPressed: _isSubmitting ? null : () => _pickFile(key),
                            child: Text(
                              selected != null ? 'Change' : 'Choose',
                              style: const TextStyle(color: Colors.black),
                            ),
                          ),
                        ),
                      );
                    }),

                    const SizedBox(height: 16),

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
                        onPressed: _isSubmitting ? null : _submitDocuments,
                        icon: _isSubmitting
                            ? const SizedBox(
                                width: 18,
                                height: 18,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                  color: Colors.black,
                                ),
                              )
                            : const Icon(Icons.cloud_upload_outlined),
                        label: Text(
                          _isSubmitting
                              ? 'Uploading & Verifying...'
                              : 'Submit for Verification',
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ),
                  ] else ...[
                    Card(
                      color: cardColor,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: const Padding(
                        padding: EdgeInsets.all(16),
                        child: Text(
                          'Your documents have been submitted and no re-upload is required right now.',
                          style: TextStyle(color: Colors.black87),
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
    );
  }
}
