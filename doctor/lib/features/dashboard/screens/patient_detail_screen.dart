import 'package:flutter/material.dart';
import '../../chat/screens/chat_screen.dart';

class PatientDetailScreen extends StatelessWidget {
  final Map<String, dynamic> agreement;

  const PatientDetailScreen({super.key, required this.agreement});

  static const Color primaryColor = Color(0xFFE7D7BC);
  static const Color backgroundColor = Color(0xFFFFFEFC);
  static const Color cardColor = Color(0xFFF5EBDD);

  @override
  Widget build(BuildContext context) {
    final patient = agreement['patient'] as Map<String, dynamic>? ?? {};
    final fullName = patient['fullName'] ?? 'Patient';
    final patientUserId = patient['userId'] as String?;

    return Scaffold(
      backgroundColor: backgroundColor,
      appBar: AppBar(
        title: Text(
          fullName,
          style: const TextStyle(
            color: Color.fromARGB(255, 77, 65, 65),
            fontWeight: FontWeight.bold,
          ),
        ),
        backgroundColor: primaryColor,
        foregroundColor: Colors.black,
        elevation: 0,
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Patient Info Card
          Card(
            color: cardColor,
            elevation: 1,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
            ),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  const CircleAvatar(
                    radius: 28,
                    backgroundColor: primaryColor,
                    child: Icon(Icons.person_outline, color: Colors.black, size: 28),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          fullName,
                          style: const TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                            color: Colors.black,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Age: ${patient['age'] ?? '-'} • Week ${patient['pregnancyWeek'] ?? '-'}',
                          style: TextStyle(color: Colors.grey.shade700),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

          const SizedBox(height: 14),

          // Primary Action: Chat with Patient
          SizedBox(
            width: double.infinity,
            height: 52,
            child: FilledButton.icon(
              style: FilledButton.styleFrom(
                backgroundColor: primaryColor,
                foregroundColor: Colors.black,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                ),
              ),
              icon: const Icon(Icons.chat_bubble_outline),
              label: const Text(
                'Chat with Patient',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              onPressed: () {
                if (patientUserId != null && patientUserId.isNotEmpty) {
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => ChatScreen(
                        conversationId: '',
                        recipientUserId: patientUserId,
                        title: fullName,
                      ),
                    ),
                  );
                } else {
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const ChatListScreen()),
                  );
                }
              },
            ),
          ),

          const SizedBox(height: 20),

          // Agreement Summary
          const Text(
            'Active Care Agreement',
            style: TextStyle(
              fontSize: 17,
              fontWeight: FontWeight.bold,
              color: Colors.black,
            ),
          ),
          const SizedBox(height: 8),
          Card(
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
                    'Total Amount: ${agreement['totalAmount']}',
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                      color: Colors.black,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Plan: ${agreement['paymentPlanType']} (${agreement['episodesCount'] ?? 1} episode(s))',
                    style: const TextStyle(color: Colors.black87),
                  ),
                  if (agreement['conditions'] != null) ...[
                    const SizedBox(height: 6),
                    Text(
                      'Conditions: ${agreement['conditions']}',
                      style: TextStyle(color: Colors.grey.shade700),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
