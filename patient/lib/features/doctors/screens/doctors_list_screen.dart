// ============================================================================
// DoctorsListScreen
// ----------------------------------------------------------------------------
// Browse verified doctors and send a care & payment proposal.
//
// Features:
//  - Fetches verified doctors from the backend (supports search by name
//    or specialization)
//  - Displays each doctor in a clean card with specialization and
//    years of experience
//  - "Select" opens a proposal dialog with:
//      * Total amount
//      * Payment plan (one-time / two installments / monthly)
//      * Number of months (only for monthly plan)
//      * Optional conditions/notes
//  - Sends the proposal to the backend and notifies the caller via
//    onProposalSent on success
// ============================================================================

import 'dart:convert';
import 'package:flutter/material.dart';
import '../../../core/constants/api_constants.dart';
import '../../../core/services/api_client.dart';

class DoctorsListScreen extends StatefulWidget {
  final VoidCallback? onProposalSent;
  const DoctorsListScreen({super.key, this.onProposalSent});

  @override
  State<DoctorsListScreen> createState() => _DoctorsListScreenState();
}

class _DoctorsListScreenState extends State<DoctorsListScreen> {
  // --------------------------------------------------------------------------
  // Local state
  // --------------------------------------------------------------------------
  final _searchController = TextEditingController();
  List<dynamic> _doctors = [];
  bool _isLoading = true;

  // --------------------------------------------------------------------------
  // Brand color palette (matched to the Hello Baby design)
  // --------------------------------------------------------------------------
  static const Color _burgundy = Color(0xFF49222C);
  static const Color _softPink = Color(0xFFF2D9DF);
  static const Color _fieldFill = Color(0xFFE4E4E4);
  static const Color _inkDark = Color(0xFF1A1A1A);

