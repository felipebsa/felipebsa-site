// As cores vêm dos tokens (css/tokens.css). Nenhuma cor fora deles.
const v = (nome) => `var(--${nome})`;
module.exports = {
  content: ["./index.html", "./js/**/*.js"],
  /* classes dos cards montadas no template (card-p--{{ slug }}) */
  safelist: ["card-p--destaque", "card-p--loctis", "card-p--cvvj", "card-p--contractsys"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"), surface: v("surface"), "surface-sunken": v("surface-sunken"),
        border: v("border"), "border-strong": v("border-strong"),
        ink: v("ink"), "ink-muted": v("ink-muted"),
        primary: v("primary"), "on-primary": v("on-primary"), "primary-soft": v("primary-soft"),
        sage: v("sage"), brown: v("brown"), "on-brown": v("on-brown"),
        amber: v("amber"), "on-amber": v("on-amber"),
        peach: v("peach"), "on-peach": v("on-peach"),
        focus: v("focus"),
      },
      fontFamily: {
        display: ['"Fraunces Variable"', "Georgia", "serif"],
        sans: ['"Inter Variable"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
