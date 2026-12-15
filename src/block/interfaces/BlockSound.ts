/* import: util/interfaces */
import { RangedRandomNumber } from '../../modules/util/types/RangedRandomNumber.js'

/* declaration */
/**
 * Specifies what sound a mineable block makes when broken.
 */
export interface BlockSound {
	/**
	 * The identifier of the sound to play.
	 */
	sound: string
	/**
	 * The volume that the sound will play at.
	 */
	volume: RangedRandomNumber
	/**
	 * The pitch the sound will play at.
	 */
	pitch: RangedRandomNumber
}