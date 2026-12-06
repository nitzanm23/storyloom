/**
 * Storyloom: 3D error.
 *
 * Shown when the 3D view cannot start or the browser takes it away. The story is saved, so a reload
 * is always safe.
 */

export function WorldError({ message }: { message: string }) {
  return (
    <div className="glass-card world-error" role="alert">
      <h2>The world needs a little help.</h2>
      <p>{message}</p>
      <button
        type="button"
        className="solid-button"
        onClick={() => location.reload()}
      >
        Reload
      </button>
    </div>
  );
}
