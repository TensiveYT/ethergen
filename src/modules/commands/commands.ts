/* import: minecraft/classes */
import { CommandPermissionLevel, CustomCommandOrigin, CustomCommandResult, Player } from '@minecraft/server'

/* import: minecraft/modules */
import { system } from '@minecraft/server'

/* import: minecraft/enumerators */
import { CustomCommandStatus, CustomCommandParamType } from '@minecraft/server'

/* import: modules */
import * as state from '../state.js'
import * as util from '../util/util.js'

/* import: types */
import { Command } from './types/Command.js'
import { CommandCategoryIdentifier } from './types/CommandCategoryIdentifier.js'

/* code */
/**
 * All available custom commands.
 */
export const COMMANDS: Record<CommandCategoryIdentifier, Command[]> = {
	admin: [
		{
			name: 'etherdebug',
			description: 'Debug commands.',
			permission: CommandPermissionLevel.GameDirectors,
			params: {
				required: [
					{
						type: CustomCommandParamType.Enum,
						name: 'command',
						enumName: 'eg:debug_commands'
					}
				]
			},
			function: (origin, command): CustomCommandResult => {
				// get entity who ran this command
				let player = origin.sourceEntity as Player

				// if the entity who ran this command is not a player, return an error
				if (!util.minecraftChecks.isPlayer(player))
					return {
						status: CustomCommandStatus.Failure,
						message: 'This command must be run by a player.'
					}

				// get wrapped player object for the player
				let wPlayer = state.playerWrapper.getPlayerEntry(player.persistentId)

				// if there is no entry attached to this player, skip & return an error
				if (!wPlayer)
					return {
						status: CustomCommandStatus.Failure,
						message: 'There was an error.'
					}

				// for any one possible value of `command`...
				switch (command) {
					case 'reset_shop':
						// reset the shop's stock & costs
						state.shop.reset()
						break
				}

				// send success code
				return { 
					status: CustomCommandStatus.Success,
					message: '\xa7iCommand successfully run.'
				}
			}
		}
	],
	economy: [
		{
			name: 'shop',
			description: 'Open the shop.',
			permission: CommandPermissionLevel.Any,
			params: {},
			function: (origin): CustomCommandResult => {
				// get entity who ran this command
				let player = origin.sourceEntity as Player

				// if the entity who ran this command is not a player, skip & return an error
				if (!util.minecraftChecks.isPlayer(player))
					return {
						status: CustomCommandStatus.Failure,
						message: 'This command must be run by a player.'
					}

				// get wrapped player object for the player
				let wPlayer = state.playerWrapper.getPlayerEntry(player.persistentId)

				// if there is no entry attached to this player, skip & return an error
				if (!wPlayer)
					return {
						status: CustomCommandStatus.Failure,
						message: 'There was an error.'
					}

				// if this player is currently in combat, skip & return an error 
				if (wPlayer.timers.combat.value > 0)
					return {
						status: CustomCommandStatus.Failure,
						message: 'You cannot run this command whilst in combat!'
					}

				// open the shop UI for this player
				state.shop.uiOpenShop(wPlayer)

				// send success code
				return { status: CustomCommandStatus.Success }
			}
		},
		{
			name: 'balance',
			description: 'See your balance.',
			permission: CommandPermissionLevel.Any,
			params: {},
			function: (origin): CustomCommandResult => {
				// get entity who ran this command
				let player = origin.sourceEntity as Player

				// if the entity who ran this command is not a player, return an error
				if (!util.minecraftChecks.isPlayer(player))
					return {
						status: CustomCommandStatus.Failure,
						message: 'This command must be run by a player.'
					}
				
				// get wrapped player object for the player
				let wPlayer = state.playerWrapper.getPlayerEntry(player.persistentId)

				// if there is no entry attached to this player, skip & return an error
				if (!wPlayer)
					return {
						status: CustomCommandStatus.Failure,
						message: 'There was an error.'
					}

				// if this player is currently in combat, skip & return an error 
				if (wPlayer.timers.combat.value > 0)
					return {
						status: CustomCommandStatus.Failure,
						message: 'You cannot run this command whilst in combat!'
					}

				// show the player's balance in chat
				player.sendMessage(`\xa7aYour balance is\xa7i: \xa7f${wPlayer.balance.toFixed(2)}`)

				// send success code
				return { status: CustomCommandStatus.Success }
			}
		}
	],
	general: [
		{
			name: 'warp',
			description: 'Sends you to an area.',
			permission: CommandPermissionLevel.Any,
			params: {
				required: [
					{
						type: CustomCommandParamType.Enum,
						name: 'area',
						enumName: 'eg:area',
					}
				]
			},
			function: (origin, area): CustomCommandResult => {
				// get entity who ran this command
				let player = origin.sourceEntity as Player

				// if the entity who ran this command is not a player, return an error
				if (!util.minecraftChecks.isPlayer(player))
					return {
						status: CustomCommandStatus.Failure,
						message: 'This command must be run by a player.'
					}
				
				// get wrapped player object for the player
				let wPlayer = state.playerWrapper.getPlayerEntry(player.persistentId)

				// if there is no entry attached to this player, skip & return an error
				if (!wPlayer)
					return {
						status: CustomCommandStatus.Failure,
						message: 'There was an error.'
					}

				// if this player is currently in combat, skip & return an error 
				if (wPlayer.timers.combat.value > 0)
					return {
						status: CustomCommandStatus.Failure,
						message: 'You cannot run this command whilst in combat!'
					}

				// if the player is already in the area they're trying to go to, skip & return an error
				if (wPlayer.currentArea === area)
					return {
						status: CustomCommandStatus.Failure,
						message: 'You are already in this area.'
					}

				// for any one possible value of `area`...
				switch (area) {
					case 'lobby':
						system.run(() => {
							// if the player is in the `generators` area...
							if (wPlayer.currentArea === 'generators') {
								// destroy this player's area
								state.playerWrapper.deleteGenerators(player.persistentId)
							}

							// send the player to the lobby
							wPlayer.gotoLobby()
							
							// `system.run(...)` is used due to restricted execution
							system.run(() => 
								// play the teleport sound
								player.playSound('entity.player.teleport')
							)
						})
						break
					case 'generators':
						system.run(async() => {
							// create this player's `generators` area
							await state.playerWrapper.createGenerators(player.persistentId)
							
							// send the player to that area
							wPlayer.gotoGenerators()
							
							// `system.run(...)` is used due to restricted execution
							system.run(() => 
								// play the teleport sound
								player.playSound('entity.player.teleport')
							)
						})
						break
					case 'arena':
						system.run(() => {
							// if the player is in the `generators` area...
							if (wPlayer.currentArea === 'generators') {
								// destroy this player's area
								state.playerWrapper.deleteGenerators(player.persistentId)
							}
							
							// send the player to the lobby
							wPlayer.gotoArena()
							
							// `system.run(...)` is used due to restricted execution
							system.run(() => 
								// play the teleport sound
								player.playSound('entity.player.teleport')
							)
						})
						break
				}

				// send success message
				return {
					status: CustomCommandStatus.Success,
					message: '§iTeleporting...'
				}
			}
		}
	],
	misc: []
}

/**
 * Initialize the command system.
 */
export function initialize(): void {
	// on system startup...
	system.beforeEvents.startup.subscribe(e => {
		// create command enumerators
		e.customCommandRegistry.registerEnum('eg:area', ['lobby', 'generators', 'arena'])
		e.customCommandRegistry.registerEnum('eg:debug_commands', ['reset_shop'])

		// for every command category...
		for (let category in COMMANDS) {
			// get list of commands
			let commands = COMMANDS[category as CommandCategoryIdentifier]

			// for every command...
			for (let command of commands) {
				e.customCommandRegistry.registerCommand({
					name: 'eg:' + command.name,
					description: command.description,
					permissionLevel: command.permission,
					cheatsRequired: false,
					mandatoryParameters: command.params.required,
					optionalParameters: command.params.optional
				}, command.function)
			}
		}
	})
}