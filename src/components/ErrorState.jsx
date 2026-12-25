function ErrorState({ message = "Couldn't load movies." }) {
  return (
    <div className="empty-state">
      <p>{message}</p>
      <button
        type="button"
        className="btn"
        onClick={() => window.location.reload()}
      >
        Retry
      </button>
    </div>
  );
}

export default ErrorState;
