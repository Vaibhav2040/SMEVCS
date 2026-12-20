<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ page import="java.util.List" %>
<%@ page import="com.bean.Slot" %>
<%@ page import="com.dao.AdminDao" %>
<%
    String name = (String) session.getAttribute("name");
    String admin = (String) session.getAttribute("admin");
    if (name == null && admin == null) {
        response.sendRedirect("UserLogin.jsp");
        return;
    }
    AdminDao dao = new AdminDao();
    List<Slot> slots = dao.getAllSlots();
    boolean isAdmin = admin != null;
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>VoltPilot - View Slots</title>
    <link rel="stylesheet" href="shell.css">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="ViewSlots">
    <div class="navbar">
        <h1>VoltPilot</h1>
        <div>
            <% if (isAdmin) { %>
                <a href="AdminHome.jsp">Dashboard</a>
            <% } else { %>
                <a href="UserHome.jsp">Home</a>
            <% } %>
            <a href="LogoutController">Logout</a>
        </div>
    </div>
    <div class="content">
        <a href="<%= isAdmin ? "AdminHome.jsp" : "UserHome.jsp" %>" class="back-btn">← Back</a>
        <div class="page-header">
            <h2>📍 All Charging Slots</h2>
            <p><%= slots != null ? slots.size() : 0 %> stations available</p>
        </div>
        <% if (slots != null && slots.size() > 0) { %>
        <div class="slots-grid">
            <% for (Slot slot : slots) { %>
            <div class="slot-card">
                <div class="slot-icon">⚡</div>
                <h3><%= slot.getSlotname() %></h3>
                <p>📍 <%= slot.getSlotaddress() %></p>
                <div class="tags">
                    <span class="tag"><%= slot.getCity() %></span>
                    <span class="tag"><%= slot.getState() %></span>
                    <span class="tag"><%= slot.getSlotarea() %></span>
                </div>
                <% if (!isAdmin) { %>
                <a href="Pay.jsp?slotname=<%= slot.getSlotname() %>" class="book-btn">⚡ Book This Slot</a>
                <% } %>
            </div>
            <% } %>
        </div>
        <% } else { %>
        <div class="no-data">
            <h3>No slots available yet</h3>
            <p>Check back later for available charging stations</p>
        </div>
        <% } %>
    </div>
</body>
</html>