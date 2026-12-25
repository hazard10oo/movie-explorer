import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="empty-state">
      <h1>404</h1>
      <p>This page doesn't exist.</p>
      <Link to="/" className="btn primary">
        Back home
      </Link>
    </div>
  );
}

export default NotFound;
