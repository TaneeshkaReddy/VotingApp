import React from "react";
// import { useNotification } from "./NotificationContext";
import {NotificationContext} from './NotificationContext';
import { useContext } from "react";

const Notifications = () => {
  const {notifications} = useContext(NotificationContext);

  return (
    <div className="notification-dropdown">
      <h4>Notifications</h4>
      <ul>
        { notifications.length > 0  && notifications.map((note, index) => (
          <li key={index}>
            🗳️ {note}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Notifications;
