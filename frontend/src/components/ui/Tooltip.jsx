const sides = {
  right: 'left-[calc(100%+14px)] top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-[13px] leading-[18px] rounded-lg',
  bottom: 'left-1/2 top-[calc(100%+8px)] -translate-x-1/2 px-2 py-[5px] text-xs leading-4 rounded-[7px]',
  'bottom-end': 'right-0 top-[calc(100%+8px)] px-2 py-[5px] text-xs leading-4 rounded-[7px]',
  top:'left-1/2 bottom-[calc(100%+8px)] -translate-x-1/2 px-2 py-[5px] text-xs leading-4 rounded-[7px]',
}

/**
 * Tooltip for icon-only controls, shown on hover and keyboard focus of the nearest `group` ancestor.
 * Decorative (aria-hidden): the control keeps its own accessible name. Pass className to limit when it shows.
 */
const Tooltip = ({ children, side = 'right', className = 'group-hover:block group-focus-visible:block' }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute z-30 hidden whitespace-nowrap bg-ink font-bold text-paper ${sides[side]} ${className}`}
  >
    {children}
  </span>
)

export default Tooltip
