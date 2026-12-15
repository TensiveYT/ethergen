/* import: minecraft/interfaces */
import { Vector3 } from '@minecraft/server'

/* declaration */
/**
 * The `generators` area a player will end up at when using `/warp generators`.
 */
export interface Generators {
	/**
	 * The location of the area.
	 */
	location: Vector3
}