
const OnlineUsers = ({ users, currentUsername }) => {
  return (
    <div className="online-users">
      <div className="online-users-header">
        <h3>Online Members</h3>
        <span className="online-count">{users.length}</span>
      </div>

      {users.length === 0 ? (
        <p className="empty-users">No users online</p>
      ) : (
        <ul className="online-users-list">
          {users.map((user) => (
            <li key={user} className="online-user">
              <span className="online-indicator"></span>

              <span className="online-username">
                {user}
                {user === currentUsername && " (You)"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default OnlineUsers;
