<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ page import="java.util.List" %>
<%@ page import="com.bean.Slot" %>
<%@ page import="com.dao.AdminDao" %>
<%
    String admin = (String) session.getAttribute("admin");
    if (admin == null) {
        response.sendRedirect("AdminLogin.jsp");
        return;
    }
    AdminDao dao = new AdminDao();
    List<Slot> slots = dao.getAllSlots();
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>VoltPilot - Manage Slots</title>
    <link rel="stylesheet" href="shell.css">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="ManageSlots">
    <div class="navbar">
        <h1>🔐 VoltPilot Admin</h1>
        <div>
            <a href="AdminHome.jsp">Dashboard</a>
            <a href="LogoutController">Logout</a>
        </div>
    </div>
    <div class="content">
        <a href="AdminHome.jsp" class="back-btn">← Back to Dashboard</a>
        <div class="top-section">
            <div class="add-form">
                <h3>➕ Add New Slot</h3>
                <form action="ManageSlotsController" method="post">
                    <input type="hidden" name="action" value="add"/>
                    <div class="form-group">
                        <label>Slot Name</label>
                        <input type="text" name="slotname" placeholder="e.g. EV Station A1" required/>
                    </div>
                    <div class="form-group">
                        <label>Address</label>
                        <input type="text" name="slotaddress" placeholder="Full address" required/>
                    </div>
                    <div class="form-group">
                        <label>Area</label>
                        <input type="text" name="slotarea" placeholder="Area/District" required/>
                    </div>
                    <div class="form-group">
                        <label>City</label>
                        <input type="text" name="city" placeholder="City" required/>
                    </div>
                    <div class="form-group">
                        <label>State</label>
                        <input type="text" name="state" placeholder="State" required/>
                    </div>
                    <div class="form-group">
                        <label>Country</label>
                        <input type="text" name="country" placeholder="Country" required/>
                    </div>
                    <button type="submit" class="btn-add">➕ Add Slot</button>
                </form>
            </div>
            <div class="slots-list">
                <h3>📍 All Slots (<%= slots != null ? slots.size() : 0 %>)</h3>
                <% if (slots != null && slots.size() > 0) { %>
                    <% for (Slot slot : slots) { %>
                    <div class="slot-item">
                        <div>
                            <div class="slot-name">⚡ <%= slot.getSlotname() %></div>
                            <div class="slot-city">📍 <%= slot.getCity() %>, <%= slot.getState() %></div>
                        </div>
                        <form action="ManageSlotsController" method="post" style="display:inline;">
                            <input type="hidden" name="action" value="delete"/>
                            <input type="hidden" name="id" value="<%= slot.getId() %>"/>
                            <button type="submit" class="btn-delete"
                                onclick="return confirm('Delete this slot?')">🗑️ Delete</button>
                        </form>
                    </div>
                    <% } %>
                <% } else { %>
                <div class="no-slots">No slots added yet</div>
                <% } %>
            </div>
        </div>
    </div>
</body>
</html>