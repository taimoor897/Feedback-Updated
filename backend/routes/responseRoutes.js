import Notification from "../models/Notification.js";

await Notification.create({
  userId: form.createdBy, // admin or faculty
  title: "New Feedback Submitted",
  message: `A student submitted feedback on "${form.title}"`,
  type: "info"
});
