<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%
    String name = (String) session.getAttribute("name");
    if (name == null) {
        response.sendRedirect("UserLogin.jsp");
        return;
    }
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>VoltPilot - Chatbot</title>
    <link rel="stylesheet" href="shell.css">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="Chatbot">
    <div class="navbar">
        <h1>VoltPilot</h1>
        <div>
            <a href="UserHome.jsp">Home</a>
            <a href="LogoutController">Logout</a>
        </div>
    </div>
    <div class="chat-container">
        <a href="UserHome.jsp" class="back-btn">← Back to Home</a>
        <div class="chat-box">
            <div class="chat-header">
                <div class="bot-avatar">🤖</div>
                <div>
                    <h3>VoltPilot Assistant</h3>
                    <p>🟢 Online - Here to help!</p>
                </div>
            </div>
            <div class="chat-messages" id="chatMessages">
                <div class="message bot">
                    <div class="message-icon">🤖</div>
                    <div class="message-bubble">
                        Hello <%= name %>! 👋 Welcome to VoltPilot. I'm here to help you with EV charging queries. What would you like to know?
                    </div>
                </div>
            </div>
            <div class="quick-replies">
                <button class="quick-reply" onclick="sendQuick('How do I book a slot?')">How do I book a slot?</button>
                <button class="quick-reply" onclick="sendQuick('What are the charges?')">What are the charges?</button>
                <button class="quick-reply" onclick="sendQuick('How long does charging take?')">Charging time?</button>
                <button class="quick-reply" onclick="sendQuick('How do I view my bookings?')">View my bookings</button>
            </div>
            <div class="chat-input">
                <input type="text" id="userInput" placeholder="Type your message..." 
                    onkeypress="if(event.key==='Enter') sendMessage()"/>
                <button onclick="sendMessage()">➤</button>
            </div>
        </div>
    </div>
    <script>
        const responses = {
            'how do i book a slot': 'To book a slot: Go to Home → Search Slots → Enter your city → Click "Book & Pay" on your preferred slot! ⚡',
            'what are the charges': 'Charging rates vary by duration: 1 Hour = ₹50, 2 Hours = ₹90, 3 Hours = ₹130, Full Day = ₹400. Payment via UPI, Card or Net Banking. 💳',
            'how long does charging take': 'Charging time depends on your EV battery. Typically: Fast charging takes 1-2 hours, Standard charging takes 4-8 hours. ⚡',
            'how do i view my bookings': 'You can view your bookings by going to Home → Booking History. All your past bookings will be listed there! 📋',
            'default': "I'm not sure about that. Please contact our support or try asking about bookings, charges, or charging time! 😊"
        };

        function sendMessage() {
            const input = document.getElementById('userInput');
            const msg = input.value.trim();
            if (!msg) return;
            addMessage(msg, 'user');
            input.value = '';
            setTimeout(() => {
                const key = Object.keys(responses).find(k => msg.toLowerCase().includes(k));
                addMessage(key ? responses[key] : responses['default'], 'bot');
            }, 600);
        }

        function sendQuick(msg) {
            addMessage(msg, 'user');
            setTimeout(() => {
                const key = Object.keys(responses).find(k => msg.toLowerCase().includes(k));
                addMessage(key ? responses[key] : responses['default'], 'bot');
            }, 600);
        }

        function addMessage(text, sender) {
            const messages = document.getElementById('chatMessages');
            const div = document.createElement('div');
            div.className = 'message ' + sender;
            const icon = document.createElement('div');
            icon.className = 'message-icon';
            icon.textContent = sender === 'bot' ? '🤖' : '👤';
            const bubble = document.createElement('div');
            bubble.className = 'message-bubble';
            bubble.textContent = text;
            div.append(icon, bubble);
            messages.appendChild(div);
            messages.scrollTop = messages.scrollHeight;
        }
    </script>
</body>
</html>