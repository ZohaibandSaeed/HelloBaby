// ============================================================================
// PatientDashboardScreen
// ----------------------------------------------------------------------------
// Main landing screen for the patient after a successful login.
//
// Features:
//  - Fetches dashboard data (profile, primary doctor, active agreement,
//    pending proposals) from the backend
//  - Branded greeting header with patient name and pregnancy week
//  - "Choose Your Primary Doctor" prompt when no doctor is bound yet
//  - Primary doctor card with a quick chat shortcut
//  - Active care agreement summary
//  - Pending proposals list
//  - Drawer navigation: browse doctors, messages, logout
//  - Pull-to-refresh support
// ============================================================================

import 'dart:convert';
import 'package:flutter/material.dart';
import '../../../core/constants/api_constants.dart';
import '../../../core/services/api_client.dart';
import '../../auth/screens/signin_screen.dart';
import '../../chat/screens/chat_screen.dart';
import '../../doctors/screens/doctors_list_screen.dart';

class PatientDashboardScreen extends StatefulWidget {
  const PatientDashboardScreen({super.key});

  @override
  State<PatientDashboardScreen> createState() =>
      _PatientDashboardScreenState();
}

class _PatientDashboardScreenState extends State<PatientDashboardScreen> {
  // --------------------------------------------------------------------------
  // Local state
  // --------------------------------------------------------------------------
  Map<String, dynamic>? _dashboard;
  bool _isLoading = true;

  // --------------------------------------------------------------------------
  // Brand color palette (matched to the Hello Baby design)
  // --------------------------------------------------------------------------
  static const Color _burgundy = Color(0xFF49222C);
  static const Color _softPink = Color(0xFFF2D9DF);
  static const Color _inkDark = Color(0xFF1A1A1A);

  @override
  void initState() {
    super.initState();
    _fetchDashboard();
  }

  // --------------------------------------------------------------------------
  // Fetches dashboard data from the backend.
  // --------------------------------------------------------------------------
  Future<void> _fetchDashboard() async {
    setState(() => _isLoading = true);
    try {
      final res = await ApiClient.get(ApiConstants.dashboard);
      if (res.statusCode == 200) {
        setState(() => _dashboard = jsonDecode(res.body));
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  // --------------------------------------------------------------------------
  // Clears the stored token and navigates back to the sign-in screen.
  // --------------------------------------------------------------------------
  Future<void> _respondCounterOffer(String id, String action) async {
    final res = await ApiClient.patch(
      '${ApiConstants.agreements}/$id/patient-respond',
      {'action': action},
    );
    if (!mounted) return;
    final data = jsonDecode(res.body);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          res.statusCode == 200
              ? 'Offer ${action.toLowerCase()}ed'
              : (data['error'] ?? 'Action failed'),
        ),
      ),
    );
    if (res.statusCode == 200) _fetchDashboard();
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

  // --------------------------------------------------------------------------
  // UI
  // --------------------------------------------------------------------------
  @override
  Widget build(BuildContext context) {
    final profile = _dashboard?['profile'];
    final hasPrimaryDoctor = _dashboard?['hasPrimaryDoctor'] == true;
    final primaryDoctor = _dashboard?['primaryDoctor'];
    final activeAgreement = _dashboard?['activeAgreement'];
    final pendingProposals =
        (_dashboard?['pendingProposals'] as List<dynamic>?) ?? [];

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        elevation: 0,
        iconTheme: const IconThemeData(color: _burgundy),
        title: const Text(
          'My Care',
          style: TextStyle(
            color: _inkDark,
            fontWeight: FontWeight.w800,
            fontSize: 20,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh, color: _burgundy),
            onPressed: _fetchDashboard,
          ),
        ],
      ),

