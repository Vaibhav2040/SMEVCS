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
    <title>VoltPilot - Search Slots</title>
    <link rel="stylesheet" href="shell.css">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="Search">
    <div class="navbar">
        <h1>VoltPilot</h1>
        <div>
            <a href="UserHome.jsp">Home</a>
            <a href="LogoutController">Logout</a>
        </div>
    </div>
    <div class="search-section">
        <h2>🔍 Find Charging Slots</h2>
        <p>Search for available EV charging stations in your city</p>
        <form action="SearchSlotcontroller" method="post">
            <div class="search-box">
                <input type="text" name="city" placeholder="Enter city name..." required/>
                <button type="submit">Search</button>
            </div>
        </form>
    </div>
    <div class="content">
        <a href="UserHome.jsp" class="back-btn">← Back to Home</a>
    </div>
</body>
</html>