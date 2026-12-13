// All icons were exported from the Figma file and recoloured to `currentColor`,
// so they follow the text colour of whatever wraps them (and so the theme).
const files = import.meta.glob('../assets/icons/*.svg', { query: '?raw', import: 'default', eager: true })
const icons = Object.fromEntries(
  Object.entries(files).map(([path, svg]) => [path.split('/').pop().replace('.svg', ''), svg]),
)

export default function Icon({ name, size = 20, className = '', label }) {
  return (
    <span
      className={`icon ${className}`}
      style={{ width: size, height: size }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: icons[name] ?? '' }}
    />
  )
}
