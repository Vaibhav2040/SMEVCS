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
    List<Pay> payments = dao.getPaymentHistory(email);
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>VoltPilot - Payment History</title>
    <link rel="stylesheet" href="shell.css">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="PaymentHistory">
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
            <h2>💳 Payment History</h2>
            <p>All your payment records</p>
        </div>
        <% if (payments != null && payments.size() > 0) { %>
        <table>
            <tr>
                <th>#</th>
                <th>Slot Name</th>
                <th>Vehicle No</th>
                <th>Amount</th>
                <th>Date</th>
            </tr>
            <% int i = 1; for (Pay pay : payments) { %>
            <tr>
                <td><%= i++ %></td>
                <td>⚡ <%= pay.getSlotname() %></td>
                <td><%= pay.getVehicle_no() %></td>
                <td class="amount">₹ <%= pay.getAmount() %></td>
                <td><%= pay.getPayment_date() %></td>
            </tr>
            <% } %>
        </table>
        <% } else { %>
        <div class="no-data">
            <div class="icon">💳</div>
            <h3>No payment records found</h3>
            <p>Your payment history will appear here after booking</p>
        </div>
        <% } %>
    </div>
</body>
</html>