  @override
  void initState() {
    super.initState();
    _fetchDoctors();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  // --------------------------------------------------------------------------
  // Fetches verified doctors from the backend with optional search query.
  // --------------------------------------------------------------------------
  Future<void> _fetchDoctors([String? search]) async {
    setState(() => _isLoading = true);
    try {
      final query = (search != null && search.isNotEmpty)
          ? '?search=${Uri.encodeComponent(search)}'
          : '';
      final res = await ApiClient.get('${ApiConstants.doctors}$query');
      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        setState(() => _doctors = data['doctors'] ?? []);
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  // --------------------------------------------------------------------------
  // Opens the proposal dialog for a selected doctor and submits it.
  // --------------------------------------------------------------------------
  void _openProposalDialog(Map<String, dynamic> doctor) {
    final amountController = TextEditingController();
    final episodesController = TextEditingController(text: '3');
    final conditionsController = TextEditingController();
    String planType = 'ONE_TIME';

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          backgroundColor: Colors.white,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
          ),
          title: Text(
            'Proposal for Dr. ${doctor['fullName']}',
            style: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w800,
              color: _inkDark,
            ),
          ),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // --- Total amount ----------------------------------------
                TextField(
                  controller: amountController,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    labelText: 'Total Amount',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),

                // --- Payment plan dropdown --------------------------------
                DropdownButtonFormField<String>(
                  initialValue: planType,
                  decoration: const InputDecoration(
                    labelText: 'Payment Plan',
                    border: OutlineInputBorder(),
                  ),
                  items: const [
                    DropdownMenuItem(value: 'ONE_TIME', child: Text('One Time')),
                    DropdownMenuItem(
                      value: 'TWO_INSTALLMENTS',
                      child: Text('Two Installments'),
                    ),
                    DropdownMenuItem(value: 'MONTHLY', child: Text('Monthly')),
                  ],
                  onChanged: (val) => setDialogState(() => planType = val!),
                ),

                // --- Monthly months field --------------------------------
                if (planType == 'MONTHLY') ...[
                  const SizedBox(height: 12),
                  TextField(
                    controller: episodesController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Number of Months (1-12)',
                      border: OutlineInputBorder(),
                    ),
                  ),
                ],
                const SizedBox(height: 12),

                // --- Conditions / notes ----------------------------------
                TextField(
                  controller: conditionsController,
                  maxLines: 3,
                  decoration: const InputDecoration(
                    labelText: 'Conditions / Notes (optional)',
                    border: OutlineInputBorder(),
                  ),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text(
                'Cancel',
                style: TextStyle(color: Colors.grey),
              ),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: _burgundy,
                foregroundColor: Colors.white,
                elevation: 0,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
              onPressed: () async {
                final amount = double.tryParse(amountController.text.trim());
                if (amount == null || amount <= 0) return;

                final body = <String, dynamic>{
                  'doctorId': doctor['id'],
                  'totalAmount': amount,
                  'paymentPlanType': planType,
                  if (planType == 'MONTHLY')
                    'episodesCount':
                        int.tryParse(episodesController.text.trim()) ?? 3,
                  if (conditionsController.text.trim().isNotEmpty)
                    'conditions': conditionsController.text.trim(),
                };

                final res = await ApiClient.post(ApiConstants.proposal, body);
                if (!ctx.mounted) return;
                Navigator.pop(ctx);
                if (!mounted) return;
                final data = jsonDecode(res.body);
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(
                      res.statusCode == 201
                          ? 'Proposal sent!'
                          : (data['error'] ?? 'Failed to send proposal'),
                    ),
                  ),
                );
                if (res.statusCode == 201) {
                  widget.onProposalSent?.call();
                }
              },
              child: const Text('Send Proposal'),
            ),
          ],
        ),
      ),
    );
  }

  // --------------------------------------------------------------------------
  // UI
  // --------------------------------------------------------------------------
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        elevation: 0,
        iconTheme: const IconThemeData(color: _burgundy),
        title: const Text(
          'Browse Doctors',
          style: TextStyle(
            color: _inkDark,
            fontWeight: FontWeight.w800,
            fontSize: 20,
          ),
        ),
      ),
      body: Column(
        children: [
          // --- Search bar ------------------------------------------------
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 8),
            child: Container(
              decoration: BoxDecoration(
                color: _fieldFill,
                borderRadius: BorderRadius.circular(12),
              ),
              child: TextField(
                controller: _searchController,
                onSubmitted: _fetchDoctors,
                style: const TextStyle(fontSize: 14.5, color: _inkDark),
                decoration: InputDecoration(
                  hintText: 'Search by name or specialization...',
                  hintStyle: const TextStyle(
                    fontSize: 14,
                    color: Color(0xFF5A5A5A),
                  ),
                  prefixIcon: const Icon(Icons.search, color: _burgundy),
                  suffixIcon: IconButton(
                    icon: const Icon(
                      Icons.arrow_forward_rounded,
                      color: _burgundy,
                    ),
                    onPressed: () => _fetchDoctors(_searchController.text),
                  ),
                  border: InputBorder.none,
                  contentPadding: const EdgeInsets.symmetric(vertical: 14),
                ),
              ),
            ),
          ),

          // --- Doctors list ----------------------------------------------
          Expanded(
            child: _isLoading
                ? const Center(
                    child: CircularProgressIndicator(color: _burgundy),
                  )
                : _doctors.isEmpty
                    // --- Empty state ----------------------------------
                    ? Center(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Container(
                              width: 84,
                              height: 84,
                              decoration: const BoxDecoration(
                                color: _softPink,
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.medical_services_outlined,
                                size: 40,
                                color: _burgundy,
                              ),
                            ),
                            const SizedBox(height: 16),
                            const Text(
                              'No doctors found',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
                                color: _inkDark,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'Try a different search or check back later.',
                              style: TextStyle(
                                fontSize: 13.5,
                                color: Colors.grey.shade600,
                              ),
                            ),
                          ],
                        ),
                      )
                    // --- Doctors list ---------------------------------
                    : RefreshIndicator(
                        color: _burgundy,
                        onRefresh: () => _fetchDoctors(_searchController.text),
                        child: ListView.builder(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 20,
                            vertical: 8,
                          ),
                          itemCount: _doctors.length,
                          itemBuilder: (_, i) {
                            final doc = _doctors[i];
                            return Container(
                              margin: const EdgeInsets.only(bottom: 12),
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: Colors.white,
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(
                                  color: const Color(0xFFEAEAEA),
                                ),
                              ),
                              child: Row(
                                children: [
                                  // --- Doctor avatar --------------------
                                  const CircleAvatar(
                                    radius: 26,
                                    backgroundColor: _softPink,
                                    child: Icon(
                                      Icons.medical_services,
                                      color: _burgundy,
                                    ),
                                  ),
                                  const SizedBox(width: 12),

                                  // --- Doctor info ----------------------
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          'Dr. ${doc['fullName']}',
                                          style: const TextStyle(
                                            fontSize: 15.5,
                                            fontWeight: FontWeight.w700,
                                            color: _inkDark,
                                          ),
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          '${doc['specialization'] ?? 'Specialist'} • ${doc['experienceYears'] ?? 0} yrs exp',
                                          style: TextStyle(
                                            fontSize: 13,
                                            color: Colors.grey.shade600,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),

                                  // --- Select button --------------------
                                  ElevatedButton(
                                    style: ElevatedButton.styleFrom(
                                      backgroundColor: _burgundy,
                                      foregroundColor: Colors.white,
                                      elevation: 0,
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 16,
                                        vertical: 10,
                                      ),
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(10),
                                      ),
                                    ),
                                    onPressed: () =>
                                        _openProposalDialog(doc),
                                    child: const Text(
                                      'Select',
                                      style: TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w600,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            );
                          },
                        ),
                      ),
          ),
        ],
      ),
    );
  }
}