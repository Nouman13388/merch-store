import { Link } from '@tanstack/react-router'
import type { Product } from '../../data/products'
import { money } from '../../lib/money'
import { Image } from './Image'
import { Badge } from './Badge'
export function ProductCard({product}:{product:Product}) {
 return <article className="product-card"><Link to="/shop" className="product-image"><Image image={product.images[0]}/>{product.badges[0]&&<Badge>{product.badges[0]}</Badge>}</Link>
 <div className="product-info"><div className="row"><h3><Link to="/shop">{product.name}</Link></h3><span>{money(product.price)}</span></div><p>{product.subtitle}</p><div className="row"><span className="eyebrow">{product.category}</span><span className="muted small">{product.colors.length} shades</span></div></div></article>
}
