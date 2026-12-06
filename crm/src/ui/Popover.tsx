import MuiPopover from '@mui/material/Popover'
import type { PopoverProps } from './Popover.types'
export function Popover({
  anchor,
  onClose,
  children,
  label,
  placement = 'below',
  className,
}: PopoverProps) {
  return (
    <MuiPopover
      container={() => document.querySelector('.app-theme-root')}
      open={Boolean(anchor)}
      anchorEl={anchor}
      onClose={onClose}
      anchorOrigin={{ vertical: placement === 'above' ? 'top' : 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: placement === 'above' ? 'bottom' : 'top', horizontal: 'left' }}
      slotProps={{
        paper: {
          className: className ? `ui-popover ${className}` : 'ui-popover',
          role: 'dialog',
          'aria-label': label,
        },
      }}
    >
      {children}
    </MuiPopover>
  )
}
