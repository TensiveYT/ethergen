/* import: minecraft */
import { ItemStack, system, world } from '@minecraft/server'

/* import: interfaces */
import { ShopItem } from './interfaces/ShopItem.js'

/* import: types */
import { ShopCategoryIdentifier } from './types/ShopCategoryIdentifier.js'

/* import: player-wrapper/classes */
import { PlayerWrapperEntry } from '../player-wrapper/classes/PlayerWrapperEntry.js'

/* import: packages */
import { ChestFormData } from '../../packages/chest-ui/forms.js'

/* import: modules */
import * as util from '../util/util.js'

/* code */
/**
 * All of the available shop items.
 */
export const shopItems: Record<ShopCategoryIdentifier, ShopItem[]> = {
	food: [
		{
			item: 'minecraft:cooked_beef',
			baseCost: 500000,
			defaultStock: 10000
		},
		{
			item: 'minecraft:cooked_porkchop',
			baseCost: 500000,
			defaultStock: 8000
		},
		{
			item: 'minecraft:cooked_chicken',
			baseCost: 400000,
			defaultStock: 20000
		},
		{
			item: 'minecraft:cooked_rabbit',
			baseCost: 40000,
			defaultStock: 1000
		},
		{
			item: 'minecraft:golden_carrot',
			baseCost: 1000000,
			defaultStock: 800
		},
		{
			item: 'minecraft:golden_apple',
			baseCost: 4000000,
			defaultStock: 500
		},
		{
			item: 'minecraft:enchanted_golden_apple',
			baseCost: 8000000,
			defaultStock: 100
		}
	],
	armor_trims: [
		{
			item: 'minecraft:silence_armor_trim_smithing_template',
			baseCost: 100000,
			defaultStock: 80
		},
		{
			item: 'minecraft:snout_armor_trim_smithing_template',
			baseCost: 100000,
			defaultStock: 80
		},
		{
			item: 'minecraft:vex_armor_trim_smithing_template',
			baseCost: 100000,
			defaultStock: 80
		},
		{
			item: 'minecraft:netherite_upgrade_smithing_template',
			baseCost: 100000,
			defaultStock: 80
		}
	],
	ores: [
		{
			item: 'minecraft:coal',
			baseCost: 100000,
			defaultStock: 10000
		},
		{
			item: 'minecraft:iron_ingot',
			baseCost: 120000,
			defaultStock: 8000
		},
		{
			item: 'minecraft:copper_ingot',
			baseCost: 180000,
			defaultStock: 5000
		},
		{
			item: 'minecraft:gold_ingot',
			baseCost: 350000,
			defaultStock: 4000
		},
		{
			item: 'minecraft:redstone',
			baseCost: 440000,
			defaultStock: 2500
		},
		{
			item: 'minecraft:diamond',
			baseCost: 500000,
			defaultStock: 2000
		},
		{
			item: 'minecraft:netherite_ingot',
			baseCost: 600000,
			defaultStock: 1000
		}
	],
	misc: [
		{
			item: 'minecraft:totem_of_undying',
			baseCost: 10000000,
			defaultStock: 200
		},
		{
			item: 'minecraft:experience_bottle',
			baseCost: 15000000,
			defaultStock: 50000
		}
	]
}

/**
 * Information about shop categories.
 */
export const CATEGORY_INFO: Record<ShopCategoryIdentifier, { name: string, description: string, texture: string }> = {
	food: {
		name: 'Food',
		description: 'Delicious food!',
		texture: 'textures/items/beef_cooked'
	},
	armor_trims: {
		name: 'Armor Trims',
		description: 'Make your armor fancy!',
		texture: 'textures/items/silence_armor_trim_smithing_template'
	},
	ores: {
		name: 'Ores',
		description: 'Beautiful gemstones.',
		texture: 'textures/items/diamond'
	},
	misc: {
		name: 'Miscellaneous',
		description: 'All kinds of random items.',
		texture: 'textures/items/feather'
	}
}

/**
 * Retrieve all of the item stocks from the world's dynamic properties.
 */
export function retrieveStocks() {
	// for every shop item category...
	for (let category in shopItems) {
		// for every item in this category...
		for (let item of shopItems[category as ShopCategoryIdentifier]) {
			// set this item's stock to the dynamic property's stock
			item.stock = world.getDynamicProperty(`eg:shop.${category}.${item.item}.stock`) as number ?? item.defaultStock
		}
	}
}

/**
 * Reset all of the shop's item stocks and costs.
 */
export function reset() {
	// for every shop item category...
	for (let category in shopItems) {
		// for every item in this category...
		for (let item of shopItems[category as ShopCategoryIdentifier]) {
			// set this item's stock to the default
			item.stock = item.defaultStock

			// set the dynamic property's stock to the default
			world.setDynamicProperty(`eg:shop.${category}.${item.item}.stock`, item.defaultStock)
		}
	}
}

