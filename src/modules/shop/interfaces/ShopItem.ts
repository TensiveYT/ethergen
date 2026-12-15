/* declaration */
/**
 * An item in the shop.
 */
export interface ShopItem {
	/**
	 * The `typeId` of the item that will be used.
	 */
	item: string
	/**
	 * The base price of the item, which is divided by the current stock to get the current price.
	 */
	baseCost: number
	/**
	 * The default stock that this item will start at, every time the shop resets.
	 */
	defaultStock: number
	/**
	 * The current stock of the item.
	 * - Property only assigned when `shop.retrieveStocks()` is called.
	 */
	stock?: number
}