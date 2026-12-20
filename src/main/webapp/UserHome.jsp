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
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SMEVCS - Home</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', sans-serif;
            min-height: 100vh;
            background: #0a0a0a;
            color: white;
        }
        .navbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 18px 40px;
            background: rgba(255,255,255,0.03);
            backdrop-filter: blur(20px);
            border-bottom: 1px solid rgba(255,255,255,0.08);
            position: sticky;
            top: 0;
            z-index: 100;
        }
        .nav-logo {
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 18px;
            font-weight: 700;
            letter-spacing: 1px;
        }
        .nav-logo span {
            background: linear-gradient(135deg, #4f6ef7, #a44ff7);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .nav-links { display: flex; align-items: center; gap: 8px; }
        .nav-links a {
            color: rgba(255,255,255,0.5);
            text-decoration: none;
            font-size: 13px;
            padding: 8px 14px;
            border-radius: 8px;
            transition: all 0.3s;
        }
        .nav-links a:hover { color: white; background: rgba(255,255,255,0.08); }
        .nav-links .logout {
            background: rgba(239,68,68,0.15);
            color: #ef4444;
            border: 1px solid rgba(239,68,68,0.2);
        }
        .nav-links .logout:hover { background: rgba(239,68,68,0.25); color: #ef4444; }
        .hero {
            padding: 60px 40px 40px;
            position: relative;
            overflow: hidden;
        }
        .hero::before {
            content: '';
            position: absolute;
            top: -100px;
            right: -100px;
            width: 500px;
            height: 500px;
            background: radial-gradient(circle, rgba(79,110,247,0.15) 0%, transparent 70%);
            pointer-events: none;
        }
        .hero-badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: rgba(79,110,247,0.15);
            border: 1px solid rgba(79,110,247,0.3);
            color: #4f6ef7;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 500;
            margin-bottom: 20px;
        }
        .hero h1 {
            font-size: 42px;
            font-weight: 700;
            line-height: 1.2;
            margin-bottom: 12px;
        }
        .hero h1 span {
            background: linear-gradient(135deg, #4f6ef7, #a44ff7);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .hero p { color: rgba(255,255,255,0.5); font-size: 16px; }
        .stats {
            display: flex;
            gap: 30px;
            padding: 20px 40px;
            margin-bottom: 10px;
        }
        .stat {
            background: rgba(255,255,255,0.04);
            border: 1px solid rgba(255,255,255,0.08);
            border-radius: 16px;
            padding: 20px 25px;
            flex: 1;
            text-align: center;
        }
        .stat .number {
            font-size: 28px;
            font-weight: 700;
            background: linear-gradient(135deg, #4f6ef7, #a44ff7);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .stat .label { color: rgba(255,255,255,0.4); font-size: 12px; margin-top: 4px; }
        .cards-section { padding: 10px 40px 60px; }
        .cards-section h2 {
            color: rgba(255,255,255,0.6);
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            margin-bottom: 20px;
        }
        .cards {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 16px;
        }
        .card {
            background: rgba(255,255,255,0.04);
            border: 1px solid rgba(255,255,255,0.08);
            border-radius: 20px;
            padding: 28px;
            text-decoration: none;
            color: white;
            transition: all 0.3s;
            position: relative;
            overflow: hidden;
        }
        .card::before {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(135deg, rgba(79,110,247,0.05), transparent);
            opacity: 0;
            transition: opacity 0.3s;
        }
        .card:hover { border-color: rgba(79,110,247,0.4); transform: translateY(-3px); }
        .card:hover::before { opacity: 1; }
        .card-icon {
            width: 48px;
            height: 48px;
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            margin-bottom: 16px;
        }
        .card h3 { font-size: 15px; font-weight: 600; margin-bottom: 6px; }
        .card p { color: rgba(255,255,255,0.4); font-size: 12px; line-height: 1.5; }
        .card .arrow {
            position: absolute;
            top: 28px;
            right: 28px;
            color: rgba(255,255,255,0.2);
            font-size: 18px;
            transition: all 0.3s;
        }
        .card:hover .arrow { color: #4f6ef7; transform: translateX(3px); }
        .c1 .card-icon { background: rgba(79,110,247,0.15); }
        .c2 .card-icon { background: rgba(16,185,129,0.15); }
        .c3 .card-icon { background: rgba(245,158,11,0.15); }
        .c4 .card-icon { background: rgba(239,68,68,0.15); }
        .c5 .card-icon { background: rgba(168,85,247,0.15); }
        .c6 .card-icon { background: rgba(14,165,233,0.15); }
    </style>
</head>
<body>
    <nav class="navbar">
        <div class="nav-logo">
            ⚡ <span>SMEVCS</span>
        </div>
        <div class="nav-links">
            <a href="BookingHistory.jsp">📋 Bookings</a>
            <a href="PaymentHistory.jsp">💳 Payments</a>
            <a href="ViewInformation.jsp">👤 Profile</a>
            <a href="LogoutController" class="logout">↩ Logout</a>
        </div>
    </nav>
    <div class="hero">
        <div class="hero-badge">⚡ EV Charging Network</div>
        <h1>Welcome back,<br/><span><%= name.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") %>!</span></h1>
        <p>Manage your EV charging experience from one place</p>
    </div>
    <div class="stats">
        <div class="stat">
            <div class="number">24/7</div>
            <div class="label">Always Available</div>
        </div>
        <div class="stat">
            <div class="number">100+</div>
            <div class="label">Charging Stations</div>
        </div>
        <div class="stat">
            <div class="number">Fast</div>
            <div class="label">Quick Charging</div>
        </div>
        <div class="stat">
            <div class="number">Safe</div>
            <div class="label">Secure Payments</div>
        </div>
    </div>
    <div class="cards-section">
        <h2>Quick Actions</h2>
        <div class="cards">
            <a href="voltpilot/index.html#stations" class="card c1">
                <div class="card-icon">⚡</div>
                <span class="arrow">→</span>
                <h3>VoltPilot</h3>
                <p>Explore US charging stations and simulate overnight charging</p>
            </a>
            <a href="Search.jsp" class="card c1">
                <div class="card-icon">🔍</div>
                <span class="arrow">→</span>
                <h3>Search Slots</h3>
                <p>Find available charging stations near your location</p>
            </a>
            <a href="ViewSlots.jsp" class="card c2">
                <div class="card-icon">📍</div>
                <span class="arrow">→</span>
                <h3>View All Slots</h3>
                <p>Browse all available charging stations on the network</p>
            </a>
            <a href="BookingHistory.jsp" class="card c3">
                <div class="card-icon">📋</div>
                <span class="arrow">→</span>
                <h3>Booking History</h3>
                <p>View and manage all your past slot bookings</p>
            </a>
            <a href="PaymentHistory.jsp" class="card c4">
                <div class="card-icon">💳</div>
                <span class="arrow">→</span>
                <h3>Payment History</h3>
                <p>Track all your charging payments and receipts</p>
            </a>
            <a href="Chatbot.jsp" class="card c5">
                <div class="card-icon">🤖</div>
                <span class="arrow">→</span>
                <h3>AI Assistant</h3>
                <p>Get instant help from our smart chatbot assistant</p>
            </a>
            <a href="ViewInformation.jsp" class="card c6">
                <div class="card-icon">👤</div>
                <span class="arrow">→</span>
                <h3>My Profile</h3>
                <p>View and manage your account and vehicle details</p>
            </a>
        </div>
    </div>
</body>
</html>
