import { useRef,useState } from 'react'
import { Link,useNavigate } from '@tanstack/react-router'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Button } from '../../components/ui/Button'
import { useCart } from '../cart/CartProvider'
import { checkoutSchema,emptyCheckout } from './schema'
import type { CheckoutValues } from './schema'
import { submitOrder } from './submitOrder'
import { useOrder } from './OrderProvider'
import { CheckoutSummary } from './CheckoutSummary'
import { formErrors,focusFirstError } from '../../lib/formErrors'
export function Checkout(){
 const cart=useCart();const order=useOrder();const navigate=useNavigate()
 const [values,setValues]=useState<CheckoutValues>({...emptyCheckout})
 const [errors,setErrors]=useState<Record<string,string>>({})
 const [submitting,setSubmitting]=useState(false);const inFlight=useRef(false)
 const change=(field:keyof CheckoutValues,value:string)=>{setValues(v=>({...v,[field]:value}));setErrors(e=>({...e,[field]:''}))}
 const field=(id:keyof CheckoutValues,label:string,type='text',required=true)=><Input id={`checkout-${id}`} label={label} type={type} required={required} maxLength={id==='email'?254:id==='address'?200:100} autoComplete="off" value={values[id]} error={errors[id]} onChange={event=>change(id,event.target.value)}/>
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();if(inFlight.current)return
  const result=checkoutSchema.safeParse(values)
  if(!result.success){const next=formErrors(result.error);setErrors(next);focusFirstError(next,'checkout');return}
  inFlight.current=true;setSubmitting(true)
  try{
   const receipt=await submitOrder(result.data,cart.lines)
   order.setReceipt(receipt);setValues({...emptyCheckout});setErrors({});cart.clear()
   await navigate({to:'/order-confirmation'})
  }catch(error){setErrors({submit:error instanceof Error?error.message:'Unable to complete the demo. Please try again.'});inFlight.current=false;setSubmitting(false)}
 }
 return <div className="container checkout-page"><nav aria-label="Checkout progress" className="checkout-progress"><Link to="/cart">01 / Bag</Link><span aria-current="step">02 / Details</span><span className="muted">03 / Confirmation</span></nav><div className="page-title"><p className="eyebrow muted">One final consideration</p><h1>Make it your edit.</h1><p className="muted">Demo checkout: no payment is taken. Please use fictional details.</p></div>{!cart.ready?<p role="status">Opening your bag…</p>:!cart.lines.length?<div className="empty"><h2>Begin with a piece.</h2><p>Add something to your bag before exploring checkout.</p><Link to="/shop" className="button">Explore the collection</Link></div>:<div className="checkout-grid"><form noValidate autoComplete="off" onSubmit={submit}><section className="checkout-section"><p className="eyebrow muted">01 / Stay in the conversation</p><h2>Contact information</h2>{field('email','Email address','email')}<p className="small muted">For this demo only. Nothing will be emailed or saved.</p></section><section className="checkout-section"><p className="eyebrow muted">02 / An imaginary destination</p><h2>Shipping details</h2><div className="form-grid">{field('firstName','First name')}{field('lastName','Last name')}<div className="span-two">{field('address','Street address')}</div><div className="span-two">{field('apartment','Apartment, suite, unit (optional)','text',false)}</div>{field('city','City')}{field('region','Region / State')}{field('postalCode','Postal code')}<div><Select id="checkout-country" label="Country" required value={values.country} aria-invalid={!!errors.country} aria-describedby={errors.country?'checkout-country-error':undefined} onChange={e=>change('country',e.target.value)}><option value="">Select a country</option>{['Pakistan','United States','United Kingdom','Canada','France','Germany','Australia','Other demo destination'].map(country=><option key={country}>{country}</option>)}</Select>{errors.country&&<p id="checkout-country-error" className="error-text">{errors.country}</p>}</div></div></section><section className="checkout-section"><p className="eyebrow muted">03 / A design preview</p><h2>Payment placeholder</h2><div className="demo-notice"><span className="notice-symbol" aria-hidden="true">◈</span><div><strong>Demo checkout: no payment is taken.</strong><p className="muted">This is a non-functional payment placeholder. Card details are never requested. Your fictional contact and shipping details stay in memory and are cleared on completion.</p></div></div><div className="mock-payment" aria-label="Mock payment display, no card information accepted"><span className="eyebrow muted">Demo payment</span><span className="serif">A preview. Nothing to pay.</span><span className="small muted">No card fields / No payment processor</span></div></section>{errors.submit&&<p role="alert" className="error-text">{errors.submit}</p>}<Button type="submit" className="full-width" disabled={submitting||!cart.ready}>{submitting?'Completing your demo…':'Place demo order →'}</Button><p className="small muted checkout-footer-note">Nothing is sent anywhere. This demo does not place real orders.</p></form><CheckoutSummary/></div>}</div>
}
