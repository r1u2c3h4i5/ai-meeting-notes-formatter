/**
 * Format Service - Converts parsed meeting data into various output formats
 */

const generateMarkdown = (data, meetingDate) => {
  const date = meetingDate ? new Date(meetingDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }) : new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  let md = `# 📝 ${data.title || 'Meeting Notes'}\n`;
  md += `**Date:** ${date}\n\n`;

  // Attendees
  if (data.attendees && data.attendees.length > 0) {
    md += `## 👥 Attendees\n`;
    data.attendees.forEach(attendee => {
      md += `- ${attendee}\n`;
    });
    md += '\n';
  }

  // Summary
  if (data.summary) {
    md += `## 📋 Summary\n`;
    md += `${data.summary}\n\n`;
  }

  // Updates per person
  if (data.updates && data.updates.length > 0) {
    md += `## 🔄 Updates\n`;
    data.updates.forEach(update => {
      md += `### ${update.person}\n`;
      if (update.items && update.items.length > 0) {
        update.items.forEach(item => {
          const icon = getStatusIcon(item.status);
          md += `- ${icon} ${item.text}\n`;
        });
      }
      md += '\n';
    });
  }

  // Discussion Points
  if (data.discussionPoints && data.discussionPoints.length > 0) {
    md += `## 💬 Discussion Points\n`;
    data.discussionPoints.forEach(point => {
      md += `- ${point}\n`;
    });
    md += '\n';
  }

  // Decisions
  if (data.decisions && data.decisions.length > 0) {
    md += `## ✅ Decisions\n`;
    data.decisions.forEach(decision => {
      md += `- ${decision}\n`;
    });
    md += '\n';
  }

  // Action Items
  if (data.actionItems && data.actionItems.length > 0) {
    md += `## 🎯 Action Items\n`;
    data.actionItems.forEach(item => {
      const priorityIcon = getPriorityIcon(item.priority);
      let line = `- [ ] **${item.assignee}:** ${item.text}`;
      if (item.dueDate) {
        line += ` *(Due: ${item.dueDate})*`;
      }
      if (item.priority && item.priority !== 'medium') {
        line += ` ${priorityIcon}`;
      }
      md += line + '\n';
    });
    md += '\n';
  }

  // Next Meeting
  if (data.nextMeeting && data.nextMeeting.title) {
    md += `## 📅 Next Meeting\n`;
    md += `**${data.nextMeeting.title}**`;
    if (data.nextMeeting.dateTime) {
      const nextDate = new Date(data.nextMeeting.dateTime);
      md += ` - ${nextDate.toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      })}`;
    }
    md += '\n';
  }

  return md;
};

const generatePlainText = (data, meetingDate) => {
  const date = meetingDate ? new Date(meetingDate).toLocaleDateString() : new Date().toLocaleDateString();

  let text = `${data.title || 'Meeting Notes'}\n`;
  text += `${'='.repeat(50)}\n`;
  text += `Date: ${date}\n\n`;

  // Attendees
  if (data.attendees && data.attendees.length > 0) {
    text += `ATTENDEES\n`;
    text += `${'-'.repeat(20)}\n`;
    text += data.attendees.join(', ') + '\n\n';
  }

  // Summary
  if (data.summary) {
    text += `SUMMARY\n`;
    text += `${'-'.repeat(20)}\n`;
    text += `${data.summary}\n\n`;
  }

  // Updates
  if (data.updates && data.updates.length > 0) {
    text += `UPDATES\n`;
    text += `${'-'.repeat(20)}\n`;
    data.updates.forEach(update => {
      text += `${update.person}:\n`;
      if (update.items) {
        update.items.forEach(item => {
          const status = item.status ? `[${item.status.toUpperCase()}]` : '';
          text += `  • ${item.text} ${status}\n`;
        });
      }
      text += '\n';
    });
  }

  // Decisions
  if (data.decisions && data.decisions.length > 0) {
    text += `DECISIONS\n`;
    text += `${'-'.repeat(20)}\n`;
    data.decisions.forEach(decision => {
      text += `• ${decision}\n`;
    });
    text += '\n';
  }

  // Action Items
  if (data.actionItems && data.actionItems.length > 0) {
    text += `ACTION ITEMS\n`;
    text += `${'-'.repeat(20)}\n`;
    data.actionItems.forEach(item => {
      let line = `[ ] ${item.assignee}: ${item.text}`;
      if (item.dueDate) line += ` (Due: ${item.dueDate})`;
      text += line + '\n';
    });
    text += '\n';
  }

  // Next Meeting
  if (data.nextMeeting && data.nextMeeting.title) {
    text += `NEXT MEETING\n`;
    text += `${'-'.repeat(20)}\n`;
    text += data.nextMeeting.title;
    if (data.nextMeeting.dateTime) {
      text += ` - ${new Date(data.nextMeeting.dateTime).toLocaleString()}`;
    }
    text += '\n';
  }

  return text;
};

