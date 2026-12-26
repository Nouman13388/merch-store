import { createOrderFn } from "../../server/orders";
import { createEventId } from "../../lib/pixel";
import type { CartLine } from "../cart/model";
import type { OrderReceipt } from "./orderModel";
import type { CheckoutValues } from "./schema";

export type { OrderReceipt };

export async function submitOrder(
  values: CheckoutValues,
  lines: CartLine[],
  note = "",
): Promise<OrderReceipt> {
  const metaEventId = createEventId();
  return createOrderFn({
    data: {
      values,
      lines,
      note,
      metaEventId,
    },
  });
}
