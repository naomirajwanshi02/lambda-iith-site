import { useId } from 'react'

// the λ outline, shared with the hero's ASCII field
export const LOGO_PATH = 'M432 352C470 346 520 342 550 348C610 358 645 395 668 455L985 1290C1000 1325 1025 1330 1055 1328C1072 1328 1078 1335 1078 1350L1081 1432C1082 1448 1070 1452 1055 1455C980 1468 900 1460 865 1380L697 930C690 912 684 902 683 900C680 902 672 915 665 935L492 1415C485 1435 475 1442 460 1442L345 1443C333 1443 328 1432 335 1420L600 725C607 707 607 695 600 680L545 548C520 490 495 465 450 466L435 467C425 467 420 460 420 450L420 365C420 357 425 353 432 352Z'
export const LOGO_BOX = { x: 320, y: 335, w: 770, h: 1135 }

/**
 * The Lambda logo: the solid λ from the brand artwork, traced as one path.
 * Colours come from --logo-a (left) and --logo-b (right) so they can change per theme.
 */
export default function Logo({ size = 34, className = '' }) {
  const id = useId()
  return (
    <svg className={`logo ${className}`} width={size * 0.68} height={size} viewBox="320 335 770 1135" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--logo-a)" />
          <stop offset="1" stopColor="var(--logo-b)" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d={LOGO_PATH}
      />
    </svg>
  )
}