/**
 * Make a player buy an item.
 * @param wPlayer The wrapped player object to make buy an item.
 * @param category The category of the item to buy.
 * @param item The item to buy.
 * @param amount The amount of this item to buy.
 */
export function buyItem(wPlayer: PlayerWrapperEntry, category: ShopCategoryIdentifier, item: ShopItem, amount: number) {
	// if the shop item is unavailable, skip
	if (!item)
		return

	// if the item is out of stock, skip
	if (item.stock !== undefined && item.stock <= 0)
		throw 'This item is out of stock!'

	// if there is not enough stock to buy this amount of items, max the amount bought to the stock
	if (item.stock !== undefined && amount > item.stock)
		amount = item.stock

	// if the amount of items to buy is `0` or less, skip
	if (amount <= 0)
		return

	// get player's inventory
	let inventory = wPlayer.player.getComponent('minecraft:inventory')
	let container = inventory?.container

	// if the player's inventory is not available, skip
	if (!container)
		return

	// calculate the cost of this purchase
	let cost = calculateCost(item, amount)

	// if the player doesn't have enough money to buy this, skip & send a message
	if (wPlayer.balance < cost)
		throw 'You don\'t have enough money to buy this item!'

	// remove some money from the player's balance
	wPlayer.balance -= cost

	// if this item's stock is available...
	if (item.stock !== undefined) {
		// remove some stock for this item
		item.stock -= amount

		// update the dynamic property for this item's stock
		world.setDynamicProperty(`eg:shop.${category}.${item.item}.stock`, item.stock)
	}

	// add the item to the player's inventory
	container.addItem(new ItemStack(item.item, amount))
}

/**
 * Make a player sell an item.
 * @param wPlayer The wrapped player object to make sell an item.
 * @param category The category of the item to sell.
 * @param item The item to sell.
 * @param amount The amount of this item to sell.
 */
export function sellItem(wPlayer: PlayerWrapperEntry, category: ShopCategoryIdentifier, item: ShopItem, amount: number) {
	// if the amount of items to sell is `0` or less, skip
	if (amount <= 0)
		return

	// get player's inventory
	let inventory = wPlayer.player.getComponent('minecraft:inventory')
	let container = inventory?.container

	// if the player's inventory is not available, skip
	if (!container)
		return

	// get how many of this item the player has
	let count = util.inventory.countItems(container, item.item)

	// if the player doesn't have enough to suffice the amount, skip & send a message
	if (count === 0)
		throw 'You don\'t have any of that item!'

	// get the number of items sold
	let sold = util.inventory.removeItems(container, item.item, amount)

	// calculate the cost of this request
	let cost = calculateCost(item, sold)

	// add some money to the player's balance
	wPlayer.balance += cost

	// if this item's stock is available...
	if (item.stock !== undefined) {
		// add some stock for this item
		item.stock += sold

		// update the dynamic property for this item's stock
		world.setDynamicProperty(`eg:shop.${category}.${item.item}.stock`, item.stock)
	}
}

/**
 * Calculate the cost to buy/sell a specified amount of any one shop item.
 * @param item The shop item to calculate for.
 * @param amount The amount of the item to calculate for.
 */
export function calculateCost(item: ShopItem, amount: number) {
	return (item.baseCost / (item.stock ?? item.defaultStock)) * amount
}

/**
 * Open the shop UI for any one player.
 * @param player The wrapped player object to open the UI for.
 */
export function uiOpenShop(player: PlayerWrapperEntry) {
	// create form
	{
		var form = new ChestFormData('54')
		form.title('Shop')

		form.pattern([
			'xxxxxxxxx',
			'x_______x',
			'x_______x',
			'x_______x',
			'x_______x',
			'xxxxxxxxx'
		], {
			x: { itemName: '', itemDesc: [], enchanted: false, stackSize: 1, texture: 'textures/blocks/glass_black' }
		})

		// categories
		{
			var buttons: Record<number, ShopCategoryIdentifier> = {}
			let categories = Object.keys(shopItems)
			for (let i = 0; i < categories.length; i++) {
				let category = categories[i]
				let info = CATEGORY_INFO[category as ShopCategoryIdentifier]

				let slot = 10 + (i % 7) + (Math.floor(i / 7) * 9)
				
				buttons[slot] = category as ShopCategoryIdentifier

				form.button(slot, info.name, ['\xa78' + info.description], info.texture)
			}
		}
	}

	// show player the form
	system.run(() =>
		form.show(player.player).then(response => {
			if (!response.selection)
				return

			if (!buttons[response.selection])
				return

			uiOpenCategory(player, buttons[response.selection])
		})
	)
}

/**
 * Open the shop item list UI for any one player.
 * @param player The wrapped player object to open the UI for.
 */
