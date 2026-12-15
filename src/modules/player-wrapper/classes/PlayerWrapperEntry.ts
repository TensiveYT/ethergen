/* import: minecraft */
import { EntityDamageCause, EquipmentSlot, GameMode, ItemStack, Player, TicksPerSecond, world } from '@minecraft/server'

/* import: gen/interfaces */
import { Generators } from '../../../generators/interfaces/Generators.js'

/* import: timer/classes */
import { Timer } from '../../../timer/classes/Timer.js'

/* import: area/types */
import { AreaIdentifier } from '../../../area/types/AreaIdentifier.js'

/* code */
/**
 * Wrapper for the `Player` class to store other properties.
 */
export class PlayerWrapperEntry {
	/* properties */
	/**
	 * The internal player used for this wrapper.
	 */
	player: Player
	/**
	 * This player's assigned `generators` area, if any.
	 */
	generators: Generators | undefined
	/**
	 * All of the timers for this player.
	 */
	timers: Record<string, Timer>

	/* auto-updating properties */
	/* these'll automatically update the dynamic property they're associated with */
	
	#currentArea: AreaIdentifier
	/**
	 * The current area this player is in.
	 */
	get currentArea() { return this.#currentArea }
	set currentArea(value: AreaIdentifier) { this.#currentArea = value; this.player.setDynamicProperty('eg:player.state.currentArea', value) }

	#balance: number
	/**
	 * The current amount of money this player has.
	 */
	get balance() { return this.#balance }
	set balance(value: number) { this.#balance = value; this.player.setDynamicProperty('eg:player.economy.balance', value) }

	/* constructor */
	constructor(player: Player) {
		// assign class properties
		this.player = player
		this.timers = {
			combat: new Timer(20 * TicksPerSecond)
		}

		// assign internal properties (these don't auto-change the dynamic properties)
		this.#currentArea = 'lobby'
		this.#balance     = 0

		// assign timer values
		/* 
			some timers shouldn't start at their `defaultValue`,
			and I didn't bother adding in a feature to have the
			starting value be different from the `defaultValue`,
			so I'm just doing this
		*/
		this.timers.combat.set(0)

		// assign timer callbacks
		this.timers.combat.onFinish = () => {
			this.player.onScreenDisplay.setActionBar('§iYou are now out of combat.')
		}
	}

	/**
	 * Ticks all of the player's timers.
	 */
	tick() {
		// get all of the keys for the `timers` list
		let keys = Object.keys(this.timers)

		// for every key...
		for (let i = 0; i < keys.length; i++) {
			// get the timer
			let timer = this.timers[keys[i]]

			// and update their corresponding dynamic properties
			this.player.setDynamicProperty(`evonb:player.state.timers.${timer}`, timer.value)
		}

		// manual timer tick conditions
		if (this.timers.combat.value > 0)
			this.timers.combat.tick()
	}

	/**
	 * Sends this player to their generators area.
	 */
	gotoGenerators() {
		// if this player is already in the generator area, skip
		if (this.currentArea === 'generators')
			return

		// if the player has no generator area attached to them, skip
		if (!this.generators)
			return

		// teleport the player to the generator area
		this.player.teleport({
			x: this.generators.location.x,
			y: this.generators.location.y + 1,
			z: this.generators.location.z
		})

		// set the current area
		this.currentArea = 'generators'
	}

	/**
	 * Sends this player to the lobby.
	 */
	gotoLobby() {
		// teleport the player to the lobby
		this.player.teleport({
			x: 0,
			y: 1,
			z: 0
		})

		// set the current area
		this.currentArea = 'lobby'
	}

	/**
	 * Sends this player to the arena.
	 */
	gotoArena() {
		// teleport the player to the lobby
		this.player.teleport({
			x: 0,
			y: 1,
			z: 1024
		})

		// set the current area
		this.currentArea = 'arena'
	}

	/**
	 * Retrieves the player's timers from the player's dynamic properties.
	 */
	retrieveTimers() {
		// for every property identifier...
		for (let id of this.player.getDynamicPropertyIds()) {
			// if this identifier is one of the timers...
			if (id.startsWith('evonb:player.state.timers.')) {
				// get the raw timer key
				let key   = id.replace('evonb:player.state.timers.', '')

				// get the value of the dynamic property
				let value = this.player.getDynamicProperty(id) as number ?? this.timers[key].defaultValue

				// if this timer does not exist, skip
				if (!this.timers[key])
					continue

				// set to timer we have to that dynamic property
				this.timers[key].set(value)
			}
		}
	}

	/**
	 * Retrieves the player's properties from the player's dynamic properties.
	 */
	retrieveProperties() {
		// get the player's properties
		this.#currentArea = this.player.getDynamicProperty('eg:player.state.currentArea') as AreaIdentifier ?? 'lobby'
		this.#balance     = this.player.getDynamicProperty('eg:player.economy.balance')   as number ?? 0
	}
}