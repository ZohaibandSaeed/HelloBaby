import 'dart:convert';

import 'package:flutter/material.dart';

import '../../../core/constants/api_constants.dart';
import '../../../core/services/api_client.dart';
import '../../auth/screens/signin_screen.dart';
import '../../chat/screens/chat_screen.dart';
import '../../profile/screens/doctor_profile_screen.dart';
import '../../verification/screens/doctor_verification_screen.dart';
import 'patient_detail_screen.dart';

class DoctorDashboardScreen extends StatefulWidget {
  const DoctorDashboardScreen({super.key});

  @override
  State<DoctorDashboardScreen> createState() => _DoctorDashboardScreenState();
}

class _DoctorDashboardScreenState extends State<DoctorDashboardScreen> {
  Map<String, dynamic>? _dashboard;
  bool _isLoading = true;

  static const Color primaryColor = Color(0xFFE7D7BC);
  static const Color backgroundColor = Color(0xFFFFFEFC);
  static const Color cardColor = Color(0xFFF5EBDD);

  // Replace this URL with your Google Drive image URL
  static const String logoUrl =
      'https://drive.google.com/thumbnail?id=1N2JyHh8krVCqNIXrAnZ7owpPt_apeIyX&sz=w1200';

  @override
  void initState() {
    super.initState();
    _fetchDashboard();
  }

  Future<void> _fetchDashboard() async {
    setState(() => _isLoading = true);

    try {
      final res = await ApiClient.get(ApiConstants.dashboard);

      if (res.statusCode == 200 && mounted) {
        setState(() => _dashboard = jsonDecode(res.body));
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  Future<void> _respondProposal(
    String id,
    String action, {
    double? counterAmount,
    String? doctorNotes,
  }) async {
    final body = <String, dynamic>{
      'action': action,
      if (counterAmount != null) 'counterAmount': counterAmount,
      if (doctorNotes != null && doctorNotes.isNotEmpty)
        'doctorNotes': doctorNotes,
    };

    final res = await ApiClient.patch(
      '${ApiConstants.agreements}/$id/respond',
      body,
    );

    if (!mounted) return;

    final data = jsonDecode(res.body);

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          res.statusCode == 200
              ? (action == 'COUNTER'
                  ? 'Counter offer sent to patient'
                  : 'Proposal ${action.toLowerCase()}ed')
              : (data['error'] ?? 'Action failed'),
        ),
      ),
    );

    if (res.statusCode == 200) {
      _fetchDashboard();
    }
  }

