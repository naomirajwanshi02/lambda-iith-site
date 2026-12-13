// Cobalt redesign: headings sit still, set in Familjen Grotesk. Kept as a component
// so every section that renders <SplitHeading /> keeps working.
export default function SplitHeading({ text, as: Tag = 'h2', className = 'h2' }) {
  return <Tag className={className}>{text}</Tag>
}