export function uiOpenCategory(player: PlayerWrapperEntry, category: ShopCategoryIdentifier) {
	// create form
	{
		var form = new ChestFormData('54')
		form.title('Shop')

		form.pattern([
			'xxxxxxxxx',
			'x_______x',
			'x_______x',
			'x_______x',
			'x_______x',
			'xxxxxxxxx'
		], {
			x: { itemName: '', itemDesc: [], enchanted: false, stackSize: 1, texture: 'textures/blocks/glass_black' }
		})

		// items
		{
			var buttons: Record<number, ShopItem> = {}
			let items = shopItems[category]
			for (let i = 0; i < items.length; i++) {
				let item = items[i]

				let slot = 10 + (i % 7) + (Math.floor(i / 7) * 9)
				
				buttons[slot] = item
				
				let stock = item.stock ?? item.defaultStock
				form.button(slot, {
					rawtext: [
						{
							translate: `item.${item.item.replace('minecraft:', '')}.name` 
						}
					]
				}, [
					`\xa78Cost: ${calculateCost(item, 1).toFixed(2)}`, 
					stock ? `\xa78Stock: ${stock}` : '\xa7cOut of stock!'
				], item.item)
			}
		}
	}

	// show player the form
	system.run(() =>
		form.show(player.player).then(response => {
			if (!response.selection)
				return

			if (!buttons[response.selection])
				return

			uiOpenItem(player, category, buttons[response.selection])
		})
	)
}

/**
 * Open the shop buying prompt UI for any one player.
 * @param player The wrapped player object to open the UI for.
 */
export function uiOpenItem(player: PlayerWrapperEntry, category: ShopCategoryIdentifier, item: ShopItem) {
	// create form
	{
		var form = new ChestFormData('54')
		form.title('Shop')

		form.pattern([
			'xxxxxxxxx',
			'y_______x',
			'z_______x',
			'x_______x',
			'x_______x',
			'xxxxxxxxx'
		], {
			x: { itemName: '', itemDesc: [], texture: 'textures/blocks/glass_black' },
			y: { itemName: '', itemDesc: [], texture: 'textures/blocks/glass_lime' },
			z: { itemName: '', itemDesc: [], texture: 'textures/blocks/glass_red' }
		})

		// items
		{
			var buttons: Record<number, { order: 'buy' | 'sell', amount: number }> = {}
			for (let i = 0; i < 7; i++) {
				let slot = 10 + i
				let amount = 2 ** i

				buttons[slot] = { order: 'buy', amount }

				let cost = calculateCost(item, amount)
				
				form.button(slot, {
					rawtext: [
						{
							text: `\xa7aBuy `
						},
						{
							translate: `item.${item.item.replace('minecraft:', '')}.name` 
						},
						{
							text: ` \xa7ix${amount}`
						}
					]
				}, [
					`\xa78Cost: ${cost.toFixed(2)}`
				], item.item, amount)
			}
			for (let i = 0; i < 7; i++) {
				let slot = 19 + i
				let amount = 2 ** i

				buttons[slot] = { order: 'sell', amount }

				let cost = calculateCost(item, amount)
				
				form.button(slot, {
					rawtext: [
						{
							text: `\xa7cSell `
						},
						{
							translate: `item.${item.item.replace('minecraft:', '')}.name` 
						},
						{
							text: ` \xa7ix${amount}`
						}
					]
				}, [
					`\xa78Cost: ${cost.toFixed(2)}`
				], item.item, amount)
			}
		}
	}

	// show player the form
	system.run(() =>
		form.show(player.player).then(response => {
			if (!response.selection)
				return

			let request = buttons[response.selection]
			if (!request)
				return

			switch (request.order) {
				case 'buy':
					try {
						buyItem(player, category, item, request.amount)
						player.player.sendMessage({
							rawtext: [
								{
									text: `\xa7aBought \xa7f`
								},
								{
									translate: `item.${item.item.replace('minecraft:', '')}.name` 
								},
								{
									text: `! \xa7i(x${request.amount})`
								}
							]
						})
						uiOpenItem(player, category, item)
					} catch (err) {
						player.player.sendMessage(`\xa7c${err}`)
					}
					break
				case 'sell':
					try {
						sellItem(player, category, item, request.amount)
						player.player.sendMessage({
							rawtext: [
								{
									text: `\xa7aSold \xa7f`
								},
								{
									translate: `item.${item.item.replace('minecraft:', '')}.name` 
								},
								{
									text: `! \xa7i(x${request.amount})`
								}
							]
						})
						uiOpenItem(player, category, item)
					} catch (err) {
						player.player.sendMessage(`\xa7c${err}`)
					}
					break
			}
		})
	)
}

/**
 * Restock the shop.
 */
export function tick() {
	for (let category in shopItems) {
		for (let item of shopItems[category as ShopCategoryIdentifier]) {
			if (!item.stock)
				return

			let addedStock = Math.round(0.1 * item.defaultStock)

			if (item.stock > item.defaultStock)
				return

			if (item.stock + addedStock > item.defaultStock)
				item.stock = item.defaultStock
			else
				item.stock += addedStock
		}
	}
	world.sendMessage('\xa7i[!] The shop has restocked.')
}