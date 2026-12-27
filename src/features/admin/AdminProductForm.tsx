import { useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Chip } from "../../components/ui/Chip";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { getMedia, mediaConfig } from "../../data/media";
import type { MediaKey } from "../../data/media";
import type { ProductImage } from "../../data/products";
import { allColors, allSizes } from "../catalog/search";
import { discountPercentOff } from "../checkout/discountModel";
import { deleteAdminProductFn, saveAdminProductFn } from "../../server/catalog";
import type { AdminProduct, ProductStatus } from "../../server/catalog";

const COLOR_OPTIONS = allColors.filter((c) => c !== "Any");
const SIZE_OPTIONS = allSizes.filter((s) => s !== "Any");
const MEDIA_KEYS = Object.keys(mediaConfig) as MediaKey[];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export function AdminProductForm({ product }: { product?: AdminProduct }) {
  const navigate = useNavigate();
  const router = useRouter();
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(isEdit);
  const [category, setCategory] = useState<"Clean Leather" | "Racing">(
    product?.category ?? "Clean Leather",
  );
  const [status, setStatus] = useState<ProductStatus>(
    product?.status ?? "active",
  );
  const [price, setPrice] = useState(String(product?.price ?? 6500));
  const [compareAtPrice, setCompareAtPrice] = useState(
    product?.compareAtPrice ? String(product.compareAtPrice) : "",
  );
  const [stockCount, setStockCount] = useState(
    String(product?.stockCount ?? 50),
  );
  const [color, setColor] = useState(product?.colors[0] ?? "Black");
  const [colorTags, setColorTags] = useState<string[]>(
    product?.colorTags ?? ["Black"],
  );
  const [sizes, setSizes] = useState<string[]>(
    product?.sizes ?? ["S", "M", "L", "XL"],
  );
  const [subtitle, setSubtitle] = useState(product?.subtitle ?? "");
  const [details, setDetails] = useState(product?.details ?? "");
  const [featuresText, setFeaturesText] = useState(
    (product?.features ?? []).join("\n"),
  );
  const [images, setImages] = useState<ProductImage[]>(
    product?.images ?? [getMedia("blackPrimary")],
  );
  const [customUrl, setCustomUrl] = useState("");
  const [customAlt, setCustomAlt] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const numericPrice = Number(price) || 0;
  const numericCompare = Number(compareAtPrice) || 0;
  const pct = discountPercentOff(numericPrice, numericCompare);

  function toggleTag(list: string[], value: string, setter: (v: string[]) => void) {
    if (list.includes(value)) {
      if (list.length > 1) setter(list.filter((x) => x !== value));
    } else {
      setter([...list, value]);
    }
  }

  function toggleMediaKey(key: MediaKey) {
    const asset = getMedia(key);
    const exists = images.some((i) => i.src === asset.src);
    if (exists) {
      if (images.length > 1) {
        setImages(images.filter((i) => i.src !== asset.src));
      }
    } else {
      setImages([...images, asset]);
    }
  }

  function addCustomImage() {
    const url = customUrl.trim();
    if (!url) return;
    if (!url.startsWith("/images/") && !/^https:\/\/[^\s]+$/i.test(url)) {
      setError("Image URL must start with /images/ or https://");
      return;
    }
    setError("");
    setImages([
      ...images,
      {
        src: url,
        alt: customAlt.trim() || name.trim() || "Red.Line jacket image",
        width: 960,
        height: 1200,
      },
    ]);
    setCustomUrl("");
    setCustomAlt("");
  }

  function moveImage(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    setImages(next);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSavedMsg("");

    if (!images.length) {
      setError("Add at least one product image.");
      return;
    }

    setSaving(true);
    try {
      const features = featuresText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const saved = await saveAdminProductFn({
        data: {
          id: product?.id,
          name: name.trim(),
          slug: slug.trim() || slugify(name),
          category,
          price: Number(price),
          compareAtPrice: compareAtPrice.trim() ? Number(compareAtPrice) : null,
          stockCount: Number(stockCount),
          status,
          color,
          colorTags: colorTags.includes(color) ? colorTags : [color, ...colorTags],
          sizes,
          images,
          subtitle: subtitle.trim(),
          details: details.trim(),
          features,
          sortOrder: product?.sortOrder ?? 100,
        },
      });
      await router.invalidate();
      if (!isEdit) {
        await navigate({
          to: "/admin/products/$id",
          params: { id: saved.id },
          replace: true,
        });
      } else {
        setSavedMsg("Product saved and live on storefront.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save product. Check fields.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!product || deleting) return;
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    setDeleting(true);
    try {
      await deleteAdminProductFn({ data: { id: product.id } });
      await router.invalidate();
      await navigate({ to: "/admin/products", replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete product.");
      setDeleting(false);
    }
  }

  return (
    <div className="adm-content">
      <Link className="text-link" to="/admin/products">
        ← Back to products
      </Link>
      <div className="adm-page-head">
        <div>
          <p className="eyebrow muted">
            {isEdit ? `Editing ${product?.id}` : "New product"}
          </p>
          <h1>{isEdit ? product?.name : "Add product"}</h1>
        </div>
        {isEdit && product && product.status === "active" ? (
          <a
            className="text-link"
            href={`/shop/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on store ↗
          </a>
        ) : isEdit && product ? (
          <span className="status-pill status-cancelled">
            {product.status} · hidden from store
          </span>
        ) : null}
      </div>

      <form className="adm-editor-grid" onSubmit={onSubmit} noValidate>
        <div className="stack">
          <section className="admin-card stack">
            <h2>Product details</h2>
            <Input
              id="prod-name"
              label="Title"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugEdited) setSlug(slugify(e.target.value));
              }}
            />
            <Input
              id="prod-slug"
              label="URL slug (e.g. burgundy-leather-jacket)"
              required
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(slugify(e.target.value));
              }}
            />
            <Input
              id="prod-subtitle"
              label="Short subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
            <div className="field">
              <label htmlFor="prod-details">Description</label>
              <textarea
                id="prod-details"
                rows={4}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="prod-features">Bullet features (one per line)</label>
              <textarea
                id="prod-features"
                rows={4}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
              />
            </div>
          </section>

          <section className="admin-card stack">
            <div className="row adm-card-head">
              <div>
                <h2>Media ({images.length})</h2>
                <p className="small muted">First image is the primary card &amp; PDP cover.</p>
              </div>
              <Button
                secondary
                onClick={() => setPickerOpen(!pickerOpen)}
                aria-expanded={pickerOpen}
              >
                {pickerOpen ? "Hide WebP library" : "Pick from WebP library"}
              </Button>
            </div>

            <div className="adm-media-list">
              {images.map((img, i) => (
                <div className="adm-media-item" key={`${img.src}-${i}`}>
                  <img src={img.src} alt={img.alt} width={56} height={70} />
                  <div className="adm-media-meta">
                    <span className="small adm-media-path" title={img.src}>
                      {i === 0 && <span className="adm-cover-tag">Cover</span>}
                      {img.src}
                    </span>
                    <div className="adm-media-actions">
                      <button
                        type="button"
                        className="adm-chip-action"
                        disabled={i === 0}
                        onClick={() => moveImage(i, -1)}
                      >
                        ↑ Up
                      </button>
                      <button
                        type="button"
                        className="adm-chip-action"
                        disabled={i === images.length - 1}
                        onClick={() => moveImage(i, 1)}
                      >
                        ↓ Down
                      </button>
                      <button
                        type="button"
                        className="adm-chip-action is-danger"
                        disabled={images.length <= 1}
                        onClick={() =>
                          setImages(images.filter((_, idx) => idx !== i))
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {pickerOpen && (
              <div className="adm-media-picker" role="group" aria-label="WebP image library">
                {MEDIA_KEYS.map((key) => {
                  const asset = getMedia(key);
                  const selected = images.some((i) => i.src === asset.src);
                  return (
                    <button
                      type="button"
                      key={key}
                      className={`adm-pick-tile ${selected ? "is-picked" : ""}`}
                      aria-pressed={selected}
                      onClick={() => toggleMediaKey(key)}
                      title={`${key} (${asset.src})`}
                    >
                      <div className="adm-pick-img-wrap">
                        <img src={asset.src} alt={asset.alt} width={96} height={120} loading="lazy" />
                        {selected && <span className="adm-pick-check" aria-hidden="true">✓</span>}
                      </div>
                      <span className="adm-pick-label">{key}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="adm-url-add">
              <Input
                id="prod-img-url"
                label="Or paste external HTTPS image URL"
                placeholder="https://…/jacket.webp"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
              />
              <Input
                id="prod-img-alt"
                label="Alt description"
                placeholder="Front view of jacket"
                value={customAlt}
                onChange={(e) => setCustomAlt(e.target.value)}
              />
              <Button secondary onClick={addCustomImage}>
                Add URL
              </Button>
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="admin-card stack">
            <h2>Status &amp; organization</h2>
            <Select
              id="prod-status"
              label="Visibility"
              value={status}
              onChange={(e) => setStatus(e.target.value as ProductStatus)}
            >
              <option value="active">Active (visible on store)</option>
              <option value="draft">Draft (hidden)</option>
              <option value="archived">Archived</option>
            </Select>
            <Select
              id="prod-category"
              label="Category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as "Clean Leather" | "Racing")
              }
            >
              <option value="Clean Leather">Clean Leather</option>
              <option value="Racing">Racing</option>
            </Select>
          </section>

          <section className="admin-card stack">
            <div className="row">
              <h2>Pricing &amp; sale</h2>
              {pct && <span className="adm-sale-chip">-{pct}% OFF</span>}
            </div>
            <Input
              id="prod-price"
              label="Price (PKR)"
              type="number"
              min={1}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <Input
              id="prod-compare"
              label="Compare-at / regular price (optional)"
              type="number"
              min={0}
              placeholder="e.g. 10000"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
            />
            <p className="small muted">
              Set Compare-at higher than Price to display strike-through sale
              pricing and a % OFF badge automatically.
            </p>
          </section>

          <section className="admin-card stack">
            <h2>Inventory &amp; variants</h2>
            <Input
              id="prod-stock"
              label="Available stock (pieces)"
              type="number"
              min={0}
              required
              value={stockCount}
              onChange={(e) => setStockCount(e.target.value)}
            />
            <Select
              id="prod-color"
              label="Primary colourway"
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
                if (!colorTags.includes(e.target.value)) {
                  setColorTags([e.target.value, ...colorTags]);
                }
              }}
            >
              {COLOR_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <div>
              <p className="eyebrow muted" style={{ marginBottom: 8 }}>
                Filter colour tags (/shop)
              </p>
              <div className="option-list">
                {COLOR_OPTIONS.map((c) => (
                  <Chip
                    key={c}
                    selected={colorTags.includes(c)}
                    onClick={() => toggleTag(colorTags, c, setColorTags)}
                  >
                    {c}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <p className="eyebrow muted" style={{ marginBottom: 8 }}>
                Available sizes
              </p>
              <div className="option-list">
                {SIZE_OPTIONS.map((s) => (
                  <Chip
                    key={s}
                    selected={sizes.includes(s)}
                    onClick={() => toggleTag(sizes, s, setSizes)}
                  >
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
          </section>

          {error && (
            <p role="alert" className="error-text">
              {error}
            </p>
          )}
          {savedMsg && (
            <p role="status" className="success-text small">
              {savedMsg}
            </p>
          )}

          <div className="stack">
            <Button type="submit" className="full-width" disabled={saving}>
              {saving ? "Saving…" : isEdit ? "Save product" : "Create product"}
            </Button>
            {isEdit && (
              <Button
                secondary
                className="full-width"
                disabled={deleting}
                onClick={onDelete}
              >
                {deleting ? "Deleting…" : "Delete product"}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
