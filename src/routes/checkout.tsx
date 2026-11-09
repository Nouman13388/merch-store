import { createFileRoute,Link } from '@tanstack/react-router'
import { pageHead } from '../lib/meta'
export const Route=createFileRoute('/checkout')({head:()=>pageHead('Demo checkout'),component:()=> <div className="container section"><p className="eyebrow">Demo checkout: no payment is taken</p><h1>Your edit, considered.</h1><Link to="/cart" className="text-link">Back to your bag</Link></div>})
