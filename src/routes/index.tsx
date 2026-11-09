import { createFileRoute } from '@tanstack/react-router'
import { pageHead } from '../lib/meta'
export const Route = createFileRoute('/')({ head: () => pageHead('The everyday, considered'), component: () => <div className="container section"><p className="eyebrow">The editorial collection</p><h1>The everyday,<br/>considered.</h1><p className="muted">A study in form, texture, and the pieces we return to.</p></div> })
