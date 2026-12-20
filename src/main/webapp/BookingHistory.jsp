<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ page import="java.util.List" %>
<%@ page import="com.bean.Pay" %>
<%@ page import="com.dao.UserDao" %>
<%
    String name = (String) session.getAttribute("name");
    String email = (String) session.getAttribute("email");
    if (name == null) {
        response.sendRedirect("UserLogin.jsp");
        return;
    }
    UserDao dao = new UserDao();
    List<Pay> bookings = dao.getPaymentHistory(email);
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>VoltPilot - Booking History</title>
    <link rel="stylesheet" href="shell.css">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="BookingHistory">
    <div class="navbar">
        <h1>VoltPilot</h1>
        <div>
            <a href="UserHome.jsp">Home</a>
            <a href="LogoutController">Logout</a>
        </div>
    </div>
    <div class="content">
        <a href="UserHome.jsp" class="back-btn">← Back to Home</a>
        <div class="page-header">
            <h2>📋 Booking History</h2>
            <p>All your charging slot bookings</p>
        </div>
        <% if (bookings != null && bookings.size() > 0) { %>
        <table>
            <tr>
                <th>#</th>
                <th>Slot Name</th>
                <th>Vehicle No</th>
                <th>Amount Paid</th>
                <th>Date</th>
                <th>Status</th>
            </tr>
            <% int i = 1; for (Pay booking : bookings) { %>
            <tr>
                <td><%= i++ %></td>
                <td>⚡ <%= booking.getSlotname() %></td>
                <td><%= booking.getVehicle_no() %></td>
                <td>₹ <%= booking.getAmount() %></td>
                <td><%= booking.getPayment_date() %></td>
                <td><span class="status">✅ Confirmed</span></td>
            </tr>
            <% } %>
        </table>
        <% } else { %>
        <div class="no-data">
            <div class="icon">📋</div>
            <h3>No bookings found</h3>
            <p>Your booking history will appear here after your first booking</p>
            <a href="Search.jsp" class="search-btn">🔍 Find Charging Slots</a>
        </div>
        <% } %>
    </div>
</body>
</html>