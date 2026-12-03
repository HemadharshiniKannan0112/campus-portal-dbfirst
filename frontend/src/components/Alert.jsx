export default function Alert({ type = 'error', children, id }) {
  if (!children) return null;
  return (
    <div id={id} className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