  void _openCounterOfferDialog(Map<String, dynamic> p) {
    final amountController = TextEditingController(
      text: '${p['totalAmount'] ?? ''}',
    );
    final notesController = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: backgroundColor,
        title: const Text(
          'Send Final Proposal',
          style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold),
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Plan (locked): ${p['paymentPlanType']} (${p['episodesCount'] ?? 1} episode(s))',
                style: TextStyle(color: Colors.grey.shade700, fontSize: 13),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: amountController,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(
                  labelText: 'Final Total Amount',
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: notesController,
                maxLines: 3,
                decoration: const InputDecoration(
                  labelText: 'Doctor Notes (optional)',
                  border: OutlineInputBorder(),
                ),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel', style: TextStyle(color: Colors.black)),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: primaryColor,
              foregroundColor: Colors.black,
            ),
            onPressed: () {
              final amount = double.tryParse(amountController.text.trim());
              if (amount == null || amount <= 0) return;
              Navigator.pop(ctx);
              _respondProposal(
                p['id'],
                'COUNTER',
                counterAmount: amount,
                doctorNotes: notesController.text.trim(),
              );
            },
            child: const Text('Send Offer'),
          ),
        ],
      ),
    );
  }

  Future<void> _logout() async {
    await ApiClient.clearToken();

    if (!mounted) return;

    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(builder: (_) => const SigninScreen()),
      (_) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    final profile = _dashboard?['profile'];

    final activeAgreements =
        (_dashboard?['activeAgreements'] as List<dynamic>?) ?? [];

    final pendingProposals =
        (_dashboard?['pendingProposals'] as List<dynamic>?) ?? [];

    return Scaffold(
      backgroundColor: backgroundColor,

      appBar: AppBar(
        title: const Text(
          'Doctor Dashboard',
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
            onPressed: _fetchDashboard,
          ),
        ],
      ),

      drawer: Drawer(
        backgroundColor: backgroundColor,
        child: ListView(
          padding: EdgeInsets.zero,
          children: [
            DrawerHeader(
              decoration: const BoxDecoration(color: primaryColor),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  Container(
                    width: 65,
                    height: 65,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(16),
                    ),
                    clipBehavior: Clip.antiAlias,
                    child: Image.network(
                      logoUrl,
                      fit: BoxFit.contain,
                      errorBuilder: (context, error, stackTrace) {
                        return const Icon(
                          Icons.image_outlined,
                          size: 35,
                          color: Colors.black54,
                        );
                      },
                    ),
                  ),

                  const SizedBox(height: 12),

                  Text(
                    'Dr. ${profile?['fullName'] ?? 'Doctor'}',
                    style: const TextStyle(
                      color: Colors.black,
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),

            ListTile(
              leading: const Icon(
                Icons.person_outline,
                color: Colors.black87,
              ),
              title: const Text(
                'My Profile',
                style: TextStyle(color: Colors.black),
              ),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => const DoctorProfileScreen(),
                  ),
                ).then((_) => _fetchDashboard());
              },
            ),

            ListTile(
              leading: const Icon(
                Icons.verified_user_outlined,
                color: Colors.black87,
              ),
              title: const Text(
                'Verification Documents',
                style: TextStyle(color: Colors.black),
              ),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => const DoctorVerificationScreen(),
                  ),
                );
              },
            ),

            ListTile(
              leading: const Icon(
                Icons.chat_bubble_outline,
                color: Colors.black87,
              ),
              title: const Text(
                'Messages',
                style: TextStyle(color: Colors.black),
              ),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const ChatListScreen()),
                );
              },
            ),

            const Divider(),

            ListTile(
              title: const Text(
                'Logout',
                style: TextStyle(
                  color: Colors.red,
                  fontWeight: FontWeight.w600,
                ),
              ),
              onTap: _logout,
            ),
          ],
        ),
      ),

      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: primaryColor))
          : RefreshIndicator(
              color: primaryColor,
              onRefresh: _fetchDashboard,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  // STAT CARDS
                  Row(
                    children: [
                      Expanded(
                        child: _StatCard(
                          title: 'Active Patients',
                          value: '${_dashboard?['activePatientsCount'] ?? 0}',
                          icon: Icons.people_outline,
                        ),
                      ),

                      const SizedBox(width: 12),

                      Expanded(
                        child: _StatCard(
                          title: 'Pending',
                          value: '${pendingProposals.length}',
                          icon: Icons.assignment_late_outlined,
                        ),
                      ),
                    ],
                  ),

                  const SizedBox(height: 24),

                  // PENDING PROPOSALS
                  const Text(
                    'Pending Proposals',
                    style: TextStyle(
                      fontSize: 19,
                      fontWeight: FontWeight.bold,
                      color: Colors.black,
                    ),
                  ),

                  const SizedBox(height: 12),

                  if (pendingProposals.isEmpty)
                    _EmptyCard(message: 'No pending proposals right now.')
                  else
                    ...pendingProposals.map(
                      (p) => Card(
                        color: cardColor,
                        elevation: 1,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                p['patient']?['fullName'] ?? 'Patient',
                                style: const TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.black,
                                ),
                              ),

                              const SizedBox(height: 6),

                              Text(
                                'Amount: ${p['totalAmount']} • ${p['paymentPlanType']}',
                                style: const TextStyle(color: Colors.black87),
                              ),

                              if (p['conditions'] != null) ...[
                                const SizedBox(height: 6),
                                Text(
                                  'Notes: ${p['conditions']}',
                                  style: TextStyle(color: Colors.grey.shade700),
                                ),
                              ],

                              if (p['status'] == 'COUNTERED') ...[
                                const SizedBox(height: 6),
                                Text(
                                  'Original: ${p['proposedAmount'] ?? p['totalAmount']} → Your Offer: ${p['totalAmount']}',
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w700,
                                    color: Colors.black,
                                  ),
                                ),
                                const SizedBox(height: 10),
                                Align(
                                  alignment: Alignment.centerRight,
                                  child: Chip(
                                    label: const Text('Waiting for Patient'),
                                    backgroundColor: primaryColor,
                                  ),
                                ),
                              ] else ...[
                                const SizedBox(height: 16),

                                Wrap(
                                  alignment: WrapAlignment.end,
                                  spacing: 8,
                                  runSpacing: 8,
                                  children: [
                                    OutlinedButton(
                                      onPressed: () =>
                                          _respondProposal(p['id'], 'REJECT'),
                                      style: OutlinedButton.styleFrom(
                                        foregroundColor: Colors.black,
                                        side: BorderSide(
                                          color: Colors.grey.shade400,
                                        ),
                                        shape: RoundedRectangleBorder(
                                          borderRadius:
                                              BorderRadius.circular(12),
                                        ),
                                      ),
                                      child: const Text('Reject'),
                                    ),

                                    OutlinedButton(
                                      onPressed: () =>
                                          _openCounterOfferDialog(p),
                                      style: OutlinedButton.styleFrom(
                                        foregroundColor: Colors.black,
                                        side: const BorderSide(
                                          color: Colors.black54,
                                        ),
                                        shape: RoundedRectangleBorder(
                                          borderRadius:
                                              BorderRadius.circular(12),
                                        ),
                                      ),
                                      child: const Text('Counter Offer'),
                                    ),

                                    FilledButton(
                                      onPressed: () =>
                                          _respondProposal(p['id'], 'ACCEPT'),
                                      style: FilledButton.styleFrom(
                                        backgroundColor: primaryColor,
                                        foregroundColor: Colors.black,
                                        shape: RoundedRectangleBorder(
                                          borderRadius:
                                              BorderRadius.circular(12),
                                        ),
                                      ),
                                      child: const Text('Accept'),
                                    ),
                                  ],
                                ),
                              ],
                            ],
                          ),
                        ),
                      ),
                    ),

                  const SizedBox(height: 24),

                  // ACTIVE PATIENTS
                  const Text(
                    'Active Patients',
                    style: TextStyle(
                      fontSize: 19,
                      fontWeight: FontWeight.bold,
                      color: Colors.black,
                    ),
                  ),

                  const SizedBox(height: 12),

                  if (activeAgreements.isEmpty)
                    _EmptyCard(message: 'No active patients yet.')
                  else
                    ...activeAgreements.map(
                      (a) => Card(
                        color: cardColor,
                        elevation: 1,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: ListTile(
                          leading: CircleAvatar(
                            backgroundColor: primaryColor,
                            child: const Icon(
                              Icons.person_outline,
                              color: Colors.black,
                            ),
                          ),
                          title: Text(
                            a['patient']?['fullName'] ?? 'Patient',
                            style: const TextStyle(
                              fontWeight: FontWeight.bold,
                              color: Colors.black,
                            ),
                          ),
                          subtitle: Text(
                            'Week ${a['patient']?['pregnancyWeek'] ?? '-'} • ${a['paymentPlanType']}',
                          ),
                          trailing: const Icon(
                            Icons.arrow_forward_ios,
                            size: 16,
                            color: Colors.black54,
                          ),
                          onTap: () => Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => PatientDetailScreen(agreement: a),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
    );
  }
}

// STAT CARD
class _StatCard extends StatelessWidget {
  final String title;
  final String value;
  final IconData icon;

  const _StatCard({
    required this.title,
    required this.value,
    required this.icon,
  });

  static const Color primaryColor = Color(0xFFE7D7BC);
  static const Color cardColor = Color(0xFFF5EBDD);

  @override
  Widget build(BuildContext context) {
    return Card(
      color: cardColor,
      elevation: 1,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: primaryColor,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: Colors.black, size: 25),
            ),

            const SizedBox(height: 12),

            Text(
              value,
              style: const TextStyle(
                fontSize: 25,
                fontWeight: FontWeight.bold,
                color: Colors.black,
              ),
            ),

            Text(
              title,
              style: TextStyle(color: Colors.grey.shade700, fontSize: 13),
            ),
          ],
        ),
      ),
    );
  }
}

// EMPTY CARD
class _EmptyCard extends StatelessWidget {
  final String message;

  const _EmptyCard({required this.message});

  @override
  Widget build(BuildContext context) {
    return Card(
      color: const Color(0xFFF5EBDD),
      elevation: 1,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Text(message, style: const TextStyle(color: Colors.black87)),
      ),
    );
  }
}
