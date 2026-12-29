import 'dart:convert';

import 'package:flutter/material.dart';

import '../../../core/constants/api_constants.dart';
import '../../../core/services/api_client.dart';

class ChatListScreen extends StatefulWidget {
  const ChatListScreen({super.key});

  @override
  State<ChatListScreen> createState() => _ChatListScreenState();
}

class _ChatListScreenState extends State<ChatListScreen> {
  List<dynamic> _conversations = [];
  bool _isLoading = true;

  static const Color primaryColor = Color(0xFFE7D7BC);
  static const Color backgroundColor = Color(0xFFFFFEFC);
  static const Color cardColor = Color(0xFFF5EBDD);

  @override
  void initState() {
    super.initState();
    _fetchConversations();
  }

  Future<void> _fetchConversations() async {
    setState(() => _isLoading = true);

    try {
      final res = await ApiClient.get(ApiConstants.conversations);

      if (res.statusCode == 200 && mounted) {
        final data = jsonDecode(res.body);

        setState(() {
          _conversations = data['conversations'] ?? [];
        });
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: backgroundColor,

      appBar: AppBar(
        title: const Text(
          'Messages',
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
          : _conversations.isEmpty
          ? const Center(
              child: Text(
                'No conversations yet',
                style: TextStyle(color: Colors.black87, fontSize: 15),
              ),
            )
          : RefreshIndicator(
              color: primaryColor,
              onRefresh: _fetchConversations,
              child: ListView.builder(
                padding: const EdgeInsets.all(12),
                itemCount: _conversations.length,
                itemBuilder: (_, i) {
                  final conv = _conversations[i];

                  final msgs = conv['messages'] as List<dynamic>? ?? [];

                  final lastMsg = msgs.isNotEmpty
                      ? msgs.first['content']
                      : 'No messages';

                  return Card(
                    color: cardColor,
                    elevation: 1,
                    margin: const EdgeInsets.symmetric(vertical: 6),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: ListTile(
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 8,
                      ),

                      leading: const CircleAvatar(
                        backgroundColor: primaryColor,
                        child: Icon(Icons.person_outline, color: Colors.black),
                      ),

                      title: Text(
                        'Patient (${conv['patientUserId']})',
                        style: const TextStyle(
                          color: Colors.black,
                          fontWeight: FontWeight.bold,
                          fontSize: 15,
                        ),
                      ),

                      subtitle: Text(
                        lastMsg,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          color: Colors.grey.shade700,
                          fontSize: 13,
                        ),
                      ),

                      trailing: const Icon(
                        Icons.arrow_forward_ios,
                        size: 16,
                        color: Colors.black54,
                      ),

                      onTap: () => Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => ChatScreen(
                            conversationId: conv['id'],
                            recipientUserId: conv['patientUserId'],
                            title: 'Patient Chat',
                          ),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
    );
  }
}

// CHAT SCREEN

class ChatScreen extends StatefulWidget {
  final String conversationId;
  final String recipientUserId;
  final String title;

  const ChatScreen({
    super.key,
    required this.conversationId,
    required this.recipientUserId,
    required this.title,
  });

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final _msgController = TextEditingController();

  List<dynamic> _messages = [];
  bool _isLoading = true;
  late String _conversationId;

  static const Color primaryColor = Color(0xFFE7D7BC);
  static const Color backgroundColor = Color(0xFFFFFEFC);
  static const Color cardColor = Color(0xFFF5EBDD);

  @override
  void initState() {
    super.initState();
    _conversationId = widget.conversationId;
    _fetchMessages();
  }

  Future<void> _fetchMessages() async {
    if (_conversationId.isEmpty) {
      if (mounted) setState(() => _isLoading = false);
      return;
    }
    setState(() => _isLoading = true);

    try {
      final res = await ApiClient.get(
        '${ApiConstants.conversations}/$_conversationId/messages',
      );

      if (res.statusCode == 200 && mounted) {
        final data = jsonDecode(res.body);

        setState(() {
          _messages = data['messages'] ?? [];
        });
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  Future<void> _sendMessage() async {
    final text = _msgController.text.trim();

    if (text.isEmpty) return;

    _msgController.clear();

    final res = await ApiClient.post(ApiConstants.messages, {
      'recipientUserId': widget.recipientUserId,
      'content': text,
    });

    if (!mounted) return;

    if (res.statusCode == 201) {
      final data = jsonDecode(res.body);
      if (data['conversationId'] != null) {
        _conversationId = data['conversationId'] as String;
      }
      _fetchMessages();
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Message could not be sent')),
      );
    }
  }

  @override
  void dispose() {
    _msgController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: backgroundColor,

      appBar: AppBar(
        title: Text(
          widget.title,
          style: const TextStyle(
            color: Colors.black,
            fontWeight: FontWeight.bold,
          ),
        ),
        backgroundColor: primaryColor,
        foregroundColor: Colors.black,
        elevation: 0,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _fetchMessages,
          ),
        ],
      ),

      body: Column(
        children: [
          // MESSAGES
          Expanded(
            child: _isLoading
                ? const Center(
                    child: CircularProgressIndicator(color: primaryColor),
                  )
                : _messages.isEmpty
                ? const Center(
                    child: Text(
                      'No messages yet. Start a conversation!',
                      style: TextStyle(color: Colors.black54, fontSize: 14),
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _messages.length,
                    itemBuilder: (_, i) {
                      final m = _messages[i];

                      final isMe = m['senderUserId'] != widget.recipientUserId;

                      return Align(
                        alignment: isMe
                            ? Alignment.centerRight
                            : Alignment.centerLeft,

                        child: Container(
                          constraints: BoxConstraints(
                            maxWidth: MediaQuery.of(context).size.width * 0.75,
                          ),

                          margin: const EdgeInsets.symmetric(vertical: 5),

                          padding: const EdgeInsets.symmetric(
                            horizontal: 15,
                            vertical: 11,
                          ),

                          decoration: BoxDecoration(
                            color: isMe ? primaryColor : cardColor,
                            borderRadius: BorderRadius.only(
                              topLeft: const Radius.circular(16),
                              topRight: const Radius.circular(16),
                              bottomLeft: Radius.circular(isMe ? 16 : 4),
                              bottomRight: Radius.circular(isMe ? 4 : 16),
                            ),
                          ),

                          child: Text(
                            m['content'] ?? '',
                            style: const TextStyle(
                              color: Colors.black,
                              fontSize: 14,
                            ),
                          ),
                        ),
                      );
                    },
                  ),
          ),

          // MESSAGE INPUT
          Container(
            padding: const EdgeInsets.all(12),
            decoration: const BoxDecoration(
              color: backgroundColor,
              border: Border(
                top: BorderSide(color: Color(0xFFE8DFD2), width: 1),
              ),
            ),

            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _msgController,
                    textCapitalization: TextCapitalization.sentences,
                    decoration: InputDecoration(
                      hintText: 'Type a message...',
                      hintStyle: TextStyle(color: Colors.grey.shade600),

                      filled: true,
                      fillColor: Colors.white,

                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 13,
                      ),

                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(25),
                        borderSide: const BorderSide(color: primaryColor),
                      ),

                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(25),
                        borderSide: const BorderSide(color: primaryColor),
                      ),

                      focusedBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(25),
                        borderSide: const BorderSide(
                          color: primaryColor,
                          width: 2,
                        ),
                      ),
                    ),
                  ),
                ),

                const SizedBox(width: 10),

                IconButton.filled(
                  style: IconButton.styleFrom(
                    backgroundColor: primaryColor,
                    foregroundColor: Colors.black,
                    fixedSize: const Size(48, 48),
                  ),
                  icon: const Icon(Icons.send),
                  onPressed: _sendMessage,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
