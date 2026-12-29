// ============================================================================
// ChatListScreen & ChatScreen
// ----------------------------------------------------------------------------
// Messaging feature for the Hello Baby patient portal.
//
// ChatListScreen:
//  - Fetches the patient's doctor conversations from the backend
//  - Displays each conversation with doctor name, last message preview
//  - Pull-to-refresh support and empty-state handling
//  - Tapping a conversation opens ChatScreen
//
// ChatScreen:
//  - Loads messages for a specific conversation
//  - Allows the patient to send a new message via the backend API
//  - Visually separates own messages (right, burgundy) from doctor messages
//    (left, light grey) using the app's brand color palette
// ============================================================================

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
  // --------------------------------------------------------------------------
  // Local state
  // --------------------------------------------------------------------------
  List<dynamic> _conversations = [];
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
    _fetchConversations();
  }

  // --------------------------------------------------------------------------
  // Fetches the list of conversations from the backend.
  // --------------------------------------------------------------------------
  Future<void> _fetchConversations() async {
    setState(() => _isLoading = true);
    try {
      final res = await ApiClient.get(ApiConstants.conversations);
      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        setState(() => _conversations = data['conversations'] ?? []);
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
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
          'Messages',
          style: TextStyle(
            color: _inkDark,
            fontWeight: FontWeight.w800,
            fontSize: 20,
          ),
        ),
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: _burgundy),
            )
          : _conversations.isEmpty
              // --- Empty state ---------------------------------------------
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
                          Icons.chat_bubble_outline_rounded,
                          size: 40,
                          color: _burgundy,
                        ),
                      ),
                      const SizedBox(height: 16),
                      const Text(
                        'No conversations yet',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: _inkDark,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Messages from your doctor will appear here.',
                        style: TextStyle(
                          fontSize: 13.5,
                          color: Colors.grey.shade600,
                        ),
                      ),
                    ],
                  ),
                )
              // --- Conversations list --------------------------------------
              : RefreshIndicator(
                  color: _burgundy,
                  onRefresh: _fetchConversations,
                  child: ListView.builder(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 20, vertical: 12),
                    itemCount: _conversations.length,
                    itemBuilder: (_, i) {
                      final conv = _conversations[i];
                      final msgs = conv['messages'] as List<dynamic>? ?? [];
                      final lastMsg = msgs.isNotEmpty
                          ? msgs.first['content']
                          : 'No messages';

                      return Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: const Color(0xFFEAEAEA)),
                        ),
                        child: ListTile(
                          contentPadding: const EdgeInsets.symmetric(
                            horizontal: 14,
                            vertical: 8,
                          ),
                          leading: const CircleAvatar(
                            radius: 24,
                            backgroundColor: _softPink,
                            child: Icon(
                              Icons.medical_services_outlined,
                              color: _burgundy,
                            ),
                          ),
                          title: Text(
                            'Doctor (${conv['doctorUserId']})',
                            style: const TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w700,
                              color: _inkDark,
                            ),
                          ),
                          subtitle: Padding(
                            padding: const EdgeInsets.only(top: 2),
                            child: Text(
                              lastMsg,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 13,
                                color: Colors.grey.shade600,
                              ),
                            ),
                          ),
                          trailing: const Icon(
                            Icons.chevron_right_rounded,
                            color: _burgundy,
                          ),
                          onTap: () => Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => ChatScreen(
                                conversationId: conv['id'],
                                recipientUserId: conv['doctorUserId'],
                                title: 'Doctor Chat',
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
  // --------------------------------------------------------------------------
  // Local state
  // --------------------------------------------------------------------------
  final _msgController = TextEditingController();
  List<dynamic> _messages = [];
  bool _isLoading = true;
  late String _conversationId;

  // --------------------------------------------------------------------------
  // Brand color palette (matched to the Hello Baby design)
  // --------------------------------------------------------------------------
  static const Color _burgundy = Color(0xFF49222C);
  static const Color _fieldFill = Color(0xFFE4E4E4);
  static const Color _inkDark = Color(0xFF1A1A1A);

  @override
  void initState() {
    super.initState();
    _conversationId = widget.conversationId;
    _fetchMessages();
  }

  // --------------------------------------------------------------------------
  // Fetches messages for the current conversation.
  // --------------------------------------------------------------------------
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
      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        setState(() => _messages = data['messages'] ?? []);
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  // --------------------------------------------------------------------------
  // Sends a new message and refreshes the conversation on success.
  // --------------------------------------------------------------------------
  Future<void> _sendMessage() async {
    final text = _msgController.text.trim();
    if (text.isEmpty) return;
    _msgController.clear();

    final res = await ApiClient.post(ApiConstants.messages, {
      'recipientUserId': widget.recipientUserId,
      'content': text,
    });
    if (res.statusCode == 201) {
      final data = jsonDecode(res.body);
      if (data['conversationId'] != null) {
        _conversationId = data['conversationId'] as String;
      }
      _fetchMessages();
    }
  }

  @override
  void dispose() {
    _msgController.dispose();
    super.dispose();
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
        title: Text(
          widget.title,
          style: const TextStyle(
            color: _inkDark,
            fontWeight: FontWeight.w800,
            fontSize: 19,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh, color: _burgundy),
            onPressed: _fetchMessages,
          ),
        ],
      ),
      body: Column(
        children: [
          // --- Messages list -----------------------------------------------
          Expanded(
            child: _isLoading
                ? const Center(
                    child: CircularProgressIndicator(color: _burgundy),
                  )
                : _messages.isEmpty
                    ? Center(
                        child: Text(
                          'No messages yet. Say hello!',
                          style: TextStyle(
                            fontSize: 14,
                            color: Colors.grey.shade600,
                          ),
                        ),
                      )
                    : ListView.builder(
                        padding: const EdgeInsets.all(16),
                        itemCount: _messages.length,
                        itemBuilder: (_, i) {
                          final m = _messages[i];
                          final isMe =
                              m['senderUserId'] != widget.recipientUserId;
                          return Align(
                            alignment: isMe
                                ? Alignment.centerRight
                                : Alignment.centerLeft,
                            child: Container(
                              margin: const EdgeInsets.symmetric(vertical: 4),
                              padding: const EdgeInsets.symmetric(
                                vertical: 11,
                                horizontal: 14,
                              ),
                              constraints: BoxConstraints(
                                maxWidth:
                                    MediaQuery.of(context).size.width * 0.75,
                              ),
                              decoration: BoxDecoration(
                                color: isMe
                                    ? _burgundy
                                    : const Color(0xFFF2F2F2),
                                borderRadius: BorderRadius.only(
                                  topLeft: const Radius.circular(14),
                                  topRight: const Radius.circular(14),
                                  bottomLeft: Radius.circular(isMe ? 14 : 4),
                                  bottomRight:
                                      Radius.circular(isMe ? 4 : 14),
                                ),
                              ),
                              child: Text(
                                m['content'] ?? '',
                                style: TextStyle(
                                  fontSize: 14.5,
                                  color: isMe ? Colors.white : _inkDark,
                                ),
                              ),
                            ),
                          );
                        },
                      ),
          ),

          // --- Message composer --------------------------------------------
          Container(
            padding: EdgeInsets.fromLTRB(
              16,
              10,
              16,
              10 + MediaQuery.of(context).viewInsets.bottom,
            ),
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(
                top: BorderSide(color: Color(0xFFEEEEEE)),
              ),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Container(
                    decoration: BoxDecoration(
                      color: _fieldFill,
                      borderRadius: BorderRadius.circular(24),
                    ),
                    child: TextField(
                      controller: _msgController,
                      minLines: 1,
                      maxLines: 4,
                      style: const TextStyle(fontSize: 14.5, color: _inkDark),
                      decoration: const InputDecoration(
                        hintText: 'Type a message...',
                        hintStyle: TextStyle(
                          fontSize: 14,
                          color: Color(0xFF5A5A5A),
                          fontWeight: FontWeight.w500,
                        ),
                        border: InputBorder.none,
                        contentPadding: EdgeInsets.symmetric(
                          horizontal: 18,
                          vertical: 13,
                        ),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  width: 46,
                  height: 46,
                  decoration: const BoxDecoration(
                    color: _burgundy,
                    shape: BoxShape.circle,
                  ),
                  child: IconButton(
                    icon: const Icon(
                      Icons.send_rounded,
                      color: Colors.white,
                      size: 20,
                    ),
                    onPressed: _sendMessage,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}