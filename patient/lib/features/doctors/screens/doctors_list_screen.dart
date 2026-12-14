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
  final _searchController = TextEditingController();
  List<dynamic> _doctors = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchDoctors();
  }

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

  void _openProposalDialog(Map<String, dynamic> doctor) {
    final amountController = TextEditingController();
    final episodesController = TextEditingController(text: '3');
    final conditionsController = TextEditingController();
    String planType = 'ONE_TIME';

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: Text('Proposal for Dr. ${doctor['fullName']}'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: amountController,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    labelText: 'Total Amount',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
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
              child: const Text('Cancel'),
            ),
            FilledButton(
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Browse Doctors')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: TextField(
              controller: _searchController,
              decoration: InputDecoration(
                hintText: 'Search by name or specialization...',
                prefixIcon: const Icon(Icons.search),
                border: const OutlineInputBorder(),
                suffixIcon: IconButton(
                  icon: const Icon(Icons.arrow_forward),
                  onPressed: () => _fetchDoctors(_searchController.text),
                ),
              ),
              onSubmitted: _fetchDoctors,
            ),
          ),
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : _doctors.isEmpty
                    ? const Center(child: Text('No doctors found'))
                    : ListView.builder(
                        itemCount: _doctors.length,
                        itemBuilder: (_, i) {
                          final doc = _doctors[i];
                          return Card(
                            margin: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 6,
                            ),
                            child: ListTile(
                              title: Text('Dr. ${doc['fullName']}'),
                              subtitle: Text(
                                '${doc['specialization'] ?? 'Specialist'} • ${doc['experienceYears'] ?? 0} yrs exp',
                              ),
                              trailing: FilledButton(
                                onPressed: () => _openProposalDialog(doc),
                                child: const Text('Select'),
                              ),
                            ),
                          );
                        },
                      ),
          ),
        ],
      ),
    );
  }
}
