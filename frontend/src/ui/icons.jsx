const P = (d, extra) => (props) => (
  <svg width={props.size || 19} height={props.size || 19} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {d.map((x, i) => <path key={i} d={x} />)}
    {extra}
  </svg>
);

export const I = {
  home: P(['M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z']),
  plan: P(['M4 5h16v16H4z', 'M8 3v4M16 3v4M4 10h16M8 14h3M8 17h6']),
  dumbbell: P(['M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11']),
  nutrition: P(['M6 3v8a3 3 0 0 0 6 0V3M9 11v10M17 3c1.5 2 2 3.5 2 6s-.5 4-2 5v7']),
  users: P(['M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M22 20v-2a4 4 0 0 0-3-3.87', 'M16 2.13a4 4 0 0 1 0 7.75']),
  calendar: P(['M3 5h18v16H3z', 'M8 3v4M16 3v4M3 10h18']),
  chat: P(['M21 12a8 8 0 0 1-8 8H8l-5 3 1.5-4.5A8 8 0 1 1 21 12z']),
  chart: P(['M4 20V10M10 20V4M16 20v-7M22 20H2']),
  settings: P(['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', 'M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.6a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z']),
  logout: P(['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9']),
  search: P(['M11 11a7 7 0 1 0 0-14 7 7 0 0 0 0 14', 'M20 20l-3.5-3.5']),
  bell: P(['M18 15V10a6 6 0 1 0-12 0v5l-2 3h16zM10 21h4']),
  menu: P(['M4 7h16M4 12h16M4 17h16']),
  play: P(['M8 5v14l11-7z']),
  timer: P(['M12 8v5l3 2', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18']),
  check: P(['M20 6 9 17l-5-5']),
  plus: P(['M12 5v14M5 12h14']),
  download: P(['M12 3v12M7 10l5 5 5-5M5 21h14']),
  printer: P(['M6 9V3h12v6', 'M6 18H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2', 'M6 14h12v7H6z']),
  money: P(['M2 7h20v10H2z', 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4']),
  card: P(['M2 6h20v12H2z', 'M2 10h20']),
  shield: P(['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z']),
  clock: P(['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18', 'M12 7v5l3 2']),
  star: P(['M12 3l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18l-5.9 3 1.2-6.5L2.5 9.9 9.1 9z']),
  arrow: P(['M5 12h14M13 6l6 6-6 6']),
  video: P(['M15 10l5-3v10l-5-3', 'M3 6h12v12H3z'])
};
