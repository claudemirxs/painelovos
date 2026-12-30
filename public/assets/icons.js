const paths = {
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",

  home: "M3 10l9-7 9 7v10h-6v-6H9v6H3Z",
  clients:
    "M15 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0m4-3a4 4 0 0 1 0 7m0 3a5 5 0 0 1 4 5",
  card: "M4 5H20Q22 5 22 7V17Q22 19 20 19H4Q2 19 2 17V7Q2 5 4 5M2 10H22M6 15H10",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",
  calendar:
    "M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5M3 10H21M8 3V7M16 3V7M8 14H10M14 14H16M8 17H10",
  check: "M4 12l5 5L20 6",
  ok: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6",
  x: "M6 6L18 18M6 18L18 6",
  plus: "M12 5v14M5 12h14",
  right: "M9 6l6 6-6 6",
  back: "M19 12H5m7-7-7 7 7 7",
  arrow: "M5 12h14M12 5l7 7-7 7",
  edit: "M15 5l4 4M4 20l4-1L21 6 18 3 5 16ZM13 20h8",
  switch: "M3 8h17l-4-4M21 16H4l4 4",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2",
  plans: "M3 7l9-4 9 4-9 4ZM3 12l9 4 9-4M3 17l9 4 9-4",
  refresh:
    "M20 5v6h-6M4 19v-6h6M19 10a7.5 7.5 0 0 0-13-4M5 14a7.5 7.5 0 0 0 13 4",
  history: "M3 5v6h6M4 10a8.5 8.5 0 1 1 1 7M12 8v5l3 2",
  lock: "M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  shield: "M12 2l8 3v6q0 7-8 11-8-4-8-11V5ZM8.5 12l2.5 2.5 5-6",
  pix: "M10 3a3 3 0 0 1 4 0l7 7a3 3 0 0 1 0 4l-7 7a3 3 0 0 1-4 0l-7-7a3 3 0 0 1 0-4ZM5 8h3l4 4 4-4h3M5 16h3l4-4 4 4h3",
  search: "M18 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 15l5 6",
  receipt: "M5 3h14v18l-3-2-4 2-4-2-3 2ZM9 8h6M9 12h6M9 16h3",
  eye: "M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  logout: "M10 4H4v16h6M9 12h12m-5-5 5 5-5 5",
  help: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v6M12 7v.5",
  alert:
    "M20 20H4a2 2 0 0 1-1.8-3L10.3 4a2 2 0 0 1 3.4 0L21.8 17A2 2 0 0 1 20 20ZM12 10v4M12 17h.01",
  next: "M5 6l6 6-6 6m8-12 6 6-6 6",
  external: "M14 3h7v7M21 3 10 14M10 5H5Q3 5 3 7v12q0 2 2 2h12q2 0 2-2v-5",
};
function icon(id, n = 21) {
  return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id] || paths.help}"/></svg>`;
}
