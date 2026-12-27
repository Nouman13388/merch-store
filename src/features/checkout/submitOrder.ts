import { createOrderFn } from "../../server/orders";
import { readAttribution } from "../../lib/attribution";
import { createEventId } from "../../lib/pixel";
import type { CartLine } from "../cart/model";
import type { OrderReceipt } from "./orderModel";
import type { CheckoutValues } from "./schema";

export type { OrderReceipt };

export async function submitOrder(
  values: CheckoutValues,
  lines: CartLine[],
  note = "",
  discountCode = "",
  idempotencyKey = "",
  metaEventId = createEventId(),
): Promise<OrderReceipt> {
  const attribution = readAttribution();
  return createOrderFn({
    data: {
      values,
      lines,
      note,
      discountCode,
      metaEventId,
      idempotencyKey,
      attribution,
    },
  });
}
