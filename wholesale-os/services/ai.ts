/**
 * AI assistant interface.
 * Demo mode uses a deterministic rule-based assistant over real store data.
 * It never invents prices/stock/delivery terms: unknown questions are escalated to the owner.
 * To connect a real LLM, implement answerWithLLM() and set OPENAI_API_KEY.
 */
import type { DBState } from "@/lib/types";
import { stockOf } from "@/lib/types";
import { fmt } from "@/lib/types";

export function isLLMConfigured(): boolean { return Boolean(process.env.OPENAI_API_KEY); }

export function answerFromData(state: DBState, question: string): string {
  const q = question.toLowerCase();
  const skuMatch = q.match(/[a-z]{2}-\d{3}/i);
  const product = skuMatch ? state.products.find((p) => p.sku.toLowerCase() === skuMatch[0].toLowerCase()) : undefined;
  if (skuMatch && !product) return `Артикул ${skuMatch[0].toUpperCase()} не найден в каталоге. Обратитесь к владельцу, чтобы уточнить наличие.`;
  if (product) {
    const sizeMatch = product.sizes.find((s) => q.includes(s.toLowerCase()) && (q.includes("размер") || q.includes("есть ли") || q.includes("размер")));
    const stock = sizeMatch ? (product.stockBySize[sizeMatch] ?? 0) : stockOf(product);
    const qtyMatch = q.match(/(\d+)\s*(шт|штук|штуки)/);
    let priceLine = `Оптовая цена ${fmt(product.wholesalePrice)}, розничная ${fmt(product.retailPrice)}.`;
    if (qtyMatch) priceLine += ` ${qtyMatch[1]} шт. по оптовой цене — ${fmt(product.wholesalePrice * Number(qtyMatch[1]))}.`;
    if (product.discount > 0) priceLine += ` Указана скидка ${product.discount}%; её применение уточните у владельца.`;
    return `${product.name} (${product.sku}). ${sizeMatch ? `Размер ${sizeMatch}: в наличии ${stock} шт. ` : `Всего в наличии ${stock} шт., размеры: ${product.sizes.join(", ")}. `}${priceLine}`;
  }
  if (q.includes("достав") || q.includes("отправ") || q.includes("город")) {
    return "Для заявки доступны города: Хасавюрт, Махачкала, Грозный, Нальчик, Владикавказ, Пятигорск, Дербент, Москва и другие. Возможность, срок и стоимость доставки уточните у владельца.";
  }
  if (q.includes("скидк")) return "Скидки зависят от объёма заказа и категории товара. Укажите артикул и количество — посчитаю по оптовой цене, а итоговую скидку подтвердит владелец.";
  if (q.includes("опт") || q.includes("рознич")) return "Оптовые цены действуют для покупателей с типом «Оптовый» при оформлении заявки. Розничные — для разовых покупок. Выберите тип при отправке заявки — цена пересчитается автоматически.";
  return "Не могу точно ответить по этим данным. Пожалуйста, обратитесь к владельцу магазина. Если укажете артикул (например, PU-102), смогу проверить цену и наличие сразу.";
}
