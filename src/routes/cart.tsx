import { Link,createFileRoute } from '@tanstack/react-router'
import { pageHead } from '../lib/meta'
export const Route = createFileRoute('/cart')({head:()=>pageHead('Your bag'),component:()=> <div className="empty"><p className="eyebrow">Your personal edit</p><h1>A little room for something good.</h1><p>Your bag is empty. Explore the collection to begin.</p><Link to="/shop" className="button">Explore the collection</Link></div>})
