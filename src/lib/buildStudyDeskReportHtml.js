function escapeHtml(value) {
  if (value == null || value === '') return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatText(value, fallback = '—') {
  const text = value == null || value === '' ? fallback : String(value);
  return escapeHtml(text);
}

function formatLabel(value) {
  if (value == null || value === '') return '—';
  const normalized = String(value)
    .replace(/[_-]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
  if (!normalized) return '—';
  const titled = normalized
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
  return escapeHtml(titled);
}

function formatDateTime(value) {
  if (!value) return '—';
  try {
    return escapeHtml(new Date(value).toLocaleString('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }));
  } catch {
    return escapeHtml(String(value));
  }
}

function fieldRow(label, value) {
  return `
    <tr>
      <th>${escapeHtml(label)}</th>
      <td>${value}</td>
    </tr>
  `;
}

function multilineField(label, value) {
  const text = value == null || value === '' ? '—' : String(value);
  return fieldRow(label, `<div class="multiline">${escapeHtml(text)}</div>`);
}

function renderStudent(student) {
  const name = student.display_name
    || [student.first_name, student.last_name].filter(Boolean).join(' ')
    || 'Unnamed student';

  return `
    <article class="card">
      <h3>${formatText(name)}</h3>
      <table class="fields">
        ${fieldRow('Subject', formatText(student.subject))}
        ${fieldRow('Year group', formatText(student.year_group))}
        ${fieldRow('Status', formatLabel(student.status))}
        ${fieldRow('Parent name', formatText(student.parent_name))}
        ${fieldRow('Parent email', formatText(student.parent_email))}
        ${multilineField('Notes', student.notes)}
        ${fieldRow('Created', formatDateTime(student.created_at))}
        ${fieldRow('Updated', formatDateTime(student.updated_at))}
      </table>
    </article>
  `;
}

function renderSession(session) {
  const privateNote = session.private_note
    ? `
      <div class="private-note">
        <p class="private-label">Private tutor note — not intended for parent sharing</p>
        <div class="multiline">${escapeHtml(session.private_note)}</div>
      </div>
    `
    : '';

  return `
    <article class="card">
      <h3>${formatText(session.student_name, 'Unknown student')} · ${formatDateTime(session.session_date)}</h3>
      <table class="fields">
        ${fieldRow('Subject', formatText(session.subject))}
        ${fieldRow('Attendance', formatLabel(session.attendance_status))}
        ${fieldRow('Confidence', formatLabel(session.confidence))}
        ${fieldRow('Status', formatLabel(session.status))}
        ${multilineField('Lesson notes', session.lesson_notes)}
        ${multilineField('Homework set', session.homework_set)}
        ${multilineField('Progress note', session.progress_note)}
        ${multilineField('Next steps', session.next_steps)}
      </table>
      ${privateNote}
    </article>
  `;
}

function countStudentsByStatus(students) {
  const active = students.filter((s) => s.status === 'active').length;
  const archived = students.filter((s) => s.status === 'archived').length;
  const paused = students.filter((s) => s.status === 'paused').length;
  return { active, archived, paused, total: students.length };
}

function renderStudentGroup(title, groupStudents) {
  if (groupStudents.length === 0) return '';
  return `
    <h3 class="group-title">${escapeHtml(title)} (${groupStudents.length})</h3>
    ${groupStudents.map(renderStudent).join('')}
  `;
}

function renderStudentsSection(students) {
  if (students.length === 0) {
    return '<p class="empty">No students exported.</p>';
  }

  const { active, archived, paused, total } = countStudentsByStatus(students);
  const countParts = [`Active: ${active}`, `Archived: ${archived}`];
  if (paused > 0) countParts.push(`Paused: ${paused}`);

  const activeStudents = students.filter((s) => s.status === 'active');
  const pausedStudents = students.filter((s) => s.status === 'paused');
  const archivedStudents = students.filter((s) => s.status === 'archived');
  const otherStudents = students.filter(
    (s) => !['active', 'paused', 'archived'].includes(s.status)
  );

  return `
    <p class="count-summary"><strong>Students — ${total} total</strong><br />${escapeHtml(countParts.join(' · '))}</p>
    ${renderStudentGroup('Active students', activeStudents)}
    ${renderStudentGroup('Paused students', pausedStudents)}
    ${renderStudentGroup('Archived students', archivedStudents)}
    ${renderStudentGroup('Other students', otherStudents)}
  `;
}

/**
 * Build a printable HTML report from StudyDesk export data.
 */
export function buildStudyDeskReportHtml({ payload, tutorEmail }) {
  const students = payload.students ?? [];
  const sessions = payload.sessions ?? [];
  const exportedAt = payload.exported_at
    ? formatDateTime(payload.exported_at)
    : formatDateTime(new Date().toISOString());

  const studentsHtml = renderStudentsSection(students);

  const sessionsHtml = sessions.length > 0
    ? sessions.map(renderSession).join('')
    : '<p class="empty">No sessions exported.</p>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>StudyDesk Report</title>
  <style>
    :root {
      color-scheme: light;
      --ink: #1a1a1a;
      --muted: #5c5c5c;
      --border: #d9d4cb;
      --paper: #fffdf9;
      --accent: #3d5a45;
      --warn-bg: #faf6ed;
      --warn-border: #e8dcc8;
      --private-bg: #f8f4ef;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 2rem 1.5rem 3rem;
      font-family: Georgia, "Times New Roman", serif;
      color: var(--ink);
      background: var(--paper);
      line-height: 1.5;
    }
    .wrap { max-width: 760px; margin: 0 auto; }
    header {
      border-bottom: 2px solid var(--accent);
      padding-bottom: 1rem;
      margin-bottom: 1.25rem;
    }
    h1 {
      margin: 0 0 0.35rem;
      font-size: 1.85rem;
      letter-spacing: 0.02em;
      color: var(--accent);
    }
    .meta { margin: 0.2rem 0; font-size: 0.95rem; color: var(--muted); }
    .notice, .privacy {
      background: var(--warn-bg);
      border: 1px solid var(--warn-border);
      border-radius: 8px;
      padding: 0.85rem 1rem;
      margin: 1rem 0 1.5rem;
      font-size: 0.92rem;
    }
    h2 {
      font-size: 1.15rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent);
      margin: 2rem 0 0.75rem;
      padding-bottom: 0.35rem;
      border-bottom: 1px solid var(--border);
    }
    h3.group-title {
      font-size: 0.95rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
      margin: 1.25rem 0 0.65rem;
      padding: 0;
      border: none;
    }
    .count-summary {
      margin: 0 0 0.75rem;
      font-size: 0.95rem;
      color: var(--ink);
    }
    .card {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 1rem 1.1rem;
      margin-bottom: 1rem;
      background: #fff;
      page-break-inside: avoid;
    }
    .card h3 {
      margin: 0 0 0.75rem;
      font-size: 1.05rem;
    }
    table.fields {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.92rem;
    }
    table.fields th {
      text-align: left;
      vertical-align: top;
      width: 34%;
      padding: 0.35rem 0.75rem 0.35rem 0;
      color: var(--muted);
      font-weight: normal;
    }
    table.fields td {
      padding: 0.35rem 0;
      vertical-align: top;
    }
    .multiline { white-space: pre-wrap; }
    .private-note {
      margin-top: 0.85rem;
      padding: 0.75rem 0.85rem;
      border-radius: 8px;
      background: var(--private-bg);
      border: 1px dashed var(--border);
    }
    .private-label {
      margin: 0 0 0.4rem;
      font-size: 0.78rem;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #7a5c3e;
    }
    .empty {
      color: var(--muted);
      font-style: italic;
      margin: 0.5rem 0 0;
    }
    footer {
      margin-top: 2.5rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
      font-size: 0.85rem;
      color: var(--muted);
    }
    @media print {
      body { padding: 0.5in; }
      .card { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>StudyDesk</h1>
      <p class="meta"><strong>Tutor account:</strong> ${formatText(tutorEmail)}</p>
      <p class="meta"><strong>Exported:</strong> ${exportedAt}</p>
      <p class="meta">This report includes all student records visible to the signed-in tutor account, including archived students.</p>
    </header>

    <div class="privacy">
      This is a tutor-owned export. Review before sharing. Private tutor notes may be included where present.
    </div>

    <h2>Students</h2>
    ${studentsHtml}

    <h2>Sessions (${sessions.length})</h2>
    ${sessionsHtml}

    <footer>
      Generated by StudyDesk · ${exportedAt}
    </footer>
  </div>
</body>
</html>`;
}
