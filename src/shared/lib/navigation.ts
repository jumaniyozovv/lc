
import {
  navigationItems,
  type AppRole,
  type NavigationItem,
} from '@/shared/config/navigation'

function flattenNavigation(
  items: NavigationItem[]
): NavigationItem[] {
  return items.flatMap((item) => [
    item,
    ...flattenNavigation(item.subItems),
  ])
}

// Sidebar menu filtering
export function getVisibleNavigation(
  role: AppRole
): NavigationItem[] {
  return navigationItems
    .filter(
      (item) =>
        item.showInSidebar && item.roles.includes(role)
    )
    .map((item) => ({
      ...item,
      subItems: getVisibleSubItems(item.subItems, role),
    }))
}

function getVisibleSubItems(
  items: NavigationItem[],
  role: AppRole
): NavigationItem[] {
  return items
    .filter(
      (item) =>
        item.showInSidebar && item.roles.includes(role)
    )
    .map((item) => ({
      ...item,
      subItems: getVisibleSubItems(item.subItems, role),
    }))
}

// Match static and dynamic routes.
// Example: /students/[id] matches /students/123
function matchesPath(
  routePath: string,
  currentPath: string
): boolean {
  const routeParts = routePath.split('/').filter(Boolean)
  const currentParts = currentPath.split('/').filter(Boolean)

  if (routeParts.length !== currentParts.length) {
    return false
  }

  return routeParts.every(
    (part, index) =>
      part.startsWith('[') ||
      part === currentParts[index]
  )
}

// Check role-based route access
export function canAccessPath(
  pathname: string,
  role: AppRole
): boolean {
  const allItems = flattenNavigation(navigationItems)

  const matchedItem = allItems
    .filter((item) => matchesPath(item.path, pathname))
    .sort((a, b) => {
      // Prefer exact matches over dynamic routes.
      return (
        Number(b.path === pathname) -
        Number(a.path === pathname)
      )
    })[0]

  return matchedItem?.roles.includes(role) ?? false
}

// Get the current page name for the navbar
export function getPageTitle(pathname: string): string {
  const allItems = flattenNavigation(navigationItems)

  const matchedItem = allItems
    .filter((item) => matchesPath(item.path, pathname))
    .sort((a, b) => {
      return (
        Number(b.path === pathname) -
        Number(a.path === pathname)
      )
    })[0]

  return matchedItem?.name ?? 'Dashboard'
}
