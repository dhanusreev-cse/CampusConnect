
import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './Chat.css';

function Chat() {
  const { claimId } = useParams();

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const getMessages = useCallback(async () => {
    const token = localStorage.getItem('access');

    if (!token) {
      setError('Please log in to access this conversation.');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(
        `/api/claims/${claimId}/messages/`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessages(Array.isArray(response.data) ? response.data : []);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Unable to load messages.'
      );
    } finally {
      setLoading(false);
    }
  }, [claimId]);

  useEffect(() => {
    getMessages();

    const interval = setInterval(getMessages, 3000);

    return () => clearInterval(interval);
  }, [getMessages]);

  const sendMessage = async (e) => {
    e.preventDefault();

    const content = message.trim();

    if (!content || sending) return;

    const token = localStorage.getItem('access');

    setSending(true);
    setError('');

    try {
      await axios.post(
        `/api/claims/${claimId}/messages/`,
        { content },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage('');
      await getMessages();
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Message could not be sent.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-container">

        <div className="chat-header">
          <div>
            <Link to="/my-claims" className="chat-back">
              ← Back
            </Link>

            <h2>Private Conversation</h2>
            <p>CampusConnect · Claim #{claimId}</p>
          </div>

          <button
            type="button"
            onClick={getMessages}
            className="refresh-chat"
          >
            Refresh
          </button>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <div className="chat-messages">
          {loading ? (
            <p className="chat-info">Loading messages...</p>
          ) : messages.length === 0 ? (
            <p className="chat-info">
              No messages yet. Start the conversation!
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`message-row ${
                  msg.is_mine ? 'sent' : 'received'
                }`}
              >
                <div className="message-item">

                  <div className="message-name">
                    {msg.is_mine ? 'You' : msg.sender_name}
                  </div>

                  <div className="message-bubble">
                    {msg.content}
                  </div>

                  <div className="message-time">
                    {new Date(msg.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>

                </div>
              </div>
            ))
          )}
        </div>

        <form
          className="chat-input-area"
          onSubmit={sendMessage}
        >
          <input
            type="text"
            placeholder="Write a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={sending}
          />

          <button
            type="submit"
            disabled={sending || !message.trim()}
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>

      </div>
    </div>
  );
}

export default Chat;
