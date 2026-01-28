import React from 'react';

const NoteInput = ({ value, onChange, placeholder }) => {
  const defaultPlaceholder = `Paste your messy meeting notes here...

Example:
standup with john sarah mike
john - finished auth module will start payment today
sarah - stuck on css bug needs help from mike
discussed deadline - moved to friday
john will email client about delay
next standup tomorrow 10am`;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-dark-700">
          Meeting Notes
        </label>
        <span className="text-xs text-dark-500">
          {value.length} characters
        </span>
      </div>

      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || defaultPlaceholder}
          rows={12}
          className="w-full px-4 py-3 rounded-xl border border-dark-200 bg-white
            focus:border-primary-500 focus:ring-2 focus:ring-primary-100 focus:outline-none
            transition-all duration-200
            placeholder:text-dark-400
            text-dark-900 text-sm leading-relaxed
            resize-y min-h-[200px]"
        />

        {/* Character indicator */}
        {value.length > 0 && value.length < 20 && (
          <div className="absolute bottom-3 right-3">
            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-md">
              Add more details for better results
            </span>
          </div>
        )}
      </div>

      {/* Quick tips */}
      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-dark-500 bg-dark-100 px-2 py-1 rounded-md">
          💡 Include attendee names
        </span>
        <span className="text-xs text-dark-500 bg-dark-100 px-2 py-1 rounded-md">
          📝 Mention action items
        </span>
        <span className="text-xs text-dark-500 bg-dark-100 px-2 py-1 rounded-md">
          📅 Add dates if any
        </span>
      </div>
    </div>
  );
};

export default NoteInput;
