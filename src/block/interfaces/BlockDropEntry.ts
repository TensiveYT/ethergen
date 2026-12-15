/* import: util/interfaces */
import { RangedRandomNumber } from '../../modules/util/types/RangedRandomNumber.js'

/* declaration */
/**
 * Specifies what item a mineable block gives when broken.
 */
export interface BlockDropEntry {
	/**
	 * The `typeId` of the item that will be given upon breaking the block.
	 */
	item  : string
	/**
	 * The amount of items that will be given upon breaking the block.
	 */
	amount: RangedRandomNumber
	/**
	 * The amount of experience points that will be given upon breaking the block.
	 */
	reward: RangedRandomNumber
	/**
	 * The tools required to break this block.
	 */
	tools?: string[]
}