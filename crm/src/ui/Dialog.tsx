import MuiDialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import { SidePanel } from './SidePanel'
import type { DialogProps } from './Dialog.types'
export type { DialogProps } from './Dialog.types'

export function Dialog({ open, title, children, actions, onClose, maxWidth = 'md' }: DialogProps) {
  if (maxWidth !== 'sm') {
    return (
      <SidePanel floating open={open} title={title} onClose={onClose} footer={actions}>
        {children}
      </SidePanel>
    )
  }
  return (
    <MuiDialog
      container={() => document.querySelector('.app-theme-root')}
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={maxWidth}
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers>{children}</DialogContent>
      <DialogActions>{actions}</DialogActions>
    </MuiDialog>
  )
}
