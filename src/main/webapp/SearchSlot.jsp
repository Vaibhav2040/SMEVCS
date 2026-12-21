<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ page import="java.util.List" %>
<%@ page import="com.bean.Slot" %>
<%
    String name = (String) session.getAttribute("name");
    if (name == null) {
        response.sendRedirect("UserLogin.jsp");
        return;
    }
    List<Slot> slots = (List<Slot>) request.getAttribute("slots");
    String city = (String) request.getAttribute("city");
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>VoltPilot - Search Results</title>
    <link rel="stylesheet" href="shell.css">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="SearchSlot">
    <div class="navbar">
        <h1>VoltPilot</h1>
        <div>
            <a href="UserHome.jsp">Home</a>
            <a href="LogoutController">Logout</a>
        </div>
    </div>
    <div class="content">
        <a href="Search.jsp" class="back-btn">← Back to Search</a>
        <div class="results-header">
            <h2>Search Results for "<%= city %>"</h2>
            <p><%= slots != null ? slots.size() : 0 %> charging slot(s) found</p>
        </div>
        <% if (slots != null && slots.size() > 0) { %>
            <% for (Slot slot : slots) { %>
            <div class="slot-card">
                <div class="slot-info">
                    <h3>⚡ <%= slot.getSlotname() %></h3>
                    <p>📍 <%= slot.getSlotaddress() %></p>
                    <p>
                        <span><%= slot.getCity() %></span>
                        <span><%= slot.getState() %></span>
                        <span><%= slot.getCountry() %></span>
                        <span><%= slot.getSlotarea() %></span>
                    </p>
                </div>
                <a href="Pay.jsp?slotname=<%= slot.getSlotname() %>" class="book-btn">Book & Pay</a>
            </div>
            <% } %>
        <% } else { %>
        <div class="no-results">
            <div class="icon">🔍</div>
            <h3>No slots found in <%= city %></h3>
            <p>Try searching for a different city</p>
            <br>
            <a href="Search.jsp" class="book-btn">Search Again</a>
        </div>
        <% } %>
    </div>
</body>
</html>