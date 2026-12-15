/* import: interfaces */
import { BlockSound } from './BlockSound.js'

/* declaration */
/**
 * Wrapper for `BlockSound` to go in `BLOCK_SOUNDS`.
 */
export interface BlockSoundEntry {
	/**
	 * The `BlockSound` for this block.
	 */
	sound: BlockSound
}