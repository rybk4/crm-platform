import { NavigationDrawer } from '@/ui/NavigationDrawer'
import { Sidebar } from './Sidebar'
import type { SidebarHostProps } from './SidebarHost.types'

export function SidebarHost({ mobile, open, ...props }: SidebarHostProps) {
  const sidebar = <Sidebar mobile={mobile} open={open} {...props} />
  return mobile ? (
    <NavigationDrawer open={open} onClose={props.onClose}>
      {sidebar}
    </NavigationDrawer>
  ) : (
    sidebar
  )
}
