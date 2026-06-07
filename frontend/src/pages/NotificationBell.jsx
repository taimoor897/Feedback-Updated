import { useEffect, useState } from "react";
import API from "../api";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    try {
      const res = await API.get("/notifications");
      setNotifications(res.data);
      console.log("Fetched notifications:", res.data); // debug
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  // Initial fetch + auto-refresh every 10s
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  // Mark notification as read
  const markAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications(
        notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error("Failed to mark notification as read", err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="notification-bell" style={{ position: "relative" }}>
      <button
        onClick={async () => {
          setOpen(!open);
          if (!open) await fetchNotifications(); // fetch fresh notifications when dropdown opens
        }}
      >
        🔔 {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
      </button>

      {open && (
        <div
          className="notification-dropdown"
          style={{
            position: "absolute",
            right: 0,
            top: "100%",
            width: "250px",
            background: "white",
            border: "1px solid #ccc",
            borderRadius: "8px",
            maxHeight: "300px",
            overflowY: "auto",
            zIndex: 100,
            padding: "10px",
          }}
        >
          {notifications.length === 0 && <p>No notifications</p>}
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`note ${n.type} ${n.isRead ? "read" : "unread"}`}
              style={{
                padding: "5px",
                marginBottom: "5px",
                cursor: "pointer",
                background: n.isRead ? "#d51313ff" : "#da0505ff",
              }}
              onClick={() => markAsRead(n._id)}
            >
              <strong>{n.title}</strong>
              <p>{n.message}</p>
              <small>{new Date(n.createdAt).toLocaleString()}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
