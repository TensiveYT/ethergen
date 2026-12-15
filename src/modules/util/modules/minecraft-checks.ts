/* import: minecraft/classes */
import { Container, Player } from '@minecraft/server'

/* code */
export const minecraftChecks = {
	/**
	 * Check if the entity passed is a player or not.
	 * @param player The entity to check for.
	 */
	isPlayer(player: Player): boolean {
		return player && player.typeId === 'minecraft:player'
	}
}