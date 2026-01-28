import React from 'react';

const meetingTypes = [
  {
    id: 'standup',
    label: 'Standup',
    icon: '🧍',
    description: 'Daily sync updates',
  },
  {
    id: 'planning',
    label: 'Planning',
    icon: '📋',
    description: 'Sprint/project planning',
  },
  {
    id: '1on1',
    label: '1:1',
    icon: '👥',
    description: 'One-on-one meetings',
  },
  {
    id: 'client',
    label: 'Client',
    icon: '🤝',
    description: 'Client/external calls',
  },
  {
    id: 'brainstorm',
    label: 'Brainstorm',
    icon: '💡',
    description: 'Ideation sessions',
  },
  {
    id: 'retrospective',
    label: 'Retro',
    icon: '🔄',
    description: 'Sprint retrospectives',
  },
  {
    id: 'general',
    label: 'General',
    icon: '📝',
    description: 'Any other meeting',
  },
];

const MeetingTypeSelector = ({ value, onChange }) => {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-dark-700">
        Meeting Type
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {meetingTypes.map((type) => (
          <button
            key={type.id}
            type="button"
            onClick={() => onChange(type.id)}
            className={`
              flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200
              ${value === type.id
                ? 'border-primary-500 bg-primary-50 shadow-sm'
                : 'border-dark-200 bg-white hover:border-primary-300 hover:bg-dark-50'
              }
            `}
          >
            <span className="text-2xl mb-2">{type.icon}</span>
            <span className={`text-sm font-medium ${value === type.id ? 'text-primary-700' : 'text-dark-800'}`}>
              {type.label}
            </span>
            <span className="text-xs text-dark-500 mt-1 text-center">
              {type.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MeetingTypeSelector;
