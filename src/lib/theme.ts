export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'studydesk_theme';

export function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Storage unavailable
  }
  return 'light';
}

export function applyTheme(mode: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', mode);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', mode === 'dark' ? '#121417' : '#FAF7F2');
  }
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Storage unavailable
  }
}
