import React from 'react';

const icons = {
  home: {
    viewBox: '0 0 24 24',
    d: 'M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10.5Z'
  },
  comment: {
    viewBox: '0 0 24 24',
    d: 'M21 15a3 3 0 0 1-3 3H8l-5 3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9Z'
  },
  trash: {
    viewBox: '0 0 24 24',
    d: 'M4 7h16M10 11v7M14 11v7M6 7l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3'
  },
  image: {
    viewBox: '0 0 24 24',
    d: 'M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Zm4 10 2-2 4 4 3-3 3 3'
  },
  user: {
    viewBox: '0 0 24 24',
    d: 'M20 21a8 8 0 1 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'
  },
  mail: {
    viewBox: '0 0 24 24',
    d: 'M4 6h16v12H4V6Zm16 0-8 7L4 6'
  },
  location: {
    viewBox: '0 0 24 24',
    d: 'M12 22s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11Zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'
  },
  link: {
    viewBox: '0 0 24 24',
    d: 'M10 13a5 5 0 0 1 0-7l1-1a5 5 0 1 1 7 7l-1 1M14 11a5 5 0 0 1 0 7l-1 1a5 5 0 1 1-7-7l1-1'
  },
  check: {
    viewBox: '0 0 24 24',
    d: 'M20 6 9 17l-5-5'
  },
  x: {
    viewBox: '0 0 24 24',
    d: 'M18 6 6 18M6 6l12 12'
  },
  warning: {
    viewBox: '0 0 24 24',
    d: 'M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z'
  },
  star: {
    viewBox: '0 0 24 24',
    d: 'm12 2 3.09 6.26L22 9.27l-5 4.86L18.18 22 12 18.77 5.82 22 7 14.13 2 9.27l6.91-1.01L12 2Z'
  },
  heart: {
    viewBox: '0 0 24 24',
    dFilled:
      'M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z',
    dOutline:
      'M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z'
  },
  post: {
    viewBox: '0 0 24 24',
    d: 'M4 4h16v16H4V4Zm4 4h8M8 12h8M8 16h5'
  },
  palette: {
    viewBox: '0 0 24 24',
    d: 'M12 3a9 9 0 0 0 0 18h3a2 2 0 0 0 0-4h-1a2 2 0 0 1 0-4h2a4 4 0 0 0 0-8h-4Zm-4 7a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm4-2a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm4 2a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z'
  },
  shield: {
    viewBox: '0 0 24 24',
    d: 'M12 2 20 6v6c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-4Z'
  },
  phone: {
    viewBox: '0 0 24 24',
    d: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm4 16h.01'
  },
  rocket: {
    viewBox: '0 0 24 24',
    d: 'M5 14c2.5 0 4.5 2 4.5 4.5V21H3v-6.5C3 13.12 4.12 12 5.5 12H7m7.5-9c4.4 1.2 7.5 5.2 7.5 10 0 1.1-.14 2.16-.4 3.18l-5.1-5.1-3 3 5.12 5.12C15.16 19.86 14.1 20 13 20c-4.8 0-8.8-3.1-10-7.5l4.1-1.1 3.9-3.9L14 3.01Z'
  }
};

export default function Icon({ name, size = 18, className = undefined, style = undefined, title = undefined, filled = false }) {
  const icon = icons[name];
  if (!icon) return null;

  const commonProps = {
    width: size,
    height: size,
    viewBox: icon.viewBox,
    className,
    style: { display: 'inline-block', verticalAlign: 'middle', ...style },
    'aria-hidden': title ? undefined : true,
    role: title ? 'img' : 'presentation'
  };

  if (name === 'heart') {
    return (
      <svg {...commonProps}>
        {title ? <title>{title}</title> : null}
        {filled ? (
          <path d={icon.dFilled} fill="currentColor" />
        ) : (
          <path d={icon.dOutline} fill="none" stroke="currentColor" strokeWidth="2" />
        )}
      </svg>
    );
  }

  if (name === 'star') {
    return (
      <svg {...commonProps}>
        {title ? <title>{title}</title> : null}
        {filled ? (
          <path d={icon.d} fill="currentColor" />
        ) : (
          <path d={icon.d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        )}
      </svg>
    );
  }

  const strokeNames = new Set([
    'trash',
    'comment',
    'image',
    'user',
    'mail',
    'location',
    'link',
    'check',
    'x',
    'warning',
    'post',
    'palette',
    'shield',
    'phone',
    'rocket'
  ]);

  const useStroke = strokeNames.has(name);

  return (
    <svg {...commonProps} fill={useStroke ? 'none' : 'currentColor'} stroke={useStroke ? 'currentColor' : undefined} strokeWidth={useStroke ? '2' : undefined} strokeLinecap={useStroke ? 'round' : undefined} strokeLinejoin={useStroke ? 'round' : undefined}>
      {title ? <title>{title}</title> : null}
      <path d={icon.d} />
    </svg>
  );
}
