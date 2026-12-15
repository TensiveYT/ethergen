/* import: minecraft */
import { Container } from '@minecraft/server'

/* code */
export const inventory = {
	/**
	 * Count the amount of a specified item type in a container.
	 * @param container The container to search within.
	 * @param type The type of item needed.
	 */
	countItems(container: Container, type: string): number {
		let count = 0
		for (let i = 0; i < container.size; i++) {
			// get container slot
			let slot = container.getSlot(i)

			// if the slot or item is unavailable, skip
			if (!slot || !slot.getItem())
				continue

			// if this item's type does not match the type needed, skip
			if (slot.type.id !== type)
				continue

			// add the item stack's amount to the total count
			count += slot.amount
		}
		return count
	},

	/**
	 * Remove a specified amount of a specific item within a container.
	 * @param container The container to remove items from.
	 * @param type The type of item needed.
	 * @param amount The amount of the item to remove.
	 * @returns The amount of items that got removed.
	 */
	removeItems(container: Container, type: string, amount: number): number {
		// pre-defined variables
		let amountLeft = amount
		let totalRemoved = 0

		// through every slot in the container, if there are still items left to remove...
		for (let i = 0; i < container.size && amountLeft > 0; i++) {
			// get container slot
			let slot = container.getSlot(i)

			// if the slot is unavailable, skip
			if (!slot || !slot.getItem())
				continue

			// if this item's type does not match the type needed, skip
			if (slot.type.id !== type)
				continue

			// get the amount of items taken from this stack
			let taken = Math.min(amountLeft, slot.amount)

			// if this takes the entire stack...
			if (taken === slot.amount) {
				// remove the item
				slot.setItem()

				// and decrement `amountLeft`
				amountLeft -= taken
			}
			// otherwise...
			else {
				// just take stuff from the item
				slot.amount -= taken

				// and decrement `amountLeft`
				amountLeft -= taken
			}

			// add to total items removed
			totalRemoved += taken
		}

		// return total removed
		return totalRemoved
	}
}