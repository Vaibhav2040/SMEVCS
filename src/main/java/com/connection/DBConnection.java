package com.connection;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public final class DBConnection {
    private DBConnection() {}

    private static String required(String key) throws SQLException {
        String value = System.getenv(key);
        if (value == null || value.isBlank()) {
            throw new SQLException("Missing required environment variable " + key);
        }
        return value;
    }

    public static Connection getConnection() throws SQLException {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new SQLException("MySQL JDBC driver unavailable", e);
        }
        return DriverManager.getConnection(required("SMEVCS_DB_URL"),
                required("SMEVCS_DB_USER"), required("SMEVCS_DB_PASSWORD"));
    }
}
