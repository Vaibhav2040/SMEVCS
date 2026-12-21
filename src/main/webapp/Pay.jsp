<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%
    String name = (String) session.getAttribute("name");
    if (name == null) {
        response.sendRedirect("UserLogin.jsp");
        return;
    }
    String slotname = request.getParameter("slotname");
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>VoltPilot - Payment</title>
    <link rel="stylesheet" href="shell.css">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="Pay">
    <div class="navbar">
        <h1>VoltPilot</h1>
        <div>
            <a href="UserHome.jsp">Home</a>
            <a href="LogoutController">Logout</a>
        </div>
    </div>
    <div class="content">
        <a href="Search.jsp" class="back-btn">← Back to Search</a>
        <div class="card">
            <h2>💳 Book & Pay</h2>
            <p class="subtitle">Complete your charging slot booking</p>
            <div class="slot-info">
                <span>Selected Slot</span>
                <p>⚡ <%= slotname != null ? slotname : "Not selected" %></p>
            </div>
            <form action="PayController" method="post">
                <input type="hidden" name="slotname" value="<%= slotname %>"/>
                <div class="form-group">
                    <label>Select Duration</label>
                    <select name="duration">
                        <option value="1 Hour">1 Hour</option>
                        <option value="2 Hours">2 Hours</option>
                        <option value="3 Hours">3 Hours</option>
                        <option value="4 Hours">4 Hours</option>
                        <option value="Full Day">Full Day</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Amount (₹)</label>
                    <input type="text" name="amount" placeholder="Enter amount" required/>
                </div>
                <div class="form-group">
                    <label>Payment Method</label>
                    <select name="payment_method">
                        <option value="UPI">UPI</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="Debit Card">Debit Card</option>
                        <option value="Net Banking">Net Banking</option>
                    </select>
                </div>
                <button type="submit" class="btn">✅ Confirm Payment</button>
            </form>
        </div>
    </div>
</body>
</html>