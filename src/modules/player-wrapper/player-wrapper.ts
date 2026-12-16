/* import: minecraft */
import { GameMode, Player, system, world } from '@minecraft/server'

/* import: local classes */
import { PlayerWrapperEntry } from './classes/PlayerWrapperEntry.js'

/* code */
/**
 * Global manager for different `PlayerWrapperEntry` classes.
 */
export const playerWrapper = new class PlayerWrapper {
	/**
	 * All of the players added to this manager.
	 */
	players: PlayerWrapperEntry[]

	/* constructor */
	constructor() {
		// assign class properties
		this.players = []

		// bind all listeners
		this.bindListeners()
	}

	/**
	 * Bind all of the world listeners to Minecraft.
	 */
	bindListeners(): void {
		world.afterEvents.playerSpawn.subscribe(e => {
			if (e.initialSpawn) {
				// add player to the wrapped player list
				let wPlayer = this.addPlayer(e.player)

				// retrieve all of the player's timers
				wPlayer.retrieveTimers()

				// retrieve all of the player's dynamic properties
				wPlayer.retrieveProperties()
			}
		})

		world.beforeEvents.playerLeave.subscribe(e => {
			// remove this player from the wrapped player list
			this.removePlayer(e.player.persistentId)
		})

		world.afterEvents.worldLoad.subscribe(e => {
			// for every player...
			for (let player of world.getAllPlayers()) {
				// add this player to the wrapped player list
				let wPlayer = this.addPlayer(player)

				// retrieve all of the player's timers
				wPlayer.retrieveTimers()

				// retrieve all of the player's dynamic properties
				wPlayer.retrieveProperties()
			}
		})

		world.beforeEvents.entityHurt.subscribe(e => {
			// get player
			let target = e.hurtEntity as Player

			// if this is not a player, skip
			if (target.typeId !== 'minecraft:player')
				return

			// get player's entry
			let wTarget = this.getPlayerEntry(target.persistentId)

			// if this player has no entry attached to them, skip
			if (!wTarget)
				return

			// if this player is not in the arena...
			if (wTarget.currentArea !== 'arena')
				// cancel the event
				e.cancel = true
			else {
				// get attacker
				let attacker = e.damageSource.damagingEntity as Player

				// if there is an attacker, and the attacker is a player...
				if (attacker && attacker.typeId === 'minecraft:player') {
					// get attacker's entry
					let wAttacker = this.getPlayerEntry(attacker.persistentId)

					// if the attacker has no entry attached to them, skip
					if (!wAttacker)
						return

					// get the player's health component
					let health = target.getComponent('minecraft:health')

					// if the player's health isn't available, skip
					if (!health)
						return

					// if the player died from this hit...
					if (health.currentValue <= 0) {
						// set both combat timers to 0
						wAttacker.timers.combat.set(0)
						wTarget  .timers.combat.set(0)
					}
					// otherwise...
					else {
						// reset the player's combat timer
						wTarget.timers.combat.reset()
					}
				}
			}
		})
	}

	/**
	 * Adds a player to the wrapped player list.
	 * @param playerID The `persistentId` of the requested player.
	 * @returns The resulting `PlayerWrapperEntry` that was added.
	 */
	addPlayer(player: Player): PlayerWrapperEntry {
		// create a new entry for this player
		let wPlayer = new PlayerWrapperEntry(player)

		// add it to our list of wrapped players
		this.players.push(wPlayer)

		// return the wrapped player
		return wPlayer
	}

	/**
	 * Removes a player from the wrapped player list.
	 * @param playerID The `persistentId` of the requested player.
	 */
	removePlayer(playerID: string): void {
		// remove this player associated with `playerID` from the list of wrapped players
		this.players.splice(this.players.findIndex(entry => entry.player.isValid && entry.player.persistentId === playerID), -1)
	}

	/**
	 * Get the wrapped player entry for any one player.
	 * @param playerID The `persistentId` of the requested player.
	 */
	getPlayerEntry(playerID: string): PlayerWrapperEntry | undefined {
		// find this wrapped player from `playerID`
		return this.players.find(entry => entry.player.isValid && entry.player.persistentId === playerID)
	}

	/**
	 * Create the `generators` area associated with this player.
	 * @param playerID The `persistentId` of the requested player.
	 */
	async createGenerators(playerID: string): Promise<void> {
		// get the wrapped player object from the player's `persistentId`
		let wPlayer = this.getPlayerEntry(playerID)

		// if there is no wrapped player object attached to this player, skip
		if (!wPlayer)
			return

		// set a base location to add to
		let location = { x: 0, y: 0, z: 0 }

		// find free X location for this area
		let list = this.players.filter(p => p.generators !== undefined)
		location.x = list.length > 0 ? (list.sort((a, b) => b.generators!.location.x - a.generators!.location.x)[0].generators?.location.x ?? 0) + 1024 : 1024

		// set the player's generator area to this one
		wPlayer.generators = {
			location
		}

		// place structure
		// ticking area is created to allow for operations in unloaded chunks
		{
			// create a ticking area with a random identifier
			let area = `eg:temp_${Math.floor(Math.random() * 1e9)}`
			await world.tickingAreaManager.createTickingArea(area, {
				dimension: wPlayer.player.dimension,
				from: {
					x: location.x - 12,
					y: location.y,
					z: location.z - 8
				},
				to: {
					x: location.x + 12,
					y: location.y + 16,
					z: location.z + 8
				}
			})

			// place the structure
			world.structureManager.place('eg:player_island', wPlayer.player.dimension, {
				x: location.x - 12,
				y: location.y - 1,
				z: location.z - 8
			})

			// remove the ticking area that was just created
			world.tickingAreaManager.removeTickingArea(area)
		}
	}

	/**
	 * Delete the `generators` area associated with this player.
	 * @param playerID The `persistentId` of the requested player.
	 */
	async deleteGenerators(playerID: string): Promise<void> {
		// get the wrapped player object from the player's `persistentId`
		let wPlayer = this.getPlayerEntry(playerID)

		// if there is no wrapped player object attached to this player, skip
		if (!wPlayer)
			return

		// if there is no generators area attached to this player, skip
		if (!wPlayer.generators)
			return

		// get `generators` area location
		let location = wPlayer.generators.location

		// delete structure
		// ticking area is created to allow for operations in unloaded chunks
		{
			// create a ticking area with a random identifier
			let area = `eg:temp_${Math.floor(Math.random() * 1e9)}`
			await world.tickingAreaManager.createTickingArea(area, {
				dimension: wPlayer.player.dimension,
				from: {
					x: location.x - 12,
					y: location.y,
					z: location.z - 8
				},
				to: {
					x: location.x + 12,
					y: location.y + 16,
					z: location.z + 8
				}
			})

			// place the structure to clear this area
			world.structureManager.place('eg:player_island_clear', wPlayer.player.dimension, {
				x: location.x - 12,
				y: location.y - 1,
				z: location.z - 8
			})

			// remove the ticking area that was just created
			world.tickingAreaManager.removeTickingArea(area)
		}

		// remove the `generators` object from this wrapped player object
		delete wPlayer.generators
	}
}