const generateHTML = (data, meetingDate) => {
  const date = meetingDate ? new Date(meetingDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }) : new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  let html = `
    <div class="meeting-notes">
      <h1>📝 ${escapeHtml(data.title || 'Meeting Notes')}</h1>
      <p class="date"><strong>Date:</strong> ${date}</p>
  `;

  // Attendees
  if (data.attendees && data.attendees.length > 0) {
    html += `
      <section class="attendees">
        <h2>👥 Attendees</h2>
        <ul>
          ${data.attendees.map(a => `<li>${escapeHtml(a)}</li>`).join('')}
        </ul>
      </section>
    `;
  }

  // Summary
  if (data.summary) {
    html += `
      <section class="summary">
        <h2>📋 Summary</h2>
        <p>${escapeHtml(data.summary)}</p>
      </section>
    `;
  }

  // Updates
  if (data.updates && data.updates.length > 0) {
    html += `<section class="updates"><h2>🔄 Updates</h2>`;
    data.updates.forEach(update => {
      html += `<h3>${escapeHtml(update.person)}</h3><ul>`;
      if (update.items) {
        update.items.forEach(item => {
          const icon = getStatusIcon(item.status);
          html += `<li>${icon} ${escapeHtml(item.text)}</li>`;
        });
      }
      html += `</ul>`;
    });
    html += `</section>`;
  }

  // Decisions
  if (data.decisions && data.decisions.length > 0) {
    html += `
      <section class="decisions">
        <h2>✅ Decisions</h2>
        <ul>
          ${data.decisions.map(d => `<li>${escapeHtml(d)}</li>`).join('')}
        </ul>
      </section>
    `;
  }

  // Action Items
  if (data.actionItems && data.actionItems.length > 0) {
    html += `<section class="action-items"><h2>🎯 Action Items</h2><ul>`;
    data.actionItems.forEach(item => {
      let li = `<li><input type="checkbox" disabled> <strong>${escapeHtml(item.assignee)}:</strong> ${escapeHtml(item.text)}`;
      if (item.dueDate) li += ` <em>(Due: ${item.dueDate})</em>`;
      li += `</li>`;
      html += li;
    });
    html += `</ul></section>`;
  }

  // Next Meeting
  if (data.nextMeeting && data.nextMeeting.title) {
    html += `
      <section class="next-meeting">
        <h2>📅 Next Meeting</h2>
        <p><strong>${escapeHtml(data.nextMeeting.title)}</strong>`;
    if (data.nextMeeting.dateTime) {
      html += ` - ${new Date(data.nextMeeting.dateTime).toLocaleString()}`;
    }
    html += `</p></section>`;
  }

  html += `</div>`;

  return html;
};

// Helper functions
const getStatusIcon = (status) => {
  const icons = {
    'completed': '✅',
    'in-progress': '🔄',
    'blocked': '🚫',
    'pending': '⏳'
  };
  return icons[status] || '•';
};

const getPriorityIcon = (priority) => {
  const icons = {
    'high': '🔴',
    'medium': '🟡',
    'low': '🟢'
  };
  return icons[priority] || '';
};

const escapeHtml = (text) => {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const generateAllFormats = (parsedData, meetingDate) => {
  return {
    markdown: generateMarkdown(parsedData, meetingDate),
    html: generateHTML(parsedData, meetingDate),
    plain: generatePlainText(parsedData, meetingDate)
  };
};

module.exports = {
  generateMarkdown,
  generatePlainText,
  generateHTML,
  generateAllFormats
};
