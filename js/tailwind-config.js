// Tailwind CSS Theme Configuration for nua✦ Cinema Platform
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        nua: {
          bg: 'rgb(var(--nua-bg) / <alpha-value>)',
          surface: 'rgb(var(--nua-surface) / <alpha-value>)',
          card: 'rgb(var(--nua-card) / <alpha-value>)',
          cardHover: 'rgb(var(--nua-cardHover) / <alpha-value>)',
          border: 'rgb(var(--nua-border) / <alpha-value>)',
          gold: 'rgb(var(--nua-gold) / <alpha-value>)',
          goldLight: 'rgb(var(--nua-goldLight) / <alpha-value>)',
          goldDark: 'rgb(var(--nua-goldDark) / <alpha-value>)',
          muted: 'rgb(var(--nua-muted) / <alpha-value>)',
          text: 'rgb(var(--nua-text) / <alpha-value>)'
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', '"Prompt"', 'sans-serif']
      }
    }
  }
};
