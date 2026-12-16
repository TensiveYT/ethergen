/* import: modules */
import * as server from '@minecraft/server'
import * as ui from '@minecraft/server-ui'

/* import: constants/maps */
import { BLOCK_DROPS } from './constants/maps/block-drops.js'
import { BLOCK_SOUNDS } from './constants/maps/block-sounds.js'

/* import: modules */
import * as util  from './modules/util/util.js'
import * as state from './modules/state.js'

/* code */
export const EtherGen = new class {
    /* Event listeners */
    worldEvents = {
        before: {
			chatSend: (e: server.ChatSendBeforeEvent) => {
				e.cancel = true
				server.world.sendMessage(`${e.sender.name}\xa7r\xa7i: \xa7r${e.message}`)
			},
            /* World BeforeEvent listeners go here. */
			playerBreakBlock: (e: server.PlayerBreakBlockBeforeEvent) => {
				// get event properties
				let block = e.block
				let player = e.player

				// get block drop entry
				let entry = BLOCK_DROPS[block.typeId]

				// get block sound entry
				let soundEntry = BLOCK_SOUNDS[block.typeId]

				// if the player who broke this block is invalid, skip
				if (!player || !player.isValid)
					return

				// if the player is in Creative Mode, skip
				if (player.getGameMode() === server.GameMode.Creative)
					return

				// cancel the built-in block break event
				e.cancel = true

				// if there's no block drop entry for the block broken, skip
				if (!entry)
					return

				// get mainhand slot
				let mainhand = player.getComponent('minecraft:equippable')?.getEquipmentSlot(server.EquipmentSlot.Mainhand).getItem()

				// inventory
				{
					// get player's inventory
					let inventory = player.getComponent('minecraft:inventory')
					let container = inventory?.container

					// if the player's inventory is invalid, skip
					if (!container)
						return

					// if this tool can mine this block...
					if (!entry.tools || entry.tools.includes(mainhand?.typeId!)) {
						// get fortune level
						let fortune = mainhand?.getComponent('minecraft:enchantable')?.getEnchantment('minecraft:fortune')?.level
						let multiplier

						// if the held item has fortune...
						if (fortune !== undefined) {
							// do the fortune math

							// create a list of possible multipliers to choose from, and their weights
							let multipliers: [number, number][] = [[1, 2]]
							for (let i = 0; i < fortune; i++) {
								multipliers.push([i + 2, 1])
							}

							multiplier = util.random.pickWeighted(multipliers)
						} else {
							// otherwise, just default to 1
							multiplier = 1
						}

						// get item amount
						let amount = util.random.numberRange(entry.amount) * multiplier

						// create item stack
						let item = new server.ItemStack(entry.item, amount)

						// if the player has free inventory space...
						if (container.emptySlotsCount !== 0)
							// `system.run(...)` is used due to restricted execution
							server.system.run(() =>
								// add item to player's inventory
								container?.addItem(item)
							)
						// otherwise, spawn the item at the centerpoint of the block
						else
							// `system.run(...)` is used due to restricted execution
							server.system.run(() => 
								block.dimension.spawnItem(item, {
									x: block.location.x + 0.5,
									y: block.location.y + 0.5,
									z: block.location.z + 0.5
								})
							)
						}
				}

				// experience
				{
					// if this tool can mine this block...
					if (!entry.tools || entry.tools.includes(mainhand?.typeId!)) {
						// get experience reward value
						let reward = util.random.numberRange(entry.reward)
						
						// if there's XP to give...
						if (reward > 0) {
							// `system.run(...)` is used due to restricted execution
							server.system.run(() => 
								// give the player XP
								player.addExperience(reward)
							)
						}
					}
				}

				// sound
				{
					// if there is a sound to play for this block breaking...
					if (soundEntry) {
						// `system.run(...)` is used due to restricted execution
						server.system.run(() => {
							// get sound values
							let sound  = soundEntry.sound.sound
							let volume = util.random.numberRange(soundEntry.sound.volume)
							let pitch  = util.random.numberRange(soundEntry.sound.pitch)

							// play the sound
							block.dimension.playSound(sound, {
								x: block.location.x + 0.5,
								y: block.location.y + 0.5,
								z: block.location.z + 0.5
							}, {
								volume,
								pitch
							})
						})
					}
				}
			},
			playerPlaceBlock: (e: server.PlayerPlaceBlockBeforeEvent) => {
				// get event properties
				let block = e.block
				let player = e.player


				// if the player who broke this block is invalid, skip
				if (!player || !player.isValid)
					return

				// if the player is in Creative Mode, skip
				if (player.getGameMode() === server.GameMode.Creative)
					return

				e.cancel = true
			}
        },
        after: {
            /* World AfterEvent listeners go here. */
        }
    }
    systemEvents = {
        before: {
            /* System BeforeEvent listeners go here. */
        },
        after: {
            /* System AfterEvent listeners go here. */
        }
    }
    onTick() {
        /* Any code put in here will run on every tick. */
		for (let player of server.world.getAllPlayers()) {
			let entry = state.playerWrapper.getPlayerEntry(player.persistentId)

			if (!entry) {
				player.onScreenDisplay.setActionBar('§cSomething is wrong!')
				continue
			}

			if (entry.timers.combat.value !== 0)
				player.onScreenDisplay.setActionBar(`§eCombat§i: §f${((entry.timers.combat.value / server.TicksPerSecond).toFixed(2))}s`)
			entry.tick()

			
		}

		if (server.system.currentTick % (600 * server.TicksPerSecond) === 0) {
			state.shop.tick()
		}
    }
    onInit() {
        /*
            Any code put in here will run when the word loads,
            or when the scripts are reloaded.
        */
		server.world.sendMessage('Script reloaded\xa7i! (EtherGen)')
    }
}