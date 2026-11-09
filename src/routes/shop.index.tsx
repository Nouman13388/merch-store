import { createFileRoute } from '@tanstack/react-router'
import { products } from '../data/products'
import { ProductCard } from '../components/ui/ProductCard'
import { pageHead } from '../lib/meta'
export const Route = createFileRoute('/shop/')({head:()=>pageHead('The collection'),component:()=> <div className="container section"><p className="eyebrow">Catalog / The everyday collection</p><h1>A considered wardrobe.</h1><div className="product-grid">{products.map(product=><ProductCard key={product.id} product={product}/>)}</div></div>})