      // --- Drawer navigation ------------------------------------------------
      drawer: Drawer(
        backgroundColor: Colors.white,
        child: ListView(
          padding: EdgeInsets.zero,
          children: [
            // Branded drawer header with Hello Baby logo
            DrawerHeader(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [_burgundy, Color(0xFF7A3B4D)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  // Logo in white circle
                  Container(
                    width: 64,
                    height: 64,
                    padding: const EdgeInsets.all(6),
                    decoration: const BoxDecoration(
                      color: Colors.white,
                      shape: BoxShape.circle,
                    ),
                    child: Image.asset(
                      'assets/images/hello_baby_logo.png',
                      fit: BoxFit.contain,
                      errorBuilder: (_, _, _) => const Icon(
                        Icons.pregnant_woman,
                        color: _burgundy,
                        size: 30,
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    profile?['fullName'] ?? 'Patient',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ],
              ),
            ),

            // Browse / change doctor
            ListTile(
              leading: const Icon(
                Icons.medical_services_outlined,
                color: _burgundy,
              ),
              title: const Text(
                'Browse / Change Doctor',
                style: TextStyle(
                  fontWeight: FontWeight.w600,
                  color: _inkDark,
                ),
              ),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) =>
                        DoctorsListScreen(onProposalSent: _fetchDashboard),
                  ),
                );
              },
            ),

            // Messages
            ListTile(
              leading: const Icon(
                Icons.chat_bubble_outline,
                color: _burgundy,
              ),
              title: const Text(
                'Messages',
                style: TextStyle(
                  fontWeight: FontWeight.w600,
                  color: _inkDark,
                ),
              ),
              onTap: () {
                Navigator.pop(context);
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const ChatListScreen()),
                );
              },
            ),

            const Padding(
              padding: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: Divider(),
            ),

            // Logout
            ListTile(
              leading: const Icon(Icons.logout, color: Colors.red),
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

      // --- Body -------------------------------------------------------------
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: _burgundy),
            )
          : RefreshIndicator(
              color: _burgundy,
              onRefresh: _fetchDashboard,
              child: ListView(
                padding: const EdgeInsets.all(20),
                children: [
                  // --- Branded greeting header -------------------------------
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(
                        colors: [_burgundy, Color(0xFF7A3B4D)],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      children: [
                        Container(
                          width: 56,
                          height: 56,
                          padding: const EdgeInsets.all(6),
                          decoration: const BoxDecoration(
                            color: Colors.white24,
                            shape: BoxShape.circle,
                          ),
                          child: Image.asset(
                            'assets/images/hello_baby_logo.png',
                            fit: BoxFit.contain,
                            errorBuilder: (_, _, _) => const Icon(
                              Icons.favorite,
                              color: Colors.white,
                              size: 28,
                            ),
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Hello, ${profile?['fullName'] ?? 'Mom-to-be'}!',
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontSize: 20,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                'Pregnancy Week: ${profile?['pregnancyWeek'] ?? 'Not set'}',
                                style: const TextStyle(
                                  color: Colors.white70,
                                  fontSize: 13.5,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 24),

                  // --- No primary doctor: show prompt card -------------------
                  if (!hasPrimaryDoctor) ...[
                    Container(
                      padding: const EdgeInsets.all(20),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: const Color(0xFFEAEAEA)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Row(
                            children: [
                              Icon(
                                Icons.medical_services,
                                color: _burgundy,
                              ),
                              SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  'Choose Your Primary Doctor',
                                  style: TextStyle(
                                    fontSize: 17,
                                    fontWeight: FontWeight.w800,
                                    color: _inkDark,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          Text(
                            'Browse verified specialists and send a care & payment proposal to begin.',
                            style: TextStyle(
                              fontSize: 13.5,
                              color: Colors.grey.shade700,
                              height: 1.4,
                            ),
                          ),
                          const SizedBox(height: 16),
                          SizedBox(
                            width: double.infinity,
                            height: 50,
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: _burgundy,
                                foregroundColor: Colors.white,
                                elevation: 0,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(10),
                                ),
                              ),
                              icon: const Icon(Icons.search),
                              label: const Text(
                                'Browse Doctors',
                                style: TextStyle(
                                  fontSize: 15.5,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                              onPressed: () => Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => DoctorsListScreen(
                                    onProposalSent: _fetchDashboard,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ]

                  // --- Primary doctor + care agreement ----------------------
                  else if (primaryDoctor != null) ...[
                    const Text(
                      'Your Primary Doctor',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: _inkDark,
                      ),
                    ),
                    const SizedBox(height: 10),
                    Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: const Color(0xFFEAEAEA)),
                      ),
                      child: Row(
                        children: [
                          const CircleAvatar(
                            radius: 26,
                            backgroundColor: _softPink,
                            child: Icon(
                              Icons.medical_services,
                              color: _burgundy,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Dr. ${primaryDoctor['fullName']}',
                                  style: const TextStyle(
                                    fontSize: 15.5,
                                    fontWeight: FontWeight.w700,
                                    color: _inkDark,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  '${primaryDoctor['specialization'] ?? 'Specialist'} • ${primaryDoctor['experienceYears'] ?? 0} yrs exp',
                                  style: TextStyle(
                                    fontSize: 13,
                                    color: Colors.grey.shade600,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Container(
                            width: 42,
                            height: 42,
                            decoration: const BoxDecoration(
                              color: _softPink,
                              shape: BoxShape.circle,
                            ),
                            child: IconButton(
                              icon: const Icon(
                                Icons.chat,
                                color: _burgundy,
                                size: 20,
                              ),
                              onPressed: () {
                                final doctorUserId =
                                    primaryDoctor['userId'] as String?;
                                if (doctorUserId != null &&
                                    doctorUserId.isNotEmpty) {
                                  Navigator.push(
                                    context,
                                    MaterialPageRoute(
                                      builder: (_) => ChatScreen(
                                        conversationId: '',
                                        recipientUserId: doctorUserId,
                                        title:
                                            'Dr. ${primaryDoctor['fullName'] ?? 'Doctor'}',
                                      ),
                                    ),
                                  );
                                } else {
                                  Navigator.push(
                                    context,
                                    MaterialPageRoute(
                                      builder: (_) => const ChatListScreen(),
                                    ),
                                  );
                                }
                              },
                            ),
                          ),
                        ],
                      ),
                    ),

                    // --- Active care agreement -----------------------------
                    if (activeAgreement != null) ...[
                      const SizedBox(height: 14),
                      Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: const Color(0xFFEAEAEA)),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Active Care Agreement',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w800,
                                color: _inkDark,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'Plan: ${activeAgreement['paymentPlanType']} • Total: ${activeAgreement['totalAmount']}',
                              style: TextStyle(
                                fontSize: 13.5,
                                color: Colors.grey.shade700,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ],

                  // --- Pending proposals -------------------------------------
                  if (pendingProposals.isNotEmpty) ...[
                    const SizedBox(height: 24),
                    const Text(
                      'Pending Proposals',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: _inkDark,
                      ),
                    ),
                    const SizedBox(height: 10),
                    ...pendingProposals.map(
                      (p) => Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 12,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: p['status'] == 'COUNTERED'
                                ? _burgundy
                                : const Color(0xFFEAEAEA),
                          ),
                        ),
                        child: p['status'] == 'COUNTERED'
                            ? Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Dr. ${p['doctor']?['fullName'] ?? 'Doctor'} sent a final offer',
                                    style: const TextStyle(
                                      fontSize: 14.5,
                                      fontWeight: FontWeight.w700,
                                      color: _inkDark,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    'Your Offer: ${p['proposedAmount'] ?? p['totalAmount']} → Final Offer: ${p['totalAmount']}',
                                    style: const TextStyle(
                                      fontSize: 13.5,
                                      fontWeight: FontWeight.w700,
                                      color: _burgundy,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    'Plan: ${p['paymentPlanType']} (${p['episodesCount'] ?? 1} episode(s))',
                                    style: TextStyle(
                                      fontSize: 12.5,
                                      color: Colors.grey.shade600,
                                    ),
                                  ),
                                  if (p['doctorNotes'] != null) ...[
                                    const SizedBox(height: 4),
                                    Text(
                                      'Doctor Notes: ${p['doctorNotes']}',
                                      style: TextStyle(
                                        fontSize: 12.5,
                                        color: Colors.grey.shade700,
                                      ),
                                    ),
                                  ],
                                  const SizedBox(height: 12),
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.end,
                                    children: [
                                      OutlinedButton(
                                        onPressed: () => _respondCounterOffer(
                                          p['id'],
                                          'REJECT',
                                        ),
                                        style: OutlinedButton.styleFrom(
                                          foregroundColor: _burgundy,
                                          side: const BorderSide(
                                            color: _burgundy,
                                          ),
                                          shape: RoundedRectangleBorder(
                                            borderRadius:
                                                BorderRadius.circular(10),
                                          ),
                                        ),
                                        child: const Text('Reject'),
                                      ),
                                      const SizedBox(width: 8),
                                      ElevatedButton(
                                        onPressed: () => _respondCounterOffer(
                                          p['id'],
                                          'ACCEPT',
                                        ),
                                        style: ElevatedButton.styleFrom(
                                          backgroundColor: _burgundy,
                                          foregroundColor: Colors.white,
                                          elevation: 0,
                                          shape: RoundedRectangleBorder(
                                            borderRadius:
                                                BorderRadius.circular(10),
                                          ),
                                        ),
                                        child: const Text('Accept'),
                                      ),
                                    ],
                                  ),
                                ],
                              )
                            : Row(
                                children: [
                                  const Icon(
                                    Icons.hourglass_top,
                                    color: _burgundy,
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          'Dr. ${p['doctor']?['fullName'] ?? 'Doctor'}',
                                          style: const TextStyle(
                                            fontSize: 14.5,
                                            fontWeight: FontWeight.w700,
                                            color: _inkDark,
                                          ),
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          'Amount: ${p['totalAmount']} • ${p['paymentPlanType']}',
                                          style: TextStyle(
                                            fontSize: 12.5,
                                            color: Colors.grey.shade600,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 10,
                                      vertical: 4,
                                    ),
                                    decoration: BoxDecoration(
                                      color: const Color(0xFFFFF3CD),
                                      borderRadius: BorderRadius.circular(20),
                                    ),
                                    child: const Text(
                                      'PENDING',
                                      style: TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.w700,
                                        color: Color(0xFF8A6D3B),
                                      ),
                                    ),
                                  ),
                                ],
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