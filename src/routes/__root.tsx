import { HeadContent, Scripts, createRootRoute, Link } from '@tanstack/react-router'
import { ThemeSelector } from '../features/theme/ThemeSelector'
import { themeScript } from '../features/theme/themes'
import { siteName } from '../data/site'
import css from '../styles/base.css?url'
import { Header } from '../components/layout/Header'
import { Footer } from '../components/layout/Footer'
import { CartProvider } from '../features/cart/CartProvider'
import { CartDrawer } from '../features/cart/CartDrawer'
export const Route = createRootRoute({
  head: () => ({ meta: [{ charSet: 'utf-8' }, { name:'viewport', content:'width=device-width, initial-scale=1' }, { title:siteName }], links:[{rel:'stylesheet',href:css}] }),
  shellComponent: Document,
  notFoundComponent: () => <div className="empty"><p className="eyebrow">404 / A little off the page</p><h1>Nothing here. Yet.</h1><Link className="button" to="/">Back to the collection</Link></div>,
})
function Document({ children }: {children:React.ReactNode}) {
  return <html lang="en" data-theme="light-studio" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeScript}}/><HeadContent/></head><body><a href="#main" className="skip-link">Skip to content</a><CartProvider><Header/><main id="main" tabIndex={-1}>{children}</main><Footer/><CartDrawer/></CartProvider><ThemeSelector/><Scripts/></body></html>
}
