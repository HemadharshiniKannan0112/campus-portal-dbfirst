export default function RoleBadge({ role }) {
  const isTeacher = role === 'Teacher';
  return (
    <span id="user-role" className={`role-badge ${isTeacher ? 'role-teacher' : 'role-student'}`}>
      {isTeacher ? 'Teacher · Full access' : 'Student · Read only'}
    </span>
  );
